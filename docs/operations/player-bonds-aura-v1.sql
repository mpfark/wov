-- ENG-BONDS-001: authoritative same-node party aura projection, 30-second lease and commit fence.
-- Local reviewed candidate only; no top-level transaction control. Requires player-bonds-v1.sql.
-- Existing world-idle use of combat2_player_presence remains unchanged.

ALTER TABLE public.combat2_player_presence ADD COLUMN logged_out_at timestamptz;
COMMENT ON COLUMN public.combat2_player_presence.logged_out_at IS 'Bond-online logout marker; heartbeat clears it. Existing world-idle queries intentionally ignore it.';

CREATE OR REPLACE FUNCTION public.player_bond_claim_projection(_node_id uuid, _now timestamptz)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'bond_key', b.character_a_id::text || ':' || b.character_b_id::text,
    'level', public.player_bond_level(b.progress),
    'character_a_id', b.character_a_id,
    'character_b_id', b.character_b_id,
    'different_accounts', ca.user_id <> cb.user_id,
    'a_online', pa.seen_at IS NOT NULL AND pa.logged_out_at IS NULL
      AND pa.seen_at > _now - interval '30 seconds',
    'b_online', pb.seen_at IS NOT NULL AND pb.logged_out_at IS NULL
      AND pb.seen_at > _now - interval '30 seconds',
    'a_alive', ca.hp > 0,
    'b_alive', cb.hp > 0,
    'a_party_id', pma.party_id,
    'b_party_id', pmb.party_id,
    'a_node_id', ca.current_node_id,
    'b_node_id', cb.current_node_id
  ) ORDER BY b.character_a_id, b.character_b_id), '[]'::jsonb)
  FROM public.character_player_bonds b
  JOIN public.characters ca ON ca.id = b.character_a_id AND ca.deleted_at IS NULL
  JOIN public.characters cb ON cb.id = b.character_b_id AND cb.deleted_at IS NULL
  LEFT JOIN LATERAL (
    SELECT pm.party_id FROM public.party_members pm
    WHERE pm.character_id = ca.id AND pm.status = 'accepted' LIMIT 1
  ) pma ON true
  LEFT JOIN LATERAL (
    SELECT pm.party_id FROM public.party_members pm
    WHERE pm.character_id = cb.id AND pm.status = 'accepted' LIMIT 1
  ) pmb ON true
  LEFT JOIN public.combat2_player_presence pa ON pa.character_id = ca.id
  LEFT JOIN public.combat2_player_presence pb ON pb.character_id = cb.id
  WHERE ca.current_node_id = _node_id AND cb.current_node_id = _node_id;
$$;
REVOKE ALL ON FUNCTION public.player_bond_claim_projection(uuid,timestamptz) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.player_bond_claim_projection(uuid,timestamptz) TO service_role;
COMMENT ON FUNCTION public.player_bond_claim_projection(uuid,timestamptz) IS 'PRIVATE: deterministic co-located pair projection; raw account IDs are reduced to a different-account boolean.';

CREATE OR REPLACE FUNCTION public.player_bond_aura_level(_character_id uuid, _node_id uuid, _now timestamptz)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
  SELECT COALESCE(MAX(public.player_bond_level(b.progress)), 0)::integer
  FROM public.party_members recipient
  JOIN public.characters rc ON rc.id = recipient.character_id AND rc.deleted_at IS NULL
  JOIN public.character_player_bonds b ON true
  JOIN public.characters ca ON ca.id = b.character_a_id AND ca.deleted_at IS NULL
  JOIN public.characters cb ON cb.id = b.character_b_id AND cb.deleted_at IS NULL
  JOIN public.party_members pma ON pma.character_id = ca.id AND pma.status = 'accepted'
    AND pma.party_id = recipient.party_id
  JOIN public.party_members pmb ON pmb.character_id = cb.id AND pmb.status = 'accepted'
    AND pmb.party_id = recipient.party_id
  JOIN public.combat2_player_presence pa ON pa.character_id = ca.id AND pa.logged_out_at IS NULL
    AND pa.seen_at > _now - interval '30 seconds'
  JOIN public.combat2_player_presence pb ON pb.character_id = cb.id AND pb.logged_out_at IS NULL
    AND pb.seen_at > _now - interval '30 seconds'
  WHERE recipient.character_id = _character_id AND recipient.status = 'accepted'
    AND rc.current_node_id = _node_id
    AND ca.current_node_id = _node_id AND cb.current_node_id = _node_id
    AND ca.hp > 0 AND cb.hp > 0 AND ca.user_id <> cb.user_id
    AND public.player_bond_level(b.progress) > 0;
$$;
REVOKE ALL ON FUNCTION public.player_bond_aura_level(uuid,uuid,timestamptz) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.player_bond_aura_level(uuid,uuid,timestamptz) TO service_role;
COMMENT ON FUNCTION public.player_bond_aura_level(uuid,uuid,timestamptz) IS 'PRIVATE: strongest-only aura for every accepted same-node party member, including recipients without pairs.';

CREATE OR REPLACE FUNCTION public.combat2_presence_logout(_character_id uuid)
RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE caller uuid := auth.uid();
BEGIN
  IF caller IS NULL OR NOT EXISTS(SELECT 1 FROM public.characters c
    WHERE c.id = _character_id AND c.user_id = caller) THEN
    RETURN jsonb_build_object('ok', false, 'kind', 'not_authorized');
  END IF;
  UPDATE public.combat2_player_presence SET logged_out_at = clock_timestamp()
  WHERE character_id = _character_id AND user_id = caller;
  RETURN jsonb_build_object('ok', true, 'kind', 'signed_out');
END;
$$;
REVOKE ALL ON FUNCTION public.combat2_presence_logout(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.combat2_presence_logout(uuid) TO authenticated, service_role;

-- Re-authentication clears only the Bond logout marker; no world-idle predicate changes.
DO $presence_patch$
DECLARE target regprocedure; definition text; patched text; anchor text;
  replacement text; owner_before oid; config_before text[]; acl_before aclitem[];
BEGIN
  FOREACH target IN ARRAY ARRAY[
    'public.combat2_presence_heartbeat(uuid)'::regprocedure,
    'public.combat2_session_access(uuid,uuid)'::regprocedure
  ] LOOP
    SELECT pg_get_functiondef(target::oid), proowner, proconfig, proacl
    INTO definition, owner_before, config_before, acl_before FROM pg_proc WHERE oid = target::oid;
    anchor := 'ON CONFLICT(character_id) DO UPDATE SET user_id=EXCLUDED.user_id,seen_at=clock_timestamp();';
    replacement := 'ON CONFLICT(character_id) DO UPDATE SET user_id=EXCLUDED.user_id,seen_at=clock_timestamp(),logged_out_at=NULL;';
    IF definition IS NULL OR position(anchor IN definition) = 0 THEN
      RAISE EXCEPTION 'Player Bond presence anchor drift: %', target;
    END IF;
    patched := replace(definition, anchor, replacement);
    EXECUTE patched;
    IF NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid = target::oid
      AND proowner = owner_before AND proconfig IS NOT DISTINCT FROM config_before
      AND proacl IS NOT DISTINCT FROM acl_before) THEN
      RAISE EXCEPTION 'Player Bond presence authority changed: %', target;
    END IF;
  END LOOP;
END;
$presence_patch$;

-- Add the pair projection immediately before pending events in the current inner claim.
DO $claim_patch$
DECLARE target regprocedure := 'public.node_tick_claim_without_canary_gate(uuid,integer)'::regprocedure;
  definition text; patched text; anchor text; replacement text;
  owner_before oid; config_before text[]; acl_before aclitem[];
BEGIN
  SELECT pg_get_functiondef(target::oid), proowner, proconfig, proacl
  INTO definition, owner_before, config_before, acl_before FROM pg_proc WHERE oid = target::oid;
  anchor := $anchor$
    'pending_events'$anchor$;
  replacement := $replacement$
    'player_bonds', public.player_bond_claim_projection(e.node_id, now()),
    'pending_events'$replacement$;
  IF definition IS NULL OR position(anchor IN definition) = 0
      OR position('player_bond_claim_projection' IN COALESCE(definition,'')) > 0 THEN
    RAISE EXCEPTION 'Player Bond claim projection anchor drift';
  END IF;
  patched := replace(definition, anchor, replacement);
  EXECUTE patched;
  IF NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid = target::oid
    AND proowner = owner_before AND proconfig IS NOT DISTINCT FROM config_before
    AND proacl IS NOT DISTINCT FROM acl_before
    AND position('player_bond_claim_projection(e.node_id, now())' IN prosrc) > 0) THEN
    RAISE EXCEPTION 'Player Bond claim patch verification failed';
  END IF;
END;
$claim_patch$;

-- Before any mutation, refuse a proposal whose Bond/party/node/alive/online basis changed.
DO $commit_patch$
DECLARE target regprocedure := 'public.node_tick_commit_without_bounded_failure(uuid,uuid,integer,integer,bigint,uuid[],jsonb)'::regprocedure;
  definition text; patched text; anchor text; replacement text;
  owner_before oid; config_before text[]; acl_before aclitem[];
BEGIN
  SELECT pg_get_functiondef(target::oid), proowner, proconfig, proacl
  INTO definition, owner_before, config_before, acl_before FROM pg_proc WHERE oid = target::oid;
  anchor := '  -- A stale repair, transfer, delete, equip/unequip, break, or fighter entry';
  replacement := $replacement$  -- Player Bond aura dependencies are part of the frozen claim.
  IF COALESCE(_proposed->'player_bond_fence', '[]'::jsonb)
      IS DISTINCT FROM public.player_bond_claim_projection(e.node_id, clock_timestamp()) THEN
    RETURN jsonb_build_object('ok', false, 'kind', 'stale_player_bonds');
  END IF;

  -- A stale repair, transfer, delete, equip/unequip, break, or fighter entry$replacement$;
  IF definition IS NULL OR position(anchor IN definition) = 0
      OR position('stale_player_bonds' IN COALESCE(definition,'')) > 0 THEN
    RAISE EXCEPTION 'Player Bond commit fence anchor drift';
  END IF;
  patched := replace(definition, anchor, replacement);
  EXECUTE patched;
  IF NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid = target::oid
    AND proowner = owner_before AND proconfig IS NOT DISTINCT FROM config_before
    AND proacl IS NOT DISTINCT FROM acl_before
    AND position('stale_player_bonds' IN prosrc) > 0) THEN
    RAISE EXCEPTION 'Player Bond commit patch verification failed';
  END IF;
END;
$commit_patch$;
