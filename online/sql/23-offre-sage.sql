-- Hackénia v575 — Offre de lancement : le Pack Sage offert aux 1000 premiers joueurs inscrits.
-- À exécuter une fois dans Supabase : SQL Editor › New query › coller ce fichier › Run.
-- Prérequis : 02-cloud-save.sql (player_saves), 07-premium.sql (premium_grants), 20-administration.sql (admin_hidden_players).
--
-- L'offre s'ouvre au moment où ce fichier est exécuté : seuls les comptes créés APRÈS cet instant sont comptés.
-- Conditions (lues sur la sauvegarde en ligne, jamais sur ce que le client affirme) : pseudo ou nom de héros renseigné
-- et au moins une partie jouée en duel. Le pack est écrit dans premium_grants (source = 'offre') : le jeu l'active
-- ensuite comme n'importe quel droit (my_premium). Un joueur ne reçoit qu'une place, et jamais plus de 1000 ne sont attribuées.

create table if not exists public.sage_offer (
  id       boolean primary key default true check (id),
  start_at timestamptz not null default now(),
  max_slots integer not null default 1000
);
insert into public.sage_offer (id) values (true) on conflict (id) do nothing;
alter table public.sage_offer enable row level security;

create table if not exists public.sage_offer_claims (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  rank       integer not null,
  claimed_at timestamptz not null default now()
);
alter table public.sage_offer_claims enable row level security;
-- Aucune règle d'accès : uniquement à travers les fonctions ci-dessous.

create or replace function public.claim_sage_offer() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  o public.sage_offer;
  uid uuid := auth.uid();
  created timestamptz;
  s record;
  taken integer;
  played integer;
begin
  if uid is null then return jsonb_build_object('status', 'closed'); end if;
  select * into o from public.sage_offer where id;
  if o.start_at is null then return jsonb_build_object('status', 'closed'); end if;
  if exists (select 1 from public.premium_grants where user_id = uid) then return jsonb_build_object('status', 'already'); end if;
  select u.created_at into created from auth.users u where u.id = uid;
  if created is null or created < o.start_at then return jsonb_build_object('status', 'closed'); end if;
  if exists (select 1 from public.admin_hidden_players h where h.user_id = uid) then return jsonb_build_object('status', 'closed'); end if;
  perform pg_advisory_xact_lock(hashtext('sage_offer'));
  select count(*) into taken from public.sage_offer_claims;
  if taken >= o.max_slots then return jsonb_build_object('status', 'full'); end if;
  select * into s from public.player_saves where user_id = uid;
  if not found then return jsonb_build_object('status', 'not_eligible'); end if;
  played := public.stats_int(s.data #> '{matchStats,wins}') + public.stats_int(s.data #> '{matchStats,losses}') + public.stats_int(s.data #> '{matchStats,draws}');
  if played < 1 or (coalesce(s.summary ->> 'pseudo', '') = '' and coalesce(s.summary ->> 'hero', '') = '') then
    return jsonb_build_object('status', 'not_eligible');
  end if;
  insert into public.sage_offer_claims (user_id, rank) values (uid, taken + 1);
  insert into public.premium_grants (user_id, sage, source) values (uid, true, 'offre')
    on conflict (user_id) do nothing;
  return jsonb_build_object('status', 'granted', 'rank', taken + 1);
end $$;

-- Places restantes (pour une éventuelle annonce) : un simple nombre.
create or replace function public.sage_offer_left() returns integer
language sql stable security definer set search_path = '' as $$
  select greatest(o.max_slots - (select count(*) from public.sage_offer_claims), 0)::integer from public.sage_offer o where o.id
$$;

revoke all on function public.claim_sage_offer() from public, anon;
revoke all on function public.sage_offer_left() from public, anon;
grant execute on function public.claim_sage_offer() to authenticated;
grant execute on function public.sage_offer_left() to authenticated;
