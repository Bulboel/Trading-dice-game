-- Hackénia v537 — Espace administrateur : statistiques, joueurs (comptes masqués) et avis des joueurs.
-- À exécuter une fois dans Supabase : SQL Editor › New query › coller ce fichier › Run.
-- Prérequis : 02-cloud-save.sql (player_saves), 03-dice-submissions.sql (is_hackenia_admin, dice_submissions),
-- 07-premium.sql (premium_grants) et 15-bubulles.sql (gold_gifts).
--
-- 1. Statistiques : AUCUNE donnée supplémentaire n'est collectée. admin_stats() calcule des totaux
--    à partir des sauvegardes en ligne déjà existantes (player_saves) et de la date de création du compte anonyme.
--    Seuls des nombres sortent de la fonction (aucun identifiant de joueur), et seul l'administrateur peut l'appeler.
--    Les comptes masqués par l'administrateur (ses propres appareils, comptes de test, robots) sont exclus.
-- 2. Avis : le joueur envoie un message court depuis le jeu (send_feedback). Il ne peut ni relire ni lister
--    les avis des autres ; l'administrateur les lit et les classe (admin_list_feedback, admin_set_feedback).
-- 3. Joueurs : liste enrichie (admin_players), comptes masqués (admin_hide_player, admin_hide_empty).

-- Comptes masqués par l'administrateur : absents de la liste des joueurs (sauf filtre « Masqués ») et des statistiques.
create table if not exists public.admin_hidden_players (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  reason     text not null default 'test' check (reason in ('moi', 'test', 'robot', 'vide', 'autre')),
  created_at timestamptz not null default now()
);
alter table public.admin_hidden_players enable row level security;
-- Aucune règle d'accès : uniquement à travers les fonctions admin_ ci-dessous.

-- Entier lu dans un JSON sans jamais échouer (valeur absente, texte, décimal…).
create or replace function public.stats_int(v jsonb) returns integer
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then least(greatest(floor((v #>> '{}')::numeric), -2147483648), 2147483647)::integer else 0 end
$$;

-- Tableau de bord : joueurs, activité, retour après 1/7/30 jours, entonnoir de progression, nouveaux joueurs par jour.
create or replace function public.admin_stats(p_days integer default 30) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  days integer := least(greatest(coalesce(p_days, 30), 7), 120);
  result jsonb;
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  with p as (
    select u.created_at as first_at, s.updated_at as last_at, s.data as d,
      public.stats_int(s.data #> '{matchStats,wins}') as wins,
      public.stats_int(s.data #> '{matchStats,wins}') + public.stats_int(s.data #> '{matchStats,losses}') + public.stats_int(s.data #> '{matchStats,draws}') as played,
      (select count(*) from jsonb_each(case when jsonb_typeof(s.data #> '{story,done}') = 'object' then s.data #> '{story,done}' else '{}'::jsonb end) e
        where e.value = 'true'::jsonb) as parts,
      (select coalesce(max(substring(e.key from '^c(\d+)p')::integer), 0) from jsonb_each(case when jsonb_typeof(s.data #> '{story,done}') = 'object' then s.data #> '{story,done}' else '{}'::jsonb end) e
        where e.value = 'true'::jsonb and e.key ~ '^c\d+p') as chapter
    from public.player_saves s join auth.users u on u.id = s.user_id
    where not exists (select 1 from public.admin_hidden_players h where h.user_id = s.user_id)
  )
  select jsonb_build_object(
    'generated_at', now(),
    'players', (select count(*) from p),
    'hidden', (select count(*) from public.admin_hidden_players),
    'feedback_new', (select count(*) from public.player_feedback f where f.status = 'new'),
    'submissions_pending', (select count(*) from public.dice_submissions d where d.status = 'pending'),
    'new', jsonb_build_object(
      'day', (select count(*) from p where first_at >= now() - interval '1 day'),
      'week', (select count(*) from p where first_at >= now() - interval '7 days'),
      'month', (select count(*) from p where first_at >= now() - interval '30 days')),
    'active', jsonb_build_object(
      'day', (select count(*) from p where last_at >= now() - interval '1 day'),
      'week', (select count(*) from p where last_at >= now() - interval '7 days'),
      'month', (select count(*) from p where last_at >= now() - interval '30 days')),
    'retention', (select jsonb_agg(jsonb_build_object('days', n,
        'eligible', (select count(*) from p where first_at <= now() - make_interval(days => n)),
        'kept', (select count(*) from p where first_at <= now() - make_interval(days => n) and last_at >= first_at + make_interval(days => n)))
        order by n) from unnest(array[1, 7, 30]) as n),
    'funnel', jsonb_build_array(
      jsonb_build_object('key', 'profil', 'n', (select count(*) from p)),
      jsonb_build_object('key', 'heros', 'n', (select count(*) from p where coalesce(d #>> '{hero,name}', '') <> '')),
      jsonb_build_object('key', 'boutique', 'n', (select count(*) from p where coalesce(d ->> 'onb', '') not in ('tuto', 'hero', 'shop'))),
      jsonb_build_object('key', 'parcours', 'n', (select count(*) from p where coalesce(d ->> 'onb', '') not in ('tuto', 'hero', 'shop', 'play'))),
      jsonb_build_object('key', 'partie1', 'n', (select count(*) from p where played >= 1)),
      jsonb_build_object('key', 'victoire1', 'n', (select count(*) from p where wins >= 1)),
      jsonb_build_object('key', 'parties5', 'n', (select count(*) from p where played >= 5)),
      jsonb_build_object('key', 'parties20', 'n', (select count(*) from p where played >= 20)),
      jsonb_build_object('key', 'parties100', 'n', (select count(*) from p where played >= 100)),
      jsonb_build_object('key', 'histoire1', 'n', (select count(*) from p where parts >= 1)),
      jsonb_build_object('key', 'histoire10', 'n', (select count(*) from p where parts >= 10)),
      jsonb_build_object('key', 'histoire50', 'n', (select count(*) from p where parts >= 50))),
    'chapters', (select coalesce(jsonb_agg(jsonb_build_object('chapter', c, 'n', (select count(*) from p where chapter >= c)) order by c), '[]'::jsonb)
        from generate_series(1, greatest((select coalesce(max(chapter), 1) from p), 1)) as c),
    'daily', (select jsonb_agg(jsonb_build_object('date', g::date, 'new', (select count(*) from p where first_at::date = g::date)) order by g)
        from generate_series(current_date - (days - 1), current_date, interval '1 day') as g)
  ) into result;
  return result;
end $$;

-- Avis des joueurs
create table if not exists public.player_feedback (
  id         bigserial primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null default 'avis' check (kind in ('avis', 'idee', 'bug', 'autre')),
  mood       smallint check (mood between 1 and 5),
  message    text not null check (char_length(message) between 3 and 1000),
  context    jsonb not null default '{}'::jsonb,
  status     text not null default 'new' check (status in ('new', 'read', 'done')),
  created_at timestamptz not null default now()
);
create index if not exists player_feedback_recent on public.player_feedback (created_at desc);
create index if not exists player_feedback_user on public.player_feedback (user_id, created_at);
alter table public.player_feedback enable row level security;
-- Aucune règle d'accès : les joueurs passent uniquement par send_feedback(), l'administrateur par les fonctions admin_.

-- Envoi d'un avis (au plus 5 par jour et par joueur). Le contexte ne garde que des champs courts et connus.
create or replace function public.send_feedback(p_kind text, p_mood integer, p_message text, p_context jsonb default '{}'::jsonb) returns bigint
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  msg text := btrim(coalesce(p_message, ''));
  ctx jsonb := '{}'::jsonb;
  k text;
  new_id bigint;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  if char_length(msg) < 3 then raise exception 'Message trop court'; end if;
  if char_length(msg) > 1000 then msg := left(msg, 1000); end if;
  if (select count(*) from public.player_feedback f where f.user_id = uid and f.created_at > now() - interval '1 day') >= 5 then
    raise exception 'Trop d''avis envoyés aujourd''hui, merci ! Réessayez demain.';
  end if;
  if jsonb_typeof(p_context) = 'object' then
    foreach k in array array['version', 'platform', 'lang', 'view', 'played', 'wins', 'parts', 'chapter', 'dice', 'device'] loop
      if p_context ? k and jsonb_typeof(p_context -> k) in ('string', 'number') then
        ctx := ctx || jsonb_build_object(k, left(p_context ->> k, 60));
      end if;
    end loop;
  end if;
  insert into public.player_feedback (user_id, kind, mood, message, context)
  values (uid, case when p_kind in ('avis', 'idee', 'bug', 'autre') then p_kind else 'avis' end,
          case when p_mood between 1 and 5 then p_mood end, msg, ctx)
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.admin_list_feedback(p_status text default null) returns table (
  id bigint, created_at timestamptz, kind text, mood smallint, message text, context jsonb, status text, user_id uuid, player text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  return query select f.id, f.created_at, f.kind, f.mood, f.message, f.context, f.status, f.user_id,
      coalesce(nullif(s.summary ->> 'hero', ''), nullif(s.summary ->> 'pseudo', ''))
    from public.player_feedback f left join public.player_saves s on s.user_id = f.user_id
    where p_status is null or f.status = p_status
    order by f.created_at desc limit 500;
end $$;

create or replace function public.admin_set_feedback(p_id bigint, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  if p_status = 'delete' then delete from public.player_feedback where id = p_id; return; end if;
  if p_status not in ('new', 'read', 'done') then raise exception 'Statut inconnu'; end if;
  update public.player_feedback set status = p_status where id = p_id;
end $$;

-- Liste des joueurs pour l'administrateur : progression lue dans la sauvegarde, date d'arrivée, Pack Sage, masquage, avis envoyés.
create or replace function public.admin_players() returns table (
  user_id uuid, created_at timestamptz, updated_at timestamptz, summary jsonb, played integer, wins integer, parts integer, chapter integer,
  sage boolean, sage_source text, hidden text, pending_gold integer, feedback integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  return query
  select s.user_id, u.created_at, s.updated_at, s.summary,
    public.stats_int(s.data #> '{matchStats,wins}') + public.stats_int(s.data #> '{matchStats,losses}') + public.stats_int(s.data #> '{matchStats,draws}'),
    public.stats_int(s.data #> '{matchStats,wins}'),
    (select count(*)::integer from jsonb_each(case when jsonb_typeof(s.data #> '{story,done}') = 'object' then s.data #> '{story,done}' else '{}'::jsonb end) e where e.value = 'true'::jsonb),
    (select coalesce(max(substring(e.key from '^c(\d+)p')::integer), 0) from jsonb_each(case when jsonb_typeof(s.data #> '{story,done}') = 'object' then s.data #> '{story,done}' else '{}'::jsonb end) e
      where e.value = 'true'::jsonb and e.key ~ '^c\d+p'),
    coalesce(g.sage, false), g.source, h.reason,
    coalesce((select sum(x.amount)::integer from public.gold_gifts x where x.user_id = s.user_id and x.claimed_at is null), 0),
    (select count(*)::integer from public.player_feedback f where f.user_id = s.user_id)
  from public.player_saves s
  join auth.users u on u.id = s.user_id
  left join public.premium_grants g on g.user_id = s.user_id
  left join public.admin_hidden_players h on h.user_id = s.user_id
  order by s.updated_at desc
  limit 3000;
end $$;

-- Masquer (p_reason : moi, test, robot, vide, autre) ou réafficher (p_reason null) un compte.
create or replace function public.admin_hide_player(p_user uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  if p_reason is null then delete from public.admin_hidden_players where user_id = p_user; return; end if;
  if p_reason not in ('moi', 'test', 'robot', 'vide', 'autre') then raise exception 'Raison inconnue'; end if;
  insert into public.admin_hidden_players (user_id, reason) values (p_user, p_reason)
  on conflict (user_id) do update set reason = excluded.reason, created_at = now();
end $$;

-- Masque d'un coup les comptes vides (ni héros, ni partie jouée, ni histoire, ni avis) arrivés il y a plus de p_days jours :
-- surtout des robots de test ou des téléchargements jamais vraiment lancés. Renvoie le nombre de comptes masqués.
create or replace function public.admin_hide_empty(p_days integer default 1) returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  with c as (
    insert into public.admin_hidden_players (user_id, reason)
    select s.user_id, 'vide' from public.player_saves s join auth.users u on u.id = s.user_id
    where u.created_at < now() - make_interval(days => greatest(coalesce(p_days, 1), 0))
      and coalesce(s.data #>> '{hero,name}', '') = ''
      and public.stats_int(s.data #> '{matchStats,wins}') + public.stats_int(s.data #> '{matchStats,losses}') + public.stats_int(s.data #> '{matchStats,draws}') = 0
      and not exists (select 1 from jsonb_each(case when jsonb_typeof(s.data #> '{story,done}') = 'object' then s.data #> '{story,done}' else '{}'::jsonb end) e where e.value = 'true'::jsonb)
      and not exists (select 1 from public.player_feedback f where f.user_id = s.user_id)
      and not exists (select 1 from public.premium_grants g where g.user_id = s.user_id)
    on conflict (user_id) do nothing
    returning 1
  ) select count(*) into n from c;
  return n;
end $$;

revoke all on function public.stats_int(jsonb) from public, anon;
revoke all on function public.admin_stats(integer) from public, anon;
revoke all on function public.send_feedback(text, integer, text, jsonb) from public, anon;
revoke all on function public.admin_list_feedback(text) from public, anon;
revoke all on function public.admin_set_feedback(bigint, text) from public, anon;
revoke all on function public.admin_players() from public, anon;
revoke all on function public.admin_hide_player(uuid, text) from public, anon;
revoke all on function public.admin_hide_empty(integer) from public, anon;
grant execute on function public.admin_stats(integer) to authenticated;
grant execute on function public.send_feedback(text, integer, text, jsonb) to authenticated;
grant execute on function public.admin_list_feedback(text) to authenticated;
grant execute on function public.admin_set_feedback(bigint, text) to authenticated;
grant execute on function public.admin_players() to authenticated;
grant execute on function public.admin_hide_player(uuid, text) to authenticated;
grant execute on function public.admin_hide_empty(integer) to authenticated;
