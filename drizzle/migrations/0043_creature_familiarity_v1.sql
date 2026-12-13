-- ENG-FAMILIARITY-001: durable, exactly-once post-victory knowledge progression.
-- Runner-compatible: no top-level transaction control.

CREATE TABLE public.creature_familiarity_config (
  key text PRIMARY KEY,
  version integer NOT NULL CHECK (version > 0),
  species_thresholds integer[] NOT NULL CHECK (array_length(species_thresholds, 1) = 5),
  family_thresholds integer[] NOT NULL CHECK (array_length(family_thresholds, 1) = 5),
  rarity_species_xp jsonb NOT NULL,
  level_multipliers jsonb NOT NULL,
  family_share numeric NOT NULL CHECK (family_share > 0 AND family_share <= 1),
  breadth_species integer[] NOT NULL CHECK (array_length(breadth_species, 1) = 5),
  breadth_species_rank integer[] NOT NULL CHECK (array_length(breadth_species_rank, 1) = 5),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.creature_familiarity_config TO authenticated;
GRANT ALL ON public.creature_familiarity_config TO service_role;
REVOKE ALL ON public.creature_familiarity_config FROM PUBLIC, anon;
ALTER TABLE public.creature_familiarity_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated players read familiarity configuration"
ON public.creature_familiarity_config FOR SELECT TO authenticated USING (true);

INSERT INTO public.creature_familiarity_config (
  key, version, species_thresholds, family_thresholds, rarity_species_xp,
  level_multipliers, family_share, breadth_species, breadth_species_rank
) VALUES (
  'default', 1, ARRAY[10,40,120,300,600], ARRAY[10,40,120,300,600],
  '{"regular":4,"rare":8,"boss":16}'::jsonb,
  '{"standard":1.0,"lower_4_7":0.5,"lower_8_10":0.25,"lower_11_plus":0.1}'::jsonb,
  0.5, ARRAY[1,2,3,4,5], ARRAY[1,1,2,3,4]
);

CREATE TABLE public.character_species_familiarity (
  character_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  species_id uuid NOT NULL REFERENCES public.creature_species(id) ON DELETE CASCADE,
  experience integer NOT NULL DEFAULT 0 CHECK (experience >= 0),
  victories integer NOT NULL DEFAULT 0 CHECK (victories >= 0),
  lowest_level integer CHECK (lowest_level IS NULL OR lowest_level >= 1),
  highest_level integer CHECK (highest_level IS NULL OR highest_level >= 1),
  last_creature_name text,
  first_at timestamptz NOT NULL DEFAULT now(),
  last_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, species_id)
);
GRANT SELECT ON public.character_species_familiarity TO authenticated;
GRANT ALL ON public.character_species_familiarity TO service_role;
REVOKE ALL ON public.character_species_familiarity FROM PUBLIC, anon;
ALTER TABLE public.character_species_familiarity ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players read their own Species familiarity"
ON public.character_species_familiarity FOR SELECT TO authenticated
USING (character_id IN (SELECT id FROM public.characters WHERE user_id = (select auth.uid())));

CREATE TABLE public.character_family_familiarity (
  character_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  family_id uuid NOT NULL REFERENCES public.creature_families(id) ON DELETE CASCADE,
  experience integer NOT NULL DEFAULT 0 CHECK (experience >= 0),
  victories integer NOT NULL DEFAULT 0 CHECK (victories >= 0),
  lowest_level integer CHECK (lowest_level IS NULL OR lowest_level >= 1),
  highest_level integer CHECK (highest_level IS NULL OR highest_level >= 1),
  last_creature_name text,
  first_at timestamptz NOT NULL DEFAULT now(),
  last_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, family_id)
);
GRANT SELECT ON public.character_family_familiarity TO authenticated;
GRANT ALL ON public.character_family_familiarity TO service_role;
REVOKE ALL ON public.character_family_familiarity FROM PUBLIC, anon;
ALTER TABLE public.character_family_familiarity ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players read their own Family familiarity"
ON public.character_family_familiarity FOR SELECT TO authenticated
USING (character_id IN (SELECT id FROM public.characters WHERE user_id = (select auth.uid())));

-- Internal breadth evidence: a Species rank remains global, but only a victory
-- in this concrete Family makes that Species count toward the Family's breadth.
CREATE TABLE public.character_family_species (
  character_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  family_id uuid NOT NULL REFERENCES public.creature_families(id) ON DELETE CASCADE,
  species_id uuid NOT NULL REFERENCES public.creature_species(id) ON DELETE CASCADE,
  victories integer NOT NULL DEFAULT 0 CHECK (victories > 0),
  first_at timestamptz NOT NULL DEFAULT now(),
  last_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (character_id, family_id, species_id)
);
GRANT SELECT ON public.character_family_species TO authenticated;
GRANT ALL ON public.character_family_species TO service_role;
REVOKE ALL ON public.character_family_species FROM PUBLIC, anon;
ALTER TABLE public.character_family_species ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players read their own Family Species evidence"
ON public.character_family_species FOR SELECT TO authenticated
USING (character_id IN (SELECT id FROM public.characters WHERE user_id = (select auth.uid())));

-- Private replay/announcement ledger. Players read the resulting progress and
-- committed rank events, never this internal award table.
CREATE TABLE public.character_familiarity_award (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reward_claim_id uuid NOT NULL UNIQUE REFERENCES public.node_reward_claim(id) ON DELETE CASCADE,
  encounter_id uuid NOT NULL,
  character_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  creature_id uuid NOT NULL,
  spawn_seq integer NOT NULL,
  family_id uuid,
  species_id uuid,
  species_xp integer NOT NULL CHECK (species_xp >= 0),
  family_xp integer NOT NULL CHECK (family_xp >= 0),
  species_old_rank integer NOT NULL CHECK (species_old_rank BETWEEN 0 AND 5),
  species_new_rank integer NOT NULL CHECK (species_new_rank BETWEEN 0 AND 5),
  family_old_rank integer NOT NULL CHECK (family_old_rank BETWEEN 0 AND 5),
  family_new_rank integer NOT NULL CHECK (family_new_rank BETWEEN 0 AND 5),
  config_version integer NOT NULL,
  announced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.character_familiarity_award TO service_role;
REVOKE ALL ON public.character_familiarity_award FROM PUBLIC, anon, authenticated;
ALTER TABLE public.character_familiarity_award ENABLE ROW LEVEL SECURITY;
CREATE INDEX character_familiarity_award_pending_idx
ON public.character_familiarity_award (encounter_id, created_at, id)
WHERE announced_at IS NULL;

CREATE OR REPLACE FUNCTION public.creature_familiarity_rank(_experience integer, _thresholds integer[])
RETURNS integer LANGUAGE sql IMMUTABLE SET search_path = pg_catalog, public, pg_temp AS $$
  SELECT COALESCE(MAX(t.ordinality), 0)::integer
  FROM unnest(_thresholds) WITH ORDINALITY AS t(threshold, ordinality)
  WHERE t.threshold <= _experience;
$$;
REVOKE ALL ON FUNCTION public.creature_familiarity_rank(integer, integer[]) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.creature_familiarity_family_rank(
  _character_id uuid, _family_id uuid, _experience integer, _thresholds integer[]
) RETURNS integer LANGUAGE plpgsql STABLE SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  cfg public.creature_familiarity_config%ROWTYPE;
  candidate integer;
  authored_count integer;
  required_count integer;
  required_rank integer;
  supporting_count integer;
BEGIN
  SELECT * INTO cfg FROM public.creature_familiarity_config WHERE key = 'default';
  IF NOT FOUND THEN RAISE EXCEPTION 'familiarity_config_missing'; END IF;
  SELECT count(DISTINCT c.species_id)::integer INTO authored_count
  FROM public.creatures c WHERE c.family_id = _family_id AND c.species_id IS NOT NULL;

  FOR candidate IN REVERSE 5..1 LOOP
    IF _experience < _thresholds[candidate] THEN CONTINUE; END IF;
    required_count := LEAST(cfg.breadth_species[candidate], authored_count);
    required_rank := cfg.breadth_species_rank[candidate];
    SELECT count(*)::integer INTO supporting_count
    FROM public.character_family_species cfs
    JOIN public.character_species_familiarity csf
      ON csf.character_id = cfs.character_id AND csf.species_id = cfs.species_id
    WHERE cfs.character_id = _character_id AND cfs.family_id = _family_id
      AND cfs.victories > 0
      AND public.creature_familiarity_rank(csf.experience, cfg.species_thresholds) >= required_rank;
    IF supporting_count >= required_count THEN RETURN candidate; END IF;
  END LOOP;
  RETURN 0;
END;
$$;
REVOKE ALL ON FUNCTION public.creature_familiarity_family_rank(uuid, uuid, integer, integer[]) FROM PUBLIC, anon, authenticated, service_role;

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
      character_id, species_id, experience, victories, lowest_level, highest_level, last_creature_name
    ) VALUES (
      v.character_id, v.species_id, species_points, 1, v.creature_level, v.creature_level, v.creature_name
    )
    ON CONFLICT (character_id, species_id) DO UPDATE SET
      experience = character_species_familiarity.experience + EXCLUDED.experience,
      victories = character_species_familiarity.victories + 1,
      lowest_level = LEAST(character_species_familiarity.lowest_level, EXCLUDED.lowest_level),
      highest_level = GREATEST(character_species_familiarity.highest_level, EXCLUDED.highest_level),
      last_creature_name = EXCLUDED.last_creature_name,
      last_at = now()
    RETURNING experience INTO new_species_experience;
    new_species_rank := public.creature_familiarity_rank(new_species_experience, cfg.species_thresholds);
  END IF;

  IF v.family_id IS NOT NULL THEN
    INSERT INTO public.character_family_familiarity (
      character_id, family_id, experience, victories, lowest_level, highest_level, last_creature_name
    ) VALUES (
      v.character_id, v.family_id, family_points, 1, v.creature_level, v.creature_level, v.creature_name
    )
    ON CONFLICT (character_id, family_id) DO UPDATE SET
      experience = character_family_familiarity.experience + EXCLUDED.experience,
      victories = character_family_familiarity.victories + 1,
      lowest_level = LEAST(character_family_familiarity.lowest_level, EXCLUDED.lowest_level),
      highest_level = GREATEST(character_family_familiarity.highest_level, EXCLUDED.highest_level),
      last_creature_name = EXCLUDED.last_creature_name,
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

CREATE OR REPLACE FUNCTION public.creature_familiarity_after_reward_claim()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  PERFORM public.creature_familiarity_apply_reward_internal(NEW.id);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.creature_familiarity_after_reward_claim() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER creature_familiarity_after_reward_claim
AFTER INSERT ON public.node_reward_claim FOR EACH ROW
EXECUTE FUNCTION public.creature_familiarity_after_reward_claim();

CREATE OR REPLACE FUNCTION public.creature_familiarity_publish_rank_events()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  rank_labels text[] := ARRAY['Unknown','Recognized','Familiar','Experienced','Expert','Mastered'];
BEGIN
  WITH eligible AS (
    SELECT a.*, ch.name AS character_name, cs.name AS species_name, cf.name AS family_name
    FROM public.character_familiarity_award a
    JOIN public.characters ch ON ch.id = a.character_id
    LEFT JOIN public.creature_species cs ON cs.id = a.species_id
    LEFT JOIN public.creature_families cf ON cf.id = a.family_id
    WHERE a.encounter_id = NEW.encounter_id AND a.announced_at IS NULL
  ), rank_events AS (
    SELECT e.id AS award_id, x.scope, x.old_rank, x.new_rank, e.*
    FROM eligible e
    CROSS JOIN LATERAL (VALUES
      ('species', e.species_old_rank, e.species_new_rank),
      ('family', e.family_old_rank, e.family_new_rank)
    ) AS x(scope, old_rank, new_rank)
    WHERE x.new_rank > x.old_rank
  ), additions AS (
    SELECT jsonb_agg(jsonb_build_object(
      'kind', 'familiarity_rank_up',
      'id', 'familiarity:' || r.award_id::text || ':' || r.scope,
      'actor', jsonb_build_object('type', 'character', 'id', r.character_id, 'name', r.character_name),
      'target', jsonb_build_object('type', 'creature', 'id', r.creature_id),
      'meta', jsonb_build_object(
        'familiarityScope', r.scope,
        'rank', r.new_rank,
        'rankLabel', rank_labels[r.new_rank + 1],
        'speciesId', r.species_id,
        'speciesName', r.species_name,
        'familyId', r.family_id,
        'familyName', r.family_name,
        'creatureName', (SELECT name FROM public.creatures WHERE id = r.creature_id)
      )
    ) ORDER BY r.created_at, r.award_id, r.scope) AS events
    FROM rank_events r
  )
  UPDATE public.node_tick_batch b
  SET events = COALESCE(b.events, '[]'::jsonb) || COALESCE((SELECT events FROM additions), '[]'::jsonb)
  WHERE b.id = NEW.id;

  UPDATE public.character_familiarity_award a SET announced_at = now()
  WHERE a.encounter_id = NEW.encounter_id AND a.announced_at IS NULL;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.creature_familiarity_publish_rank_events() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER creature_familiarity_publish_rank_events
AFTER INSERT ON public.node_tick_batch FOR EACH ROW
EXECUTE FUNCTION public.creature_familiarity_publish_rank_events();

COMMENT ON TABLE public.character_familiarity_award IS 'PRIVATE: exactly-once Familiarity reward and committed-batch announcement ledger; service_role only.';
COMMENT ON FUNCTION public.creature_familiarity_apply_reward_internal(uuid) IS 'PRIVATE: called by the authoritative node_reward_claim trigger; never a browser award path.';
COMMENT ON FUNCTION public.creature_familiarity_publish_rank_events() IS 'PRIVATE: appends only newly crossed ranks to the same committed encounter batch; no timer or extra tick.';
