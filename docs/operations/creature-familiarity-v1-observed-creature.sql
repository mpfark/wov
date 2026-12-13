-- Preserve the exact ordinary-world creature most recently learned from.
ALTER TABLE public.character_species_familiarity ADD COLUMN last_creature_id uuid;
ALTER TABLE public.character_family_familiarity ADD COLUMN last_creature_id uuid;

CREATE OR REPLACE FUNCTION public.creature_familiarity_apply_reward_internal(_reward_claim_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  existing public.character_familiarity_award%ROWTYPE;
  cfg public.creature_familiarity_config%ROWTYPE;
  v record;
  old_species_experience integer;
  new_species_experience integer;
  old_family_experience integer;
  new_family_experience integer;
  old_species_rank integer := 0;
  new_species_rank integer := 0;
  old_family_rank integer := 0;
  new_family_rank integer := 0;
  level_multiplier numeric;
  species_points integer := 0;
  family_points integer := 0;
  award_id uuid;
BEGIN
  SELECT * INTO existing FROM public.character_familiarity_award WHERE reward_claim_id = _reward_claim_id;
  IF FOUND THEN RETURN jsonb_build_object('ok', true, 'kind', 'replayed', 'award_id', existing.id); END IF;

  SELECT * INTO cfg FROM public.creature_familiarity_config WHERE key = 'default';
  IF NOT FOUND THEN RAISE EXCEPTION 'familiarity_config_missing'; END IF;

  SELECT rc.id AS reward_claim_id, rc.encounter_id, rc.creature_id, rc.spawn_seq,
    rc.character_id, ne.test_arena_id, cr.name AS creature_name, cr.level AS creature_level,
    cr.rarity::text AS rarity, cr.family_id, cr.species_id,
    ch.level AS character_level, ch.name AS character_name
  INTO v
  FROM public.node_reward_claim rc
  JOIN public.node_encounter ne ON ne.id = rc.encounter_id
  JOIN public.creatures cr ON cr.id = rc.creature_id
  JOIN public.characters ch ON ch.id = rc.character_id
  WHERE rc.id = _reward_claim_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'familiarity_reward_not_found'; END IF;
  IF v.test_arena_id IS NOT NULL OR left(v.creature_name, 3) = 'ZZ_' THEN
    RETURN jsonb_build_object('ok', true, 'kind', 'excluded');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.node_participation np
    WHERE np.encounter_id = v.encounter_id AND np.creature_id = v.creature_id
      AND np.spawn_seq = v.spawn_seq AND np.character_id = v.character_id
      AND np.qualification = 'qualified'
  ) THEN RAISE EXCEPTION 'familiarity_unqualified_reward'; END IF;

  level_multiplier := CASE
    WHEN v.character_level - v.creature_level >= 11 THEN (cfg.level_multipliers->>'lower_11_plus')::numeric
    WHEN v.character_level - v.creature_level >= 8 THEN (cfg.level_multipliers->>'lower_8_10')::numeric
    WHEN v.character_level - v.creature_level >= 4 THEN (cfg.level_multipliers->>'lower_4_7')::numeric
    ELSE (cfg.level_multipliers->>'standard')::numeric END;
  IF level_multiplier IS NULL OR level_multiplier <= 0 OR level_multiplier > 1 THEN
    RAISE EXCEPTION 'familiarity_invalid_level_multiplier';
  END IF;

  IF v.species_id IS NOT NULL THEN
    species_points := GREATEST(1, floor(COALESCE(
      (cfg.rarity_species_xp->>v.rarity)::integer,
      (cfg.rarity_species_xp->>'regular')::integer) * level_multiplier))::integer;
  END IF;
  IF v.family_id IS NOT NULL THEN
    IF v.species_id IS NULL THEN
      species_points := GREATEST(1, floor(COALESCE(
        (cfg.rarity_species_xp->>v.rarity)::integer,
        (cfg.rarity_species_xp->>'regular')::integer) * level_multiplier))::integer;
    END IF;
    family_points := GREATEST(1, floor(species_points * cfg.family_share))::integer;
  END IF;
  IF v.species_id IS NULL THEN species_points := 0; END IF;
  IF species_points = 0 AND family_points = 0 THEN
    RETURN jsonb_build_object('ok', true, 'kind', 'unclassified');
  END IF;

  IF v.species_id IS NOT NULL THEN
    SELECT experience INTO old_species_experience FROM public.character_species_familiarity
    WHERE character_id = v.character_id AND species_id = v.species_id;
    old_species_experience := COALESCE(old_species_experience, 0);
    old_species_rank := public.creature_familiarity_rank(old_species_experience, cfg.species_thresholds);
  END IF;
  IF v.family_id IS NOT NULL THEN
    SELECT experience INTO old_family_experience FROM public.character_family_familiarity
    WHERE character_id = v.character_id AND family_id = v.family_id;
    old_family_experience := COALESCE(old_family_experience, 0);
    old_family_rank := public.creature_familiarity_family_rank(
      v.character_id, v.family_id, old_family_experience, cfg.family_thresholds);
  END IF;

  INSERT INTO public.character_familiarity_award (
    reward_claim_id, encounter_id, character_id, creature_id, spawn_seq,
    family_id, species_id, species_xp, family_xp,
    species_old_rank, species_new_rank, family_old_rank, family_new_rank, config_version
  ) VALUES (
    v.reward_claim_id, v.encounter_id, v.character_id, v.creature_id, v.spawn_seq,
    v.family_id, v.species_id, species_points, family_points,
    old_species_rank, old_species_rank, old_family_rank, old_family_rank, cfg.version
  ) ON CONFLICT (reward_claim_id) DO NOTHING RETURNING id INTO award_id;
  IF award_id IS NULL THEN
    SELECT id INTO award_id FROM public.character_familiarity_award WHERE reward_claim_id = _reward_claim_id;
    RETURN jsonb_build_object('ok', true, 'kind', 'replayed', 'award_id', award_id);
  END IF;

  IF v.species_id IS NOT NULL THEN
    INSERT INTO public.character_species_familiarity (
      character_id, species_id, experience, victories, lowest_level, highest_level, last_creature_name, last_creature_id
    ) VALUES (
      v.character_id, v.species_id, species_points, 1, v.creature_level, v.creature_level, v.creature_name, v.creature_id
    )
    ON CONFLICT (character_id, species_id) DO UPDATE SET
      experience = character_species_familiarity.experience + EXCLUDED.experience,
      victories = character_species_familiarity.victories + 1,
      lowest_level = LEAST(character_species_familiarity.lowest_level, EXCLUDED.lowest_level),
      highest_level = GREATEST(character_species_familiarity.highest_level, EXCLUDED.highest_level),
      last_creature_name = EXCLUDED.last_creature_name,
      last_creature_id = EXCLUDED.last_creature_id,
      last_at = now()
    RETURNING experience INTO new_species_experience;
    new_species_rank := public.creature_familiarity_rank(new_species_experience, cfg.species_thresholds);
  END IF;

  IF v.family_id IS NOT NULL THEN
    INSERT INTO public.character_family_familiarity (
      character_id, family_id, experience, victories, lowest_level, highest_level, last_creature_name, last_creature_id
    ) VALUES (
      v.character_id, v.family_id, family_points, 1, v.creature_level, v.creature_level, v.creature_name, v.creature_id
    )
    ON CONFLICT (character_id, family_id) DO UPDATE SET
      experience = character_family_familiarity.experience + EXCLUDED.experience,
      victories = character_family_familiarity.victories + 1,
      lowest_level = LEAST(character_family_familiarity.lowest_level, EXCLUDED.lowest_level),
      highest_level = GREATEST(character_family_familiarity.highest_level, EXCLUDED.highest_level),
      last_creature_name = EXCLUDED.last_creature_name,
      last_creature_id = EXCLUDED.last_creature_id,
      last_at = now()
    RETURNING experience INTO new_family_experience;

    IF v.species_id IS NOT NULL THEN
      INSERT INTO public.character_family_species (character_id, family_id, species_id, victories)
      VALUES (v.character_id, v.family_id, v.species_id, 1)
      ON CONFLICT (character_id, family_id, species_id) DO UPDATE SET
        victories = character_family_species.victories + 1, last_at = now();
    END IF;
    new_family_rank := public.creature_familiarity_family_rank(
      v.character_id, v.family_id, new_family_experience, cfg.family_thresholds);
  END IF;

  UPDATE public.character_familiarity_award SET
    species_new_rank = new_species_rank, family_new_rank = new_family_rank
  WHERE id = award_id;
  RETURN jsonb_build_object(
    'ok', true, 'kind', 'awarded', 'award_id', award_id,
    'species_xp', species_points, 'family_xp', family_points,
    'species_old_rank', old_species_rank, 'species_new_rank', new_species_rank,
    'family_old_rank', old_family_rank, 'family_new_rank', new_family_rank);
END;
$$;
REVOKE ALL ON FUNCTION public.creature_familiarity_apply_reward_internal(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.creature_familiarity_apply_reward_internal(uuid) TO service_role;
