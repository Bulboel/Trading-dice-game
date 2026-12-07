-- Hackénia — mise à jour Supabase du 7 décembre 2026 (scripts 15, 16 et 17 réunis).
-- Tout est sans danger si une partie a déjà été exécutée : on peut tout coller d’un coup.
-- Supabase › SQL Editor › New query › coller › Run.

-- ======================= online/sql/15-bubulles.sql =======================
-- Hackénia v449 — Bubulles offertes par l'administrateur (100 à la fois, autant de fois que voulu).
-- À exécuter une fois dans Supabase : SQL Editor › New query › coller ce fichier › Run.
-- Prérequis : 03-dice-submissions.sql (is_hackenia_admin) et 07-premium.sql.
--
-- Principe : l'administrateur ajoute un cadeau dans gold_gifts (admin_give_gold). Le jeu du joueur le réclame avec
-- claim_gold_gifts() : chaque cadeau est marqué « reçu » côté serveur au moment où il est versé, il ne peut donc être
-- touché qu'une seule fois par compte, même avec plusieurs sauvegardes ou plusieurs téléphones.

create table if not exists public.gold_gifts (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  amount     integer not null check (amount between 1 and 100000),
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
create index if not exists gold_gifts_pending on public.gold_gifts (user_id) where claimed_at is null;
alter table public.gold_gifts enable row level security;
-- Aucune policy : la table n'est lisible et modifiable qu'à travers les fonctions ci-dessous.

create or replace function public.admin_give_gold(p_user uuid, p_amount integer default 100) returns integer
language plpgsql security definer set search_path = '' as $$
declare pending integer;
begin
  if not public.is_hackenia_admin() then raise exception 'Réservé à l''administrateur'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 100000 then raise exception 'Montant invalide'; end if;
  insert into public.gold_gifts (user_id, amount) values (p_user, p_amount);
  select coalesce(sum(amount), 0) into pending from public.gold_gifts where user_id = p_user and claimed_at is null;
  return pending; -- Bubulles en attente pour ce joueur (pas encore reçues)
end $$;

create or replace function public.claim_gold_gifts() returns integer
language plpgsql security definer set search_path = '' as $$
declare total integer;
begin
  if auth.uid() is null then return 0; end if;
  with c as (
    update public.gold_gifts set claimed_at = now()
    where user_id = auth.uid() and claimed_at is null
    returning amount
  ) select coalesce(sum(amount), 0) into total from c;
  return total;
end $$;

revoke all on function public.admin_give_gold(uuid, integer) from public, anon;
revoke all on function public.claim_gold_gifts() from public, anon;
grant execute on function public.admin_give_gold(uuid, integer) to authenticated;
grant execute on function public.claim_gold_gifts() to authenticated;

-- ======================= online/sql/16-free-move.sql =======================
-- v480 — Déplacement après la pose en ligne (règle officielle, comme contre l'ordinateur).
-- Une pose envoyée avec {"stay": true} ne passe plus le tour : le joueur peut encore déplacer une créature,
-- puis l'événement « end » passe la main. Les anciennes poses (sans « stay ») passent le tour comme avant.
-- online_features() permet au jeu de savoir que ce serveur connaît la règle (sinon il garde l'ancien fonctionnement).
-- À exécuter une fois dans Supabase › SQL Editor.

CREATE OR REPLACE FUNCTION public.play_action(p_game uuid, p_kind text, p_payload jsonb,
  p_expected_seq integer DEFAULT NULL::integer, p_as_seat smallint DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare
  v_seat smallint;      -- siège du joueur connecté
  v_actor smallint;     -- siège qui agit (lui-même, ou un siège IA qu’il pilote)
  v_game public.games%rowtype;
  v_seq  int;
  v_n    smallint;
begin
  select gp.seat into v_seat from public.game_players gp
   where gp.game_id = p_game and gp.user_id = auth.uid();
  if v_seat is null then raise exception 'tu ne fais pas partie de cette partie'; end if;

  select * into v_game from public.games g where g.id = p_game for update;
  if v_game.status <> 'playing' then raise exception 'partie non active'; end if;
  if p_kind not in ('hello','roll','place','move','skip','end','resign','win') then raise exception 'action inconnue'; end if;

  v_actor := v_seat;
  if p_as_seat is not null and p_as_seat <> v_seat then
    if v_game.mode <> '2v2' or p_as_seat <> all (v_game.ai_seats)
       or v_seat <> (select min(gp.seat) from public.game_players gp where gp.game_id = p_game) then
      raise exception 'siège IA non autorisé';
    end if;
    v_actor := p_as_seat;
  end if;
  v_n := case when v_game.mode = '2v2' then 4 else 2 end;

  if p_kind in ('roll','place','move','skip','end') and v_game.turn_seat <> v_actor then
    raise exception 'ce n''est pas ton tour';
  end if;
  if p_expected_seq is not null and p_expected_seq <> v_game.last_seq then
    raise exception 'désynchronisé (dernier événement : %)', v_game.last_seq;
  end if;

  v_seq := v_game.last_seq + 1;
  insert into public.game_events (game_id, seq, seat, kind, payload)
  values (p_game, v_seq, v_actor, p_kind, coalesce(p_payload, '{}'::jsonb));

  update public.games g set
    last_seq   = v_seq,
    updated_at = now(),
    turn_seat  = case when p_kind in ('skip','end')
                        or (p_kind = 'place' and coalesce(p_payload->>'stay','') <> 'true') then ((g.turn_seat + 1) % v_n)::smallint else g.turn_seat end,
    status     = case when p_kind in ('resign','win') then 'finished' else g.status end,
    -- 1v1 : winner = siège ; 2v2 : winner = équipe (0 = sièges 0 et 2, 1 = sièges 1 et 3)
    winner     = case when p_kind = 'resign' then (1 - (case when g.mode = '2v2' then v_actor % 2 else v_actor end))::smallint
                      when p_kind = 'win'    then (case when g.mode = '2v2' then v_actor % 2 else v_actor end)::smallint
                      else g.winner end
  where g.id = p_game;
  return v_seq;
end $function$;
REVOKE ALL ON FUNCTION public.play_action(uuid, text, jsonb, integer, smallint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.play_action(uuid, text, jsonb, integer, smallint) TO authenticated;

CREATE OR REPLACE FUNCTION public.online_features()
RETURNS text[]
LANGUAGE sql STABLE
AS $function$ select array['free-move']::text[] $function$;
GRANT EXECUTE ON FUNCTION public.online_features() TO anon, authenticated;

-- ======================= online/sql/17-catalogue-v497.sql =======================
-- Hackénia v497 — catalogue complet des dés : 26 nouveaux dés (310-335 : Sans-chiffres, squelette, drone, momie, chevalier d’Égide, maître d’armes, minotaure, nécromancienne, élémentaire de vent majeur, Vanessa, perroquet, loup de Bolduc, Mimie, Bolduc tigre et ours, licorne, créature chevelue, Makala, Nekram, Garor, Rhydra…) et « Heaum » renommé « Égide ».
-- À exécuter dans Supabase : SQL Editor › New query › coller ce fichier › Run. Sans danger si on le relance.
-- Catalogue des dés : 336 dés dans le jeu (2026-12-07)
-- Les raretés 7 (Énergie) et 8 (Crépitant) doivent être acceptées par la table : on remplace la contrainte (sans effet si elle l'accepte déjà).
alter table public.dice_catalog drop constraint if exists dice_catalog_rarity_check;
alter table public.dice_catalog add constraint dice_catalog_rarity_check check (rarity in (1,2,3,5,6,7,8));
insert into public.dice_catalog (id, name, rarity, active) values
  (0, 'Maebril', 1, true),
  (1, 'Max', 1, true),
  (2, 'Orven', 1, true),
  (3, 'Orven du Givre', 1, true),
  (4, 'Velmarys', 1, true),
  (5, 'Ven Ardent', 1, true),
  (6, 'Bulbalina Orageuse', 2, true),
  (7, 'Statue de Gliska', 2, true),
  (8, 'Frolgor', 2, true),
  (9, 'Statue givrée de Pennedra', 2, true),
  (10, 'Bulbalina', 2, true),
  (11, 'Pennedra', 2, true),
  (12, 'Jhimm d’argent', 3, true),
  (13, 'Kala d’argent', 3, true),
  (14, 'Grimgors d’argent', 3, true),
  (15, 'Gardienne d’argent', 3, true),
  (16, 'Eberien d’argent', 3, true),
  (17, 'Bolduc d’argent', 3, true),
  (18, 'Zackarie', 5, true),
  (19, 'Soryan', 5, true),
  (20, 'Idole d’or d’Orcus', 5, true),
  (21, 'Maebril d’or', 5, true),
  (22, 'Sameron', 5, true),
  (23, 'Sameron d’or', 5, true),
  (24, 'Gliska', 5, true),
  (25, 'Kayla légendaire', 5, true),
  (26, 'Hilam', 5, true),
  (27, 'Eberien légendaire', 5, true),
  (28, 'Bolduc légendaire', 5, true),
  (29, 'Bosco', 5, true),
  (30, 'Caleizis', 6, true),
  (31, 'Kayla céleste', 6, true),
  (32, 'Hilam, titan de jade', 6, true),
  (33, 'Lumérion', 6, true),
  (34, 'La fée Pachié', 6, true),
  (35, 'Soryan, phénix', 6, true),
  (36, 'Eberien', 3, true),
  (37, 'Kala', 3, true),
  (38, 'Grimgors', 3, true),
  (39, 'Jhimm', 3, true),
  (40, 'Bolduc', 3, true),
  (41, 'Gardienne du lac', 3, true),
  (42, 'Messire Balai', 3, true),
  (43, 'Éclat de foudre', 1, true),
  (44, 'Éclat de vent', 1, true),
  (45, 'Éclat de terre', 1, true),
  (46, 'Éclat de glace', 1, true),
  (47, 'Éclat d’eau', 1, true),
  (48, 'Éclat de feu', 1, true),
  (49, 'Sentier de foudre', 2, true),
  (50, 'Sentier de vent', 2, true),
  (51, 'Sentier de terre', 2, true),
  (52, 'Sentier de glace', 2, true),
  (53, 'Sentier d’eau', 2, true),
  (54, 'Sentier de feu', 2, true),
  (55, 'Max & Alastor', 3, true),
  (56, 'Orcus', 5, true),
  (57, 'Ven', 1, true),
  (58, 'Rayon de foudre', 7, true),
  (59, 'Rayon de vent', 7, true),
  (60, 'Rayon de terre', 7, true),
  (61, 'Rayon de glace', 7, true),
  (62, 'Rayon d’eau', 7, true),
  (63, 'Rayon de feu', 7, true),
  (64, 'Max des Brumes', 1, true),
  (65, 'Velmarys des Marées', 1, true),
  (66, 'Frolgor des Braises', 2, true),
  (67, 'Hydrelithe', 1, true),
  (68, 'Myconide', 2, true),
  (69, 'Yoris', 2, true),
  (70, 'Hydrelithe de foudre', 1, true),
  (71, 'Hydrelithe de vent', 1, true),
  (72, 'Bébémentaire de terre', 1, true),
  (73, 'Hydrelithe de glace', 1, true),
  (74, 'Bébémentaire d’eau', 1, true),
  (75, 'Bébémentaire de feu', 1, true),
  (76, 'Bosco de foudre', 1, true),
  (77, 'Bosco de vent', 1, true),
  (78, 'Bosco de terre', 1, true),
  (79, 'Bosco de glace', 1, true),
  (80, 'Bosco d’eau', 1, true),
  (81, 'Bébémentaire de foudre', 2, true),
  (82, 'Bébémentaire de vent', 2, true),
  (83, 'Bébémentaire de glace', 2, true),
  (84, 'Myconide d’eau', 2, true),
  (85, 'Myconide de feu', 2, true),
  (86, 'Zackarie l’Abyssale', 6, true),
  (87, 'Messire Balai d’or', 5, true),
  (88, 'Caleizis d’or', 5, true),
  (89, 'Pachié d’or', 5, true),
  (90, 'Hydrelithe majeure de terre', 6, true),
  (91, 'Mineur', 2, true),
  (92, 'Mineur de foudre', 2, true),
  (93, 'Mineur de vent', 2, true),
  (94, 'Mineur de glace', 2, true),
  (95, 'Mineur d’eau', 2, true),
  (96, 'Mineur de feu', 2, true),
  (97, 'Araignée', 1, true),
  (98, 'Araignée de foudre', 1, true),
  (99, 'Araignée de vent', 1, true),
  (100, 'Araignée de terre', 1, true),
  (101, 'Araignée de glace', 1, true),
  (102, 'Araignée d’eau', 1, true),
  (103, 'Araignée de feu', 1, true),
  (104, 'Araignée blanche', 3, true),
  (105, 'Grande araignée blanche', 3, true),
  (106, 'Grimgors le Maraudeur', 3, true),
  (107, 'Jhimm l’Éclaireur', 3, true),
  (108, 'Jordan', 3, true),
  (109, 'Eberien le Rempart', 3, true),
  (110, 'Kala, cheffe de meute', 3, true),
  (111, 'La Gardienne vaillante', 3, true),
  (112, 'Caleizis, tempête sacrée', 6, true),
  (113, 'Floréa', 6, true),
  (114, 'Hydrelithe, séisme sacré', 6, true),
  (115, 'Kayla, souffle sacré', 6, true),
  (116, 'Mur de glace', 3, true),
  (117, 'Piège à braises', 3, true),
  (118, 'Myconide le Guérisseur', 3, true),
  (119, 'Max l’Éclaireur', 3, true),
  (120, 'Duo de la Vapeur', 3, true),
  (121, 'Duo du Permafrost', 3, true),
  (122, 'Duo de la Tempête', 3, true),
  (123, 'Jumeaux de l’Éclipse', 5, true),
  (124, 'Jumeaux des Dunes', 5, true),
  (125, 'Jumeaux de l’Orage', 5, true),
  (126, 'Trio de la Brume', 6, true),
  (127, 'Trio du Brasier', 6, true),
  (128, 'Maebril Crépitant', 8, true),
  (129, 'Max Crépitant', 8, true),
  (130, 'Orven Crépitant', 8, true),
  (131, 'Velmarys Crépitant', 8, true),
  (132, 'Frolgor Crépitant', 8, true),
  (133, 'Bulbalina Crépitant', 8, true),
  (134, 'Pennedra Crépitant', 8, true),
  (135, 'Zackarie Crépitant', 8, true),
  (136, 'Soryan Crépitant', 8, true),
  (137, 'Sameron Crépitant', 8, true),
  (138, 'Gliska Crépitant', 8, true),
  (139, 'Kayla légendaire Crépitant', 8, true),
  (140, 'Hilam Crépitant', 8, true),
  (141, 'Eberien légendaire Crépitant', 8, true),
  (142, 'Bolduc légendaire Crépitant', 8, true),
  (143, 'Bosco Crépitant', 8, true),
  (144, 'Caleizis Crépitant', 8, true),
  (145, 'Lumérion Crépitant', 8, true),
  (146, 'La fée Pachié Crépitant', 8, true),
  (147, 'Eberien Crépitant', 8, true),
  (148, 'Kala Crépitant', 8, true),
  (149, 'Grimgors Crépitant', 8, true),
  (150, 'Jhimm Crépitant', 8, true),
  (151, 'Bolduc Crépitant', 8, true),
  (152, 'Gardienne du lac Crépitant', 8, true),
  (153, 'Messire Balai Crépitant', 8, true),
  (154, 'Max & Alastor Crépitant', 8, true),
  (155, 'Orcus Crépitant', 8, true),
  (156, 'Ven Crépitant', 8, true),
  (157, 'Hydrelithe Crépitant', 8, true),
  (158, 'Myconide Crépitant', 8, true),
  (159, 'Yoris Crépitant', 8, true),
  (160, 'Bébémentaire de terre Crépitant', 8, true),
  (161, 'Bébémentaire d’eau Crépitant', 8, true),
  (162, 'Bébémentaire de feu Crépitant', 8, true),
  (163, 'Bébémentaire de foudre Crépitant', 8, true),
  (164, 'Bébémentaire de vent Crépitant', 8, true),
  (165, 'Bébémentaire de glace Crépitant', 8, true),
  (166, 'Hydrelithe majeure de terre Crépitant', 8, true),
  (167, 'Mineur Crépitant', 8, true),
  (168, 'Araignée Crépitant', 8, true),
  (169, 'Araignée blanche Crépitant', 8, true),
  (170, 'Grande araignée blanche Crépitant', 8, true),
  (171, 'Floréa Crépitant', 8, true),
  (172, 'Duo de la Vapeur Crépitant', 8, true),
  (173, 'Duo du Permafrost Crépitant', 8, true),
  (174, 'Duo de la Tempête Crépitant', 8, true),
  (175, 'Jumeaux de l’Éclipse Crépitant', 8, true),
  (176, 'Jumeaux des Dunes Crépitant', 8, true),
  (177, 'Jumeaux de l’Orage Crépitant', 8, true),
  (178, 'Trio de la Brume Crépitant', 8, true),
  (179, 'Trio du Brasier Crépitant', 8, true),
  (180, 'Maebril Crépitant émeraude', 8, true),
  (181, 'Max Crépitant émeraude', 8, true),
  (182, 'Orven Crépitant émeraude', 8, true),
  (183, 'Velmarys Crépitant émeraude', 8, true),
  (184, 'Frolgor Crépitant émeraude', 8, true),
  (185, 'Bulbalina Crépitant émeraude', 8, true),
  (186, 'Pennedra Crépitant émeraude', 8, true),
  (187, 'Zackarie Crépitant émeraude', 8, true),
  (188, 'Soryan Crépitant émeraude', 8, true),
  (189, 'Sameron Crépitant émeraude', 8, true),
  (190, 'Gliska Crépitant émeraude', 8, true),
  (191, 'Kayla légendaire Crépitant émeraude', 8, true),
  (192, 'Hilam Crépitant émeraude', 8, true),
  (193, 'Eberien légendaire Crépitant émeraude', 8, true),
  (194, 'Bolduc légendaire Crépitant émeraude', 8, true),
  (195, 'Bosco Crépitant émeraude', 8, true),
  (196, 'Caleizis Crépitant émeraude', 8, true),
  (197, 'Lumérion Crépitant émeraude', 8, true),
  (198, 'La fée Pachié Crépitant émeraude', 8, true),
  (199, 'Eberien Crépitant émeraude', 8, true),
  (200, 'Kala Crépitant émeraude', 8, true),
  (201, 'Grimgors Crépitant émeraude', 8, true),
  (202, 'Jhimm Crépitant émeraude', 8, true),
  (203, 'Bolduc Crépitant émeraude', 8, true),
  (204, 'Gardienne du lac Crépitant émeraude', 8, true),
  (205, 'Messire Balai Crépitant émeraude', 8, true),
  (206, 'Max & Alastor Crépitant émeraude', 8, true),
  (207, 'Orcus Crépitant émeraude', 8, true),
  (208, 'Ven Crépitant émeraude', 8, true),
  (209, 'Hydrelithe Crépitant émeraude', 8, true),
  (210, 'Myconide Crépitant émeraude', 8, true),
  (211, 'Yoris Crépitant émeraude', 8, true),
  (212, 'Bébémentaire de terre Crépitant émeraude', 8, true),
  (213, 'Bébémentaire d’eau Crépitant émeraude', 8, true),
  (214, 'Bébémentaire de feu Crépitant émeraude', 8, true),
  (215, 'Bébémentaire de foudre Crépitant émeraude', 8, true),
  (216, 'Bébémentaire de vent Crépitant émeraude', 8, true),
  (217, 'Bébémentaire de glace Crépitant émeraude', 8, true),
  (218, 'Hydrelithe majeure de terre Crépitant émeraude', 8, true),
  (219, 'Mineur Crépitant émeraude', 8, true),
  (220, 'Araignée Crépitant émeraude', 8, true),
  (221, 'Araignée blanche Crépitant émeraude', 8, true),
  (222, 'Grande araignée blanche Crépitant émeraude', 8, true),
  (223, 'Floréa Crépitant émeraude', 8, true),
  (224, 'Duo de la Vapeur Crépitant émeraude', 8, true),
  (225, 'Duo du Permafrost Crépitant émeraude', 8, true),
  (226, 'Duo de la Tempête Crépitant émeraude', 8, true),
  (227, 'Jumeaux de l’Éclipse Crépitant émeraude', 8, true),
  (228, 'Jumeaux des Dunes Crépitant émeraude', 8, true),
  (229, 'Jumeaux de l’Orage Crépitant émeraude', 8, true),
  (230, 'Trio de la Brume Crépitant émeraude', 8, true),
  (231, 'Trio du Brasier Crépitant émeraude', 8, true),
  (232, 'Loup affamé', 1, true),
  (233, 'Loup affamé de foudre', 1, true),
  (234, 'Loup affamé de vent', 1, true),
  (235, 'Loup affamé de terre', 1, true),
  (236, 'Loup affamé de glace', 1, true),
  (237, 'Loup affamé d’eau', 1, true),
  (238, 'Loup affamé de feu', 1, true),
  (239, 'Larve capricieuse', 1, true),
  (240, 'Larve capricieuse de foudre', 1, true),
  (241, 'Larve capricieuse de vent', 1, true),
  (242, 'Larve capricieuse de terre', 1, true),
  (243, 'Larve capricieuse de glace', 1, true),
  (244, 'Larve capricieuse d’eau', 1, true),
  (245, 'Larve capricieuse de feu', 1, true),
  (246, 'Guerrier fantomatique', 2, true),
  (247, 'Guerrier fantomatique de foudre', 2, true),
  (248, 'Guerrier fantomatique de vent', 2, true),
  (249, 'Guerrier fantomatique de terre', 2, true),
  (250, 'Guerrier fantomatique de glace', 2, true),
  (251, 'Guerrier fantomatique d’eau', 2, true),
  (252, 'Guerrier fantomatique de feu', 2, true),
  (253, 'Loup', 1, true),
  (254, 'Larve', 1, true),
  (255, 'Guerrier fantôme', 2, true),
  (256, 'Loup Crépitant', 8, true),
  (257, 'Larve Crépitant', 8, true),
  (258, 'Guerrier fantôme Crépitant', 8, true),
  (259, 'Loup Crépitant émeraude', 8, true),
  (260, 'Larve Crépitant émeraude', 8, true),
  (261, 'Guerrier fantôme Crépitant émeraude', 8, true),
  (262, 'Canourson', 2, true),
  (263, 'Canours', 3, true),
  (264, 'Ver géant', 3, true),
  (265, 'Canourson Crépitant', 8, true),
  (266, 'Canours Crépitant', 8, true),
  (267, 'Ver géant Crépitant', 8, true),
  (268, 'Canourson Crépitant émeraude', 8, true),
  (269, 'Canours Crépitant émeraude', 8, true),
  (270, 'Ver géant Crépitant émeraude', 8, true),
  (271, 'Gobelin des collines', 1, true),
  (272, 'Gobelin des collines de foudre', 1, true),
  (273, 'Gobelin des collines de vent', 1, true),
  (274, 'Gobelin des collines de terre', 1, true),
  (275, 'Gobelin des collines de glace', 1, true),
  (276, 'Gobelin des collines d’eau', 1, true),
  (277, 'Gobelin des collines de feu', 1, true),
  (278, 'Maestro', 1, true),
  (279, 'Rat de Forfalla', 1, true),
  (280, 'Gobelin', 1, true),
  (281, 'Krak', 1, true),
  (282, 'Krek', 1, true),
  (283, 'Soldat de Lunargent', 1, true),
  (284, 'Velcan', 1, true),
  (285, 'Transporteur', 1, true),
  (286, 'Pèlerin', 1, true),
  (287, 'Faux enfants', 1, true),
  (288, 'Harpe de Bulbalina', 2, true),
  (289, 'Naïa', 2, true),
  (290, 'Lamie', 2, true),
  (291, 'Drahul', 2, true),
  (292, 'Griselda', 2, true),
  (293, 'Le Sans-chiffre', 2, true),
  (294, 'Ogre des collines noires', 3, true),
  (295, 'Golem de pierre', 3, true),
  (296, 'Égide', 3, true),
  (297, 'Licorne enragée', 3, true),
  (298, 'Bolduc de papier', 3, true),
  (299, 'Grimgors de papier', 3, true),
  (300, 'Eberien de papier', 3, true),
  (301, 'Kala de papier', 3, true),
  (302, 'Jhimm de papier', 3, true),
  (303, 'Élémentaire de feu majeur', 5, true),
  (304, 'Élémentaire de glace majeur', 5, true),
  (305, 'Erevan', 5, true),
  (306, 'Gobelin Crépitant', 8, true),
  (307, 'Gobelin Crépitant émeraude', 8, true),
  (308, 'Ogre des collines noires Crépitant', 8, true),
  (309, 'Ogre des collines noires Crépitant émeraude', 8, true),
  (310, 'Le Sans-chiffre de vent', 2, true),
  (311, 'Le Sans-chiffre de terre', 2, true),
  (312, 'Le Sans-chiffre de glace', 2, true),
  (313, 'Le Sans-chiffre d’eau', 2, true),
  (314, 'Le Sans-chiffre de feu', 2, true),
  (315, 'Squelette', 1, true),
  (316, 'Drone pentagone', 2, true),
  (317, 'Auguste la momie', 2, true),
  (318, 'Chevalier d’Égide', 2, true),
  (319, 'Le vieux maître d’armes', 2, true),
  (320, 'Minotaure', 3, true),
  (321, 'La nécromancienne', 3, true),
  (322, 'Élémentaire de vent majeur', 5, true),
  (323, 'Vanessa', 1, true),
  (324, 'Perroquet d’Erevan', 1, true),
  (325, 'Loup de Bolduc', 1, true),
  (326, 'Mimie', 2, true),
  (327, 'Bolduc tigre', 2, true),
  (328, 'Licorne', 3, true),
  (329, 'Bolduc ours', 3, true),
  (330, 'Créature chevelue', 1, true),
  (331, 'Makala', 2, true),
  (332, 'Nekram', 3, true),
  (333, 'Garor', 2, true),
  (334, 'Rhydra', 3, true),
  (335, 'Noldrik', 3, true)
on conflict (id) do update set name = excluded.name, rarity = excluded.rarity, active = true;
-- Dés qui ne sont plus dans le jeu : conservés dans le catalogue mais retirés des échanges
update public.dice_catalog set active = false where id not in (0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335);
