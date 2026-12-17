-- Hackénia v551 — titres visibles en ligne.
-- À exécuter une fois dans Supabase : SQL Editor › New query › coller ce fichier › Run (après 16-free-move.sql).
--
-- Chaque joueur d'une partie peut afficher un titre (gagné dans « Succès et titres »). Le serveur ne garde que l'identifiant
-- du titre (quelques lettres minuscules, par exemple « intouchable ») ; le jeu le traduit en texte, dans la langue du joueur.
-- Tant que ce fichier n'est pas exécuté, le jeu fonctionne comme avant : le titre ne s'affiche simplement pas.
BEGIN;

ALTER TABLE public.game_players ADD COLUMN IF NOT EXISTS title text;
ALTER TABLE public.game_players DROP CONSTRAINT IF EXISTS game_players_title_check;
ALTER TABLE public.game_players ADD CONSTRAINT game_players_title_check CHECK (title IS NULL OR title ~ '^[a-z]{2,24}$');

-- Le joueur choisit son propre titre, seulement dans une partie où il est assis, et seulement avant la fin de la partie.
CREATE OR REPLACE FUNCTION public.set_player_title(p_game uuid, p_title text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
declare v_title text := nullif(lower(trim(coalesce(p_title, ''))), '');
begin
  if v_title is not null and v_title !~ '^[a-z]{2,24}$' then raise exception 'Titre invalide'; end if;
  update public.game_players gp set title = v_title
  from public.games g
  where gp.game_id = p_game and g.id = gp.game_id and gp.user_id = auth.uid() and g.status <> 'finished';
end $function$;
REVOKE ALL ON FUNCTION public.set_player_title(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_player_title(uuid, text) TO authenticated;

-- Le jeu sait ainsi que ce serveur connaît les titres (en plus du déplacement après la pose).
CREATE OR REPLACE FUNCTION public.online_features()
RETURNS text[]
LANGUAGE sql STABLE
AS $function$ select array['free-move','titles']::text[] $function$;
GRANT EXECUTE ON FUNCTION public.online_features() TO anon, authenticated;

COMMIT;
