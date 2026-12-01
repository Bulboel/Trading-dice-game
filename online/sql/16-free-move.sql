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
