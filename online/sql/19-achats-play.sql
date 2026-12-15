-- Hackénia v537 — Achats Google Play (Pack Sage, Pack Élémentaire, soutien).
-- À exécuter une fois dans Supabase : SQL Editor › New query › coller ce fichier › Run.
-- Prérequis : 07-premium.sql (premium_grants).
--
-- Principe : le jeu n'accorde jamais un achat tout seul. Après un paiement, l'application envoie le jeton d'achat
-- à la fonction serveur « play-purchase » (online/functions/play-purchase), qui le vérifie auprès de Google,
-- l'enregistre dans play_purchases (un jeton ne sert qu'une fois, pour un seul joueur) et crée les droits
-- dans purchase_grants. Le jeu récupère ensuite ses droits avec claim_purchase_grants(), qui les marque
-- comme livrés : un achat n'est donc livré qu'une seule fois, même avec plusieurs appareils.
-- Seule la fonction serveur (clé service_role) écrit dans ces tables.

create table if not exists public.play_purchases (
  purchase_token text primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,
  product_id     text not null,
  order_id       text,
  quantity       integer not null default 1,
  created_at     timestamptz not null default now()
);
create index if not exists play_purchases_user on public.play_purchases (user_id);
alter table public.play_purchases enable row level security;
drop policy if exists "Lire ses achats" on public.play_purchases;
create policy "Lire ses achats" on public.play_purchases for select to authenticated using ((select auth.uid()) = user_id);

create table if not exists public.purchase_grants (
  id             bigserial primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,
  product_id     text not null,
  purchase_token text references public.play_purchases (purchase_token) on delete set null,
  meta           jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  delivered_at   timestamptz
);
create index if not exists purchase_grants_pending on public.purchase_grants (user_id) where delivered_at is null;
alter table public.purchase_grants enable row level security;
drop policy if exists "Lire ses droits" on public.purchase_grants;
create policy "Lire ses droits" on public.purchase_grants for select to authenticated using ((select auth.uid()) = user_id);

-- Le joueur récupère les droits pas encore livrés ; ils sont marqués livrés dans la même opération.
create or replace function public.claim_purchase_grants() returns table (id bigint, product_id text, meta jsonb, created_at timestamptz)
language sql volatile security definer set search_path = '' as $$
  update public.purchase_grants g set delivered_at = now()
   where g.user_id = auth.uid() and g.delivered_at is null
  returning g.id, g.product_id, g.meta, g.created_at
$$;

-- Nombre de soutiens du joueur (badge de mécène), recalculé depuis le serveur.
create or replace function public.my_support() returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.purchase_grants g where g.user_id = auth.uid() and g.product_id like 'soutien_%'
$$;

-- Vue d'ensemble pour l'administrateur (SQL Editor) : derniers achats.
create or replace function public.admin_list_purchases() returns table (created_at timestamptz, user_id uuid, product_id text, order_id text, quantity integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  return query select p.created_at, p.user_id, p.product_id, p.order_id, p.quantity from public.play_purchases p order by p.created_at desc limit 500;
end $$;

revoke all on function public.claim_purchase_grants() from public, anon;
revoke all on function public.my_support() from public, anon;
revoke all on function public.admin_list_purchases() from public, anon;
grant execute on function public.claim_purchase_grants() to authenticated;
grant execute on function public.my_support() to authenticated;
grant execute on function public.admin_list_purchases() to authenticated;
