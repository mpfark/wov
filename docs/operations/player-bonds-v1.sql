-- ENG-BONDS-001: approved permanent Player Bond progression.
-- Local reviewed candidate only; no top-level transaction control.
-- Standard Lovable Drizzle owns registration and the outer transaction after separate approval.
-- Exact fractional progress uses numeric(40,18); no per-victory integer rounding.

CREATE TABLE public.character_player_bonds (
  character_a_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  character_b_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  progress numeric(40,18) NOT NULL DEFAULT 0 CHECK (progress >= 0),
  formed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  last_award_at timestamptz,
  PRIMARY KEY (character_a_id, character_b_id),
  CHECK (character_a_id < character_b_id)
);
GRANT SELECT ON public.character_player_bonds TO authenticated;
GRANT ALL ON public.character_player_bonds TO service_role;
REVOKE ALL ON public.character_player_bonds FROM PUBLIC, anon;
ALTER TABLE public.character_player_bonds ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.player_bond_pair_visible(_character_a uuid, _character_b uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
  SELECT EXISTS(
    SELECT 1 FROM public.characters a JOIN public.characters b ON b.id = _character_b
    WHERE a.id = _character_a AND a.deleted_at IS NULL AND b.deleted_at IS NULL
      AND (a.user_id = (select auth.uid()) OR b.user_id = (select auth.uid()))
  );
$$;
REVOKE ALL ON FUNCTION public.player_bond_pair_visible(uuid,uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.player_bond_pair_visible(uuid,uuid) TO authenticated;
CREATE POLICY "Players read their own active Player Bonds"
ON public.character_player_bonds FOR SELECT TO authenticated
USING (public.player_bond_pair_visible(character_a_id, character_b_id));
CREATE INDEX character_player_bonds_b_idx ON public.character_player_bonds (character_b_id, character_a_id);
COMMENT ON TABLE public.character_player_bonds IS 'Permanent normalized character pairs; exact cumulative Bond points; level derives from approved thresholds.';

CREATE TABLE public.player_bond_reward_snapshots (
  reward_claim_id uuid PRIMARY KEY REFERENCES public.node_reward_claim(id) ON DELETE CASCADE,
  encounter_id uuid NOT NULL REFERENCES public.node_encounter(id) ON DELETE CASCADE,
  creature_id uuid NOT NULL REFERENCES public.creatures(id) ON DELETE CASCADE,
  spawn_seq integer NOT NULL,
  character_id uuid NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  account_id uuid NOT NULL,
  party_id uuid NOT NULL REFERENCES public.parties(id) ON DELETE CASCADE,
  character_level integer NOT NULL CHECK (character_level >= 1),
  creature_level integer NOT NULL CHECK (creature_level >= 1),
  base_cha integer NOT NULL CHECK (base_cha >= 0),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
GRANT ALL ON public.player_bond_reward_snapshots TO service_role;
REVOKE ALL ON public.player_bond_reward_snapshots FROM PUBLIC, anon, authenticated;
ALTER TABLE public.player_bond_reward_snapshots ENABLE ROW LEVEL SECURITY;
CREATE INDEX player_bond_reward_snapshots_pair_match_idx
ON public.player_bond_reward_snapshots (creature_id, spawn_seq, encounter_id, party_id, character_id);
COMMENT ON TABLE public.player_bond_reward_snapshots IS 'PRIVATE: immutable pre-XP claim inputs for shared-victory pair awards; never browser-readable.';

CREATE TABLE public.character_player_bond_awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_a_id uuid NOT NULL,
  character_b_id uuid NOT NULL,
  creature_id uuid NOT NULL REFERENCES public.creatures(id) ON DELETE CASCADE,
  spawn_seq integer NOT NULL,
  encounter_id uuid NOT NULL REFERENCES public.node_encounter(id) ON DELETE CASCADE,
  first_reward_claim_id uuid NOT NULL REFERENCES public.node_reward_claim(id) ON DELETE RESTRICT,
  second_reward_claim_id uuid NOT NULL REFERENCES public.node_reward_claim(id) ON DELETE RESTRICT,
  challenge numeric(20,18) NOT NULL CHECK (challenge > 0.10 AND challenge <= 1),
  lower_base_cha integer NOT NULL CHECK (lower_base_cha >= 0),
  cha_multiplier numeric(20,18) NOT NULL CHECK (cha_multiplier >= 1 AND cha_multiplier < 2),
  points numeric(40,18) NOT NULL CHECK (points > 0),
  level_before integer NOT NULL CHECK (level_before BETWEEN 0 AND 10),
  level_after integer NOT NULL CHECK (level_after BETWEEN level_before AND 10),
  announced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT character_player_bond_awards_pair_fk
    FOREIGN KEY (character_a_id, character_b_id)
    REFERENCES public.character_player_bonds(character_a_id, character_b_id) ON DELETE CASCADE,
  UNIQUE (character_a_id, character_b_id, creature_id, spawn_seq),
  CHECK (character_a_id < character_b_id),
  CHECK (first_reward_claim_id <> second_reward_claim_id)
);
GRANT ALL ON public.character_player_bond_awards TO service_role;
REVOKE ALL ON public.character_player_bond_awards FROM PUBLIC, anon, authenticated;
ALTER TABLE public.character_player_bond_awards ENABLE ROW LEVEL SECURITY;
CREATE INDEX character_player_bond_awards_pending_idx
ON public.character_player_bond_awards (encounter_id, created_at, id) WHERE announced_at IS NULL;
COMMENT ON TABLE public.character_player_bond_awards IS 'PRIVATE: exactly-once pair/spawn award identity and immutable progression arithmetic.';

CREATE OR REPLACE FUNCTION public.player_bond_level(_progress numeric)
RETURNS integer LANGUAGE sql IMMUTABLE SET search_path = pg_catalog, public, pg_temp AS $$
  SELECT COALESCE(MAX(t.ordinality), 0)::integer
  FROM unnest(ARRAY[10,30,70,150,300,600,1200,2500,5000,10000]::numeric[])
    WITH ORDINALITY AS t(threshold, ordinality)
  WHERE t.threshold <= _progress;
$$;
REVOKE ALL ON FUNCTION public.player_bond_level(numeric) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.player_bond_xp_penalty(_character_level integer, _creature_level integer)
RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path = pg_catalog, public, pg_temp AS $$
  SELECT GREATEST(0.10::numeric, 1::numeric - GREATEST(_character_level - _creature_level, 0)::numeric * CASE
    WHEN _character_level <= 5 THEN 0.10::numeric
    WHEN _character_level <= 10 THEN 0.15::numeric
    ELSE 0.20::numeric END);
$$;
REVOKE ALL ON FUNCTION public.player_bond_xp_penalty(integer, integer) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.player_bond_apply_reward_snapshot_internal(_reward_claim_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  existing public.player_bond_reward_snapshots%ROWTYPE;
  v record;
  other record;
  a uuid;
  b uuid;
  old_level integer;
  new_level integer;
  challenge numeric;
  lower_cha integer;
  multiplier numeric;
  points numeric;
  pair_progress numeric;
  award_id uuid;
  snapshot_id uuid;
  awarded_count integer := 0;
  level_up_count integer := 0;
BEGIN
  SELECT * INTO existing FROM public.player_bond_reward_snapshots WHERE reward_claim_id = _reward_claim_id;
  IF FOUND THEN
    RETURN jsonb_build_object('ok', true, 'kind', 'replayed', 'reward_claim_id', _reward_claim_id);
  END IF;

  SELECT rc.id AS reward_claim_id, rc.encounter_id, rc.creature_id, rc.spawn_seq,
    rc.character_id, ch.user_id AS account_id, ch.level AS character_level, ch.cha AS base_cha,
    cr.level AS creature_level, np.party_id_at_qualification AS party_id
  INTO v
  FROM public.node_reward_claim rc
  JOIN public.node_encounter ne ON ne.id = rc.encounter_id AND ne.test_arena_id IS NULL
  JOIN public.creatures cr ON cr.id = rc.creature_id AND left(cr.name, 3) <> 'ZZ_'
  JOIN public.characters ch ON ch.id = rc.character_id
  JOIN public.node_participation np ON np.encounter_id = rc.encounter_id
    AND np.creature_id = rc.creature_id AND np.spawn_seq = rc.spawn_seq
    AND np.character_id = rc.character_id AND np.qualification = 'qualified'
    AND np.party_id_at_qualification IS NOT NULL
  WHERE rc.id = _reward_claim_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', true, 'kind', 'excluded', 'reward_claim_id', _reward_claim_id);
  END IF;
  IF v.character_level < 1 OR v.creature_level < 1 OR v.base_cha < 0 THEN
    RAISE EXCEPTION 'player_bond_invalid_snapshot';
  END IF;

  -- Serialize counterpart discovery for one spawn even for direct service callers.
  -- Ordinary tick commits already hold the encounter lock before character locks;
  -- this narrower lock introduces no encounter/character order reversal.
  PERFORM pg_advisory_xact_lock(
    hashtext('player_bond_reward_v1'),
    hashtext(v.creature_id::text || ':' || v.spawn_seq::text)
  );

  INSERT INTO public.player_bond_reward_snapshots (
    reward_claim_id, encounter_id, creature_id, spawn_seq, character_id, account_id,
    party_id, character_level, creature_level, base_cha
  ) VALUES (
    v.reward_claim_id, v.encounter_id, v.creature_id, v.spawn_seq, v.character_id, v.account_id,
    v.party_id, v.character_level, v.creature_level, v.base_cha
  ) ON CONFLICT (reward_claim_id) DO NOTHING RETURNING reward_claim_id INTO snapshot_id;
  IF snapshot_id IS NULL THEN
    RETURN jsonb_build_object('ok', true, 'kind', 'replayed', 'reward_claim_id', _reward_claim_id);
  END IF;

  FOR other IN
    SELECT s.* FROM public.player_bond_reward_snapshots s
    WHERE s.creature_id = v.creature_id AND s.spawn_seq = v.spawn_seq
      AND s.encounter_id = v.encounter_id AND s.party_id = v.party_id
      AND s.character_id <> v.character_id AND s.account_id <> v.account_id
    ORDER BY s.character_id
  LOOP
    a := LEAST(v.character_id, other.character_id);
    b := GREATEST(v.character_id, other.character_id);
    challenge := LEAST(
      public.player_bond_xp_penalty(v.character_level, v.creature_level),
      public.player_bond_xp_penalty(other.character_level, other.creature_level)
    );
    IF challenge <= 0.10 THEN CONTINUE; END IF;
    lower_cha := LEAST(v.base_cha, other.base_cha);
    multiplier := round((1::numeric + lower_cha::numeric / (lower_cha::numeric + 50::numeric))::numeric, 18);
    points := round((challenge * multiplier)::numeric, 18);
    IF points <= 0 THEN CONTINUE; END IF;

    INSERT INTO public.character_player_bonds (character_a_id, character_b_id)
    VALUES (a, b) ON CONFLICT (character_a_id, character_b_id) DO NOTHING;
    SELECT progress INTO pair_progress FROM public.character_player_bonds
    WHERE character_a_id = a AND character_b_id = b FOR UPDATE;
    old_level := public.player_bond_level(pair_progress);

    INSERT INTO public.character_player_bond_awards (
      character_a_id, character_b_id, creature_id, spawn_seq, encounter_id,
      first_reward_claim_id, second_reward_claim_id, challenge, lower_base_cha,
      cha_multiplier, points, level_before, level_after
    ) VALUES (
      a, b, v.creature_id, v.spawn_seq, v.encounter_id,
      other.reward_claim_id, v.reward_claim_id, challenge, lower_cha,
      multiplier, points, old_level, old_level
    ) ON CONFLICT (character_a_id, character_b_id, creature_id, spawn_seq)
      DO NOTHING RETURNING id INTO award_id;
    IF award_id IS NULL THEN CONTINUE; END IF;

    UPDATE public.character_player_bonds
    SET progress = progress + points, last_award_at = clock_timestamp()
    WHERE character_a_id = a AND character_b_id = b
    RETURNING progress INTO pair_progress;
    new_level := public.player_bond_level(pair_progress);
    UPDATE public.character_player_bond_awards SET level_after = new_level WHERE id = award_id;
    awarded_count := awarded_count + 1;
    IF new_level > old_level THEN level_up_count := level_up_count + 1; END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'ok', true, 'kind', 'captured', 'reward_claim_id', _reward_claim_id,
    'awards', awarded_count, 'level_ups', level_up_count
  );
END;
$$;
REVOKE ALL ON FUNCTION public.player_bond_apply_reward_snapshot_internal(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.player_bond_apply_reward_snapshot_internal(uuid) TO service_role;
COMMENT ON FUNCTION public.player_bond_apply_reward_snapshot_internal(uuid) IS 'PRIVATE: capture accepted pre-XP claim inputs and award each eligible pair once; no browser writer.';

CREATE OR REPLACE FUNCTION public.player_bond_after_reward_claim()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  PERFORM public.player_bond_apply_reward_snapshot_internal(NEW.id);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.player_bond_after_reward_claim() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER player_bond_after_reward_claim
AFTER INSERT ON public.node_reward_claim FOR EACH ROW
EXECUTE FUNCTION public.player_bond_after_reward_claim();

CREATE OR REPLACE FUNCTION public.player_bond_publish_level_events()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
  WITH eligible AS (
    SELECT a.*, ca.name AS a_name, cb.name AS b_name
    FROM public.character_player_bond_awards a
    JOIN public.characters ca ON ca.id = a.character_a_id
    JOIN public.characters cb ON cb.id = a.character_b_id
    WHERE a.encounter_id = NEW.encounter_id AND a.announced_at IS NULL AND a.level_after > a.level_before
  ), level_events AS (
    SELECT e.id AS award_id, x.character_id, x.other_character_id, x.other_name, e.level_after
    FROM eligible e
    CROSS JOIN LATERAL (VALUES
      (e.character_a_id, e.character_b_id, e.b_name),
      (e.character_b_id, e.character_a_id, e.a_name)
    ) AS x(character_id, other_character_id, other_name)
  ), additions AS (
    SELECT jsonb_agg(jsonb_build_object(
      'kind', 'player_bond_level_up',
      'id', 'player_bond:' || r.award_id::text || ':' || r.character_id::text,
      'actor', jsonb_build_object('type', 'character', 'id', r.character_id,
        'name', (SELECT name FROM public.characters WHERE id = r.character_id)),
      'target', jsonb_build_object('type', 'character', 'id', r.other_character_id, 'name', r.other_name),
      'meta', jsonb_build_object(
        'bondKey', (SELECT character_a_id::text || ':' || character_b_id::text
          FROM public.character_player_bond_awards WHERE id = r.award_id),
        'level', r.level_after,
        'otherCharacterId', r.other_character_id,
        'otherCharacterName', r.other_name,
        'text', 'Your bond with ' || r.other_name || ' reaches level ' || r.level_after || '.'
      )
    ) ORDER BY r.award_id, r.character_id) AS events
    FROM level_events r
  )
  UPDATE public.node_tick_batch b
  SET events = COALESCE(b.events, '[]'::jsonb) || COALESCE((SELECT events FROM additions), '[]'::jsonb)
  WHERE b.id = NEW.id;

  UPDATE public.character_player_bond_awards a SET announced_at = clock_timestamp()
  WHERE a.encounter_id = NEW.encounter_id AND a.announced_at IS NULL;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.player_bond_publish_level_events() FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER player_bond_publish_level_events
AFTER INSERT ON public.node_tick_batch FOR EACH ROW
EXECUTE FUNCTION public.player_bond_publish_level_events();
COMMENT ON FUNCTION public.player_bond_publish_level_events() IS 'PRIVATE: appends only newly crossed pair levels to the existing committed batch; no timer or extra heartbeat.';
