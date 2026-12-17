-- ENG-BONDS-001: owner-only Player Bond and current party-aura presentation.
-- Local reviewed candidate only; no top-level transaction control.
-- Requires player-bonds-v1.sql and player-bonds-aura-v1.sql.

CREATE OR REPLACE FUNCTION public.player_bond_pair_conditions_from_projection(
  _projection jsonb,_bond_key text,_party uuid,_node uuid
) RETURNS boolean
LANGUAGE sql IMMUTABLE SECURITY DEFINER SET search_path=pg_catalog,public,pg_temp AS $function$
  SELECT COALESCE((
    SELECT (p.value->>'different_accounts')::boolean
      AND (p.value->>'a_online')::boolean AND (p.value->>'b_online')::boolean
      AND (p.value->>'a_alive')::boolean AND (p.value->>'b_alive')::boolean
      AND (p.value->>'level')::integer>0
      AND p.value->>'a_party_id'=_party::text AND p.value->>'b_party_id'=_party::text
      AND p.value->>'a_node_id'=_node::text AND p.value->>'b_node_id'=_node::text
    FROM jsonb_array_elements(COALESCE(_projection,'[]'::jsonb)) p
    WHERE p.value->>'bond_key'=_bond_key
  ),false);
$function$;
REVOKE ALL ON FUNCTION public.player_bond_pair_conditions_from_projection(jsonb,text,uuid,uuid)
FROM PUBLIC,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION public.player_bond_state(_character uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $function$
DECLARE
  me public.characters%ROWTYPE;
  recipient_party uuid;
  projection jsonb := '[]'::jsonb;
  provider jsonb;
  aura integer;
BEGIN
  IF _character IS NULL OR NOT public.owns_character(_character) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  SELECT * INTO STRICT me FROM public.characters
  WHERE id = _character AND deleted_at IS NULL;
  SELECT party_id INTO recipient_party FROM public.party_members
  WHERE character_id=me.id AND status='accepted';
  IF recipient_party IS NOT NULL AND me.current_node_id IS NOT NULL THEN
    projection := public.player_bond_claim_projection(me.current_node_id,clock_timestamp());
  END IF;
  aura := public.player_bond_aura_level(me.id,me.current_node_id,clock_timestamp());
  SELECT jsonb_build_object(
    'characterIds',jsonb_build_array(a.id,b.id),
    'names',jsonb_build_array(a.name,b.name)
  ) INTO provider
  FROM jsonb_array_elements(projection) p
  JOIN public.characters a ON a.id=(p.value->>'character_a_id')::uuid AND a.deleted_at IS NULL
  JOIN public.characters b ON b.id=(p.value->>'character_b_id')::uuid AND b.deleted_at IS NULL
  WHERE (p.value->>'level')::integer=aura AND aura>0
    AND public.player_bond_pair_conditions_from_projection(projection,p.value->>'bond_key',recipient_party,me.current_node_id)
  ORDER BY p.value->>'bond_key'
  LIMIT 1;
  RETURN jsonb_build_object(
    'kind','player_bond_state',
    'characterId',me.id,
    'auraLevel',aura,
    'auraProviderCharacterIds',COALESCE(provider->'characterIds','[]'::jsonb),
    'auraProviderNames',COALESCE(provider->'names','[]'::jsonb),
    'bonds',COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'bondKey',b.character_a_id::text || ':' || b.character_b_id::text,
        'partnerCharacterId',partner.id,
        'partnerName',partner.name,
        'level',public.player_bond_level(b.progress),
        'progress',b.progress,
        'eligible',public.player_bond_pair_conditions_from_projection(
          projection,b.character_a_id::text || ':' || b.character_b_id::text,recipient_party,me.current_node_id)
      ) ORDER BY public.player_bond_level(b.progress) DESC,partner.name,partner.id)
      FROM public.character_player_bonds b
      JOIN public.characters a ON a.id=b.character_a_id AND a.deleted_at IS NULL
      JOIN public.characters partner ON partner.id=b.character_b_id AND partner.deleted_at IS NULL
      WHERE b.character_a_id=me.id AND a.user_id<>partner.user_id
      UNION ALL
      SELECT jsonb_build_object(
        'bondKey',b.character_a_id::text || ':' || b.character_b_id::text,
        'partnerCharacterId',partner.id,
        'partnerName',partner.name,
        'level',public.player_bond_level(b.progress),
        'progress',b.progress,
        'eligible',public.player_bond_pair_conditions_from_projection(
          projection,b.character_a_id::text || ':' || b.character_b_id::text,recipient_party,me.current_node_id)
      )
      FROM public.character_player_bonds b
      JOIN public.characters partner ON partner.id=b.character_a_id AND partner.deleted_at IS NULL
      JOIN public.characters me_again ON me_again.id=b.character_b_id AND me_again.deleted_at IS NULL
      WHERE b.character_b_id=me.id AND partner.user_id<>me_again.user_id
    ),'[]'::jsonb)
  );
END;
$function$;
REVOKE ALL ON FUNCTION public.player_bond_state(uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.player_bond_state(uuid) TO authenticated;
