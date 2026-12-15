-- v539 — Relevé des erreurs du jeu (bugs rencontrés par les joueurs), visible dans l'espace administrateur, onglet « Erreurs ».
-- À exécuter une fois dans Supabase → SQL Editor (ré-exécutable sans risque). Prérequis : 02 (sauvegarde en ligne), 20 (administration).
-- Ce qui est envoyé : le message d'erreur, le fichier et la ligne, un extrait de la pile d'appels, la version du jeu,
-- Android ou web, la langue et l'écran du jeu. Aucune donnée personnelle. Au plus 30 erreurs par joueur et par jour.

create table if not exists public.client_errors (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  message text not null,
  source text not null default '',
  stack text not null default '',
  version text not null default '',
  platform text not null default '',
  lang text not null default '',
  screen text not null default '',
  hits integer not null default 1
);
create index if not exists client_errors_created on public.client_errors (created_at desc);
create index if not exists client_errors_user_day on public.client_errors (user_id, created_at);
alter table public.client_errors enable row level security;
-- aucune politique : personne ne lit ni n'écrit directement, tout passe par les fonctions ci-dessous
revoke all on public.client_errors from anon, authenticated;

create or replace function public.report_error(p jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  msg text := left(trim(coalesce(p->>'message', '')), 300);
  n integer := 1;
begin
  if me is null or msg = '' then return false; end if;
  if (select count(*) from public.client_errors where user_id = me and created_at > now() - interval '1 day') >= 30 then
    return false;
  end if;
  if jsonb_typeof(p->'hits') = 'number' then n := greatest(1, least(500, (p->>'hits')::numeric::integer)); end if;
  -- ménage : de temps en temps, on efface les relevés de plus de 90 jours
  if random() < 0.02 then delete from public.client_errors where created_at < now() - interval '90 days'; end if;
  insert into public.client_errors (user_id, message, source, stack, version, platform, lang, screen, hits)
  values (me, msg,
    left(coalesce(p->>'source', ''), 200),
    left(coalesce(p->>'stack', ''), 1500),
    left(coalesce(p->>'version', ''), 20),
    case when p->>'platform' in ('android', 'web') then p->>'platform' else '' end,
    case when p->>'lang' in ('fr', 'en') then p->>'lang' else '' end,
    left(coalesce(p->>'screen', ''), 30),
    n);
  return true;
end $$;

-- Erreurs regroupées (même message au même endroit) sur les p_days derniers jours, les plus fréquentes d'abord.
create or replace function public.admin_errors(p_days integer default 7)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  return coalesce((
    select jsonb_agg(g order by (g->>'hits')::integer desc, g->>'last' desc)
    from (
      select jsonb_build_object(
        'message', e.message,
        'source', e.source,
        'hits', sum(e.hits),
        'players', count(distinct e.user_id),
        'first', min(e.created_at),
        'last', max(e.created_at),
        'versions', (select jsonb_agg(distinct v) from unnest(array_agg(e.version)) v where v <> ''),
        'platforms', (select jsonb_agg(distinct v) from unnest(array_agg(e.platform)) v where v <> ''),
        'screens', (select jsonb_agg(distinct v) from unnest(array_agg(e.screen)) v where v <> ''),
        'stack', (array_agg(e.stack order by e.created_at desc))[1]
      ) as g
      from public.client_errors e
      where e.created_at > now() - make_interval(days => greatest(1, least(90, coalesce(p_days, 7))))
      group by e.message, e.source
      limit 200
    ) t), '[]'::jsonb);
end $$;

-- Marquer une erreur comme corrigée : on efface ses relevés (message + endroit). Sans argument : tout effacer.
create or replace function public.admin_clear_errors(p_message text default null, p_source text default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  delete from public.client_errors
  where p_message is null or (message = p_message and source = coalesce(p_source, ''));
  get diagnostics n = row_count;
  return n;
end $$;


revoke all on function public.report_error(jsonb) from public, anon;
revoke all on function public.admin_errors(integer) from public, anon;
revoke all on function public.admin_clear_errors(text, text) from public, anon;
grant execute on function public.report_error(jsonb) to authenticated;
grant execute on function public.admin_errors(integer) to authenticated;
grant execute on function public.admin_clear_errors(text, text) to authenticated;
