CREATE TABLE IF NOT EXISTS public.eng_attr_002_ability_backup (
  source_table text NOT NULL,
  row_key text NOT NULL,
  amount_calc jsonb, duration_calc jsonb, mechanic_calcs jsonb, effect_config jsonb, stacks jsonb,
  backed_up_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_table, row_key)
);
GRANT ALL ON public.eng_attr_002_ability_backup TO service_role;
ALTER TABLE public.eng_attr_002_ability_backup ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.eng_attr_002_ability_backup IS 'ENG-ATTR-002 backup of pre-rebalance ability formulas; service role only.';

INSERT INTO public.eng_attr_002_ability_backup (source_table,row_key,amount_calc,duration_calc,mechanic_calcs,effect_config)
  SELECT 'abilities', id::text, amount_calc, duration_calc, mechanic_calcs, effect_config FROM public.abilities ON CONFLICT DO NOTHING;
INSERT INTO public.eng_attr_002_ability_backup (source_table,row_key,amount_calc,duration_calc,mechanic_calcs,effect_config)
  SELECT 'base_abilities', id::text, amount_calc, duration_calc, mechanic_calcs, effect_config FROM public.base_abilities ON CONFLICT DO NOTHING;
INSERT INTO public.eng_attr_002_ability_backup (source_table,row_key,stacks)
  SELECT 'applied_statuses', key, stacks FROM public.applied_statuses ON CONFLICT DO NOTHING;

CREATE FUNCTION pg_temp.raw_calc(c jsonb) RETURNS jsonb LANGUAGE plpgsql AS $f$
DECLARE t jsonb; terms jsonb := '[]'::jsonb; tr jsonb; m numeric; cap_add numeric; stat_count int; out jsonb;
BEGIN
  IF c IS NULL OR jsonb_typeof(c) <> 'object' OR jsonb_typeof(c->'terms') IS DISTINCT FROM 'array' OR c->>'attrScale' = 'raw' THEN RETURN c; END IF;
  SELECT count(*) INTO stat_count FROM jsonb_array_elements(c->'terms') e WHERE e->>'source' = 'stat';
  FOR t IN SELECT * FROM jsonb_array_elements(c->'terms') LOOP
    IF t->>'label' IN ('raw modifier','attribute bonus') THEN t := jsonb_set(t, '{label}', '"attribute"'); END IF;
    IF t->>'source' = 'stat_threshold' THEN
      t := jsonb_set(t, '{steps}', COALESCE((SELECT jsonb_agg(jsonb_set(s, '{at}', to_jsonb(10 + 2 * (s->>'at')::numeric))) FROM jsonb_array_elements(t->'steps') s), '[]'::jsonb));
    ELSIF t->>'source' = 'stat' THEN
      m := COALESCE((t->>'mult')::numeric, 1); tr := t->'transform';
      IF tr IS NULL OR tr->>'kind' = 'soft' THEN m := m * 0.25;
      ELSIF tr->>'kind' = 'diminishing' THEN cap_add := m * (tr->>'cap')::numeric; m := m * 2 / 18;
      ELSE cap_add := m * (tr->>'cap')::numeric; m := m * 2 * (tr->>'perPoint')::numeric / 18; END IF;
      t := jsonb_set(t - 'transform', '{mult}', to_jsonb(round(m, 6)));
    END IF;
    terms := terms || jsonb_build_array(t);
  END LOOP;
  out := jsonb_set(c, '{terms}', terms) || '{"attrScale":"raw"}'::jsonb;
  IF cap_add IS NOT NULL AND stat_count = 1 AND (c->'cap' IS NULL OR c->'cap' = 'null'::jsonb) THEN
    out := jsonb_set(out, '{cap}', to_jsonb(round(COALESCE((c->>'base')::numeric, 0) + cap_add, 6)));
  END IF;
  IF c ? 'multiplierCalc' THEN out := jsonb_set(out, '{multiplierCalc}', pg_temp.raw_calc(c->'multiplierCalc')); END IF;
  RETURN out;
END $f$;

CREATE FUNCTION pg_temp.raw_walk(v jsonb) RETURNS jsonb LANGUAGE plpgsql AS $f$
DECLARE k text; x jsonb; out jsonb := '{}'::jsonb;
BEGIN
  IF v IS NULL OR jsonb_typeof(v) <> 'object' THEN RETURN v; END IF;
  IF jsonb_typeof(v->'terms') = 'array' AND jsonb_typeof(v->'base') = 'number' THEN RETURN pg_temp.raw_calc(v); END IF;
  FOR k, x IN SELECT * FROM jsonb_each(v) LOOP out := out || jsonb_build_object(k, pg_temp.raw_walk(x)); END LOOP;
  IF (out ? 'dot_stat' OR out ? 'pulse_damage_stat') AND out->>'attr_scale' IS DISTINCT FROM 'raw' THEN
    IF jsonb_typeof(out->'dot_stat_mult') = 'number' THEN out := jsonb_set(out, '{dot_stat_mult}', to_jsonb(round((out->>'dot_stat_mult')::numeric * 0.25, 6))); END IF;
    IF jsonb_typeof(out->'dot_duration_per_point_ms') = 'number' THEN out := jsonb_set(out, '{dot_duration_per_point_ms}', to_jsonb(round((out->>'dot_duration_per_point_ms')::numeric * 0.25, 6))); END IF;
    out := out || '{"attr_scale":"raw"}'::jsonb;
  END IF;
  RETURN out;
END $f$;

UPDATE public.base_abilities SET amount_calc = pg_temp.raw_walk(amount_calc), duration_calc = pg_temp.raw_walk(duration_calc),
  mechanic_calcs = pg_temp.raw_walk(mechanic_calcs), effect_config = pg_temp.raw_walk(effect_config)
WHERE amount_calc IS DISTINCT FROM pg_temp.raw_walk(amount_calc) OR duration_calc IS DISTINCT FROM pg_temp.raw_walk(duration_calc)
   OR mechanic_calcs IS DISTINCT FROM pg_temp.raw_walk(mechanic_calcs) OR effect_config IS DISTINCT FROM pg_temp.raw_walk(effect_config);
UPDATE public.abilities SET amount_calc = pg_temp.raw_walk(amount_calc), duration_calc = pg_temp.raw_walk(duration_calc),
  mechanic_calcs = pg_temp.raw_walk(mechanic_calcs), effect_config = pg_temp.raw_walk(effect_config)
WHERE amount_calc IS DISTINCT FROM pg_temp.raw_walk(amount_calc) OR duration_calc IS DISTINCT FROM pg_temp.raw_walk(duration_calc)
   OR mechanic_calcs IS DISTINCT FROM pg_temp.raw_walk(mechanic_calcs) OR effect_config IS DISTINCT FROM pg_temp.raw_walk(effect_config);
UPDATE public.applied_statuses SET stacks = pg_temp.raw_walk(stacks) WHERE stacks IS DISTINCT FROM pg_temp.raw_walk(stacks);

DO $patch$
DECLARE r record; o oid; d text; n text; missing text[] := '{}';
BEGIN
  CREATE TEMP TABLE eng_attr_002_patch(fn text, a text, b text, hits int DEFAULT 0) ON COMMIT DROP;
  INSERT INTO eng_attr_002_patch(fn, a, b) VALUES
('sync_character_resources','con_mod := floor(((c.con+bonus_con)-10)/2.0)::int;','con_mod := c.con+bonus_con;'),
('sync_character_resources','int_mod := greatest(floor(((c.int+bonus_int)-10)/2.0)::int,0);','int_mod := greatest(c.int+bonus_int,0);'),
('sync_character_resources','wis_mod := greatest(floor(((c.wis+bonus_wis)-10)/2.0)::int,0);','wis_mod := greatest(c.wis+bonus_wis,0);'),
('sync_character_resources','dex_mod := greatest(floor(((c.dex+bonus_dex)-10)/2.0)::int,0);','dex_mod := greatest(c.dex+bonus_dex,0);'),
('sync_character_resources','base_hp+con_mod*2+','base_hp+con_mod+'),
('sync_character_resources','(int_mod+wis_mod)*3','(int_mod+wis_mod)'),
('sync_character_resources','100+dex_mod*10+','100+dex_mod*5+'),
('character_create_c2_internal','dex_mod:=floor(((stats->>''dex'')::numeric-10)/2)::integer;','dex_mod:=(stats->>''dex'')::integer;'),
('character_create_c2_internal','con_mod:=floor(((stats->>''con'')::numeric-10)/2)::integer;','con_mod:=(stats->>''con'')::integer;'),
('character_create_c2_internal','int_mod:=greatest(floor(((stats->>''int'')::numeric-10)/2),0)::integer;','int_mod:=greatest((stats->>''int'')::integer,0);'),
('character_create_c2_internal','wis_mod:=greatest(floor(((stats->>''wis'')::numeric-10)/2),0)::integer;','wis_mod:=greatest((stats->>''wis'')::integer,0);'),
('character_create_c2_internal','18+2*con_mod','18+con_mod'),
('character_create_c2_internal','30+3*(int_mod+wis_mod)','30+(int_mod+wis_mod)'),
('character_create_c2_internal','100+10*greatest(dex_mod,0)','100+5*greatest(dex_mod,0)'),
('character_create_c2_internal','base_ac:=10+dex_mod;','base_ac:=10+floor(dex_mod/2.0)::integer;'),
('apply_crafting_xp','_con_mod := floor((_eff_con - 10) / 2.0)::int;','_con_mod := _eff_con;'),
('apply_crafting_xp','_wis_mod := GREATEST(floor((_eff_wis - 10) / 2.0)::int, 0);','_wis_mod := GREATEST(_eff_wis, 0);'),
('apply_crafting_xp','_dex_mod := GREATEST(floor((_eff_dex - 10) / 2.0)::int, 0);','_dex_mod := GREATEST(_eff_dex, 0);'),
('apply_crafting_xp','_wis_mod * 6','_wis_mod * 2'),
('apply_crafting_xp','100 + _dex_mod * 10 +','100 + _dex_mod * 5 +'),
('combat2_depart_without_canary_gate','GREATEST(12 + FLOOR((COALESCE(v_character.str,10)-10)/2.0)::int,10)','GREATEST(COALESCE(v_character.str,10) + 2,10)'),
('combat2_party_depart_without_canary_gate','GREATEST(12+FLOOR((COALESCE(mover.str,10)-10)/2.0)::int,10)','GREATEST(COALESCE(mover.str,10)+2,10)'),
('move_follower','GREATEST(12 + FLOOR((COALESCE(_str, 10) - 10) / 2.0)::int, 10)','GREATEST(COALESCE(_str, 10) + 2, 10)'),
('sell_item','_cha_mod := GREATEST(0, floor((_cha_total - 10) / 2.0)::integer);','_cha_mod := GREATEST(0, _cha_total);'),
('sell_item','LEAST(0.80, 0.50 + sqrt(_cha_mod) * 0.03)','LEAST(0.80, 0.40 + _cha_mod * 0.01)'),
('buy_vendor_item','_cha_mod := GREATEST(0, floor((_char.cha - 10) / 2.0)::integer);','_cha_mod := GREATEST(0, _char.cha);'),
('buy_vendor_item','LEAST(0.10, sqrt(_cha_mod) * 0.02)','LEAST(0.10, _cha_mod * 0.002)'),
('buy_vendor_item','-- getStatModifier = floor((cha - 10) / 2)','-- ENG-ATTR-002: raw CHA, 0.2% per point, max 10%'),
('settle_out_of_combat_resources_without_character_stances','con_mod := floor((effective_con - 10) / 2.0)::integer;','con_mod := effective_con;'),
('settle_out_of_combat_resources_without_character_stances','int_mod := greatest(floor(((c.int + bonus_int) - 10) / 2.0)::integer, 0);','int_mod := greatest(c.int + bonus_int, 0);'),
('settle_out_of_combat_resources_without_character_stances','wis_mod := greatest(floor((effective_wis - 10) / 2.0)::integer, 0);','wis_mod := greatest(effective_wis, 0);'),
('settle_out_of_combat_resources_without_character_stances','dex_mod := greatest(floor((effective_dex - 10) / 2.0)::integer, 0);','dex_mod := greatest(effective_dex, 0);'),
('settle_out_of_combat_resources_without_character_stances','base_hp + con_mod * 2 +','base_hp + con_mod +'),
('settle_out_of_combat_resources_without_character_stances','(int_mod + wis_mod) * 3','(int_mod + wis_mod)'),
('settle_out_of_combat_resources_without_character_stances','100 + dex_mod * 10 +','100 + dex_mod * 5 +'),
('settle_out_of_combat_resources_without_character_stances','round((5 + dex_mod) * 0.67)','round((5 + 0.25 * dex_mod) * 0.67)'),
('combat2_change_stance','wis_mod:=floor(((c.wis+bonus_wis)-10)/2.0)::integer;','wis_mod:=floor(0.25*(c.wis+bonus_wis))::integer;'),
('combat2_regenerate_force_shields','int_mod:=greatest(0,floor(((row.int+bonus_int)-10)/2.0)::integer);','int_mod:=greatest(0,floor(0.25*(row.int+bonus_int))::integer);'),
('combat2_regenerate_force_shields','wis_mod:=greatest(0,floor(((row.wis+bonus_wis)-10)/2.0)::integer);','wis_mod:=greatest(0,floor(0.25*(row.wis+bonus_wis))::integer);'),
('character_sync_derived_internal','2*floor((c.con::numeric+bc-10)/2)','(c.con::numeric+bc)'),
('character_sync_derived_internal','3*(greatest(floor((c.int::numeric+bi-10)/2),0)','(greatest(c.int::numeric+bi,0)'),
('character_sync_derived_internal','+greatest(floor((c.wis::numeric+bw-10)/2),0))','+greatest(c.wis::numeric+bw,0))'),
('character_sync_derived_internal','10*greatest(floor((c.dex::numeric+bd-10)/2),0)','5*greatest(c.dex::numeric+bd,0)');
  FOR n IN SELECT DISTINCT fn FROM eng_attr_002_patch LOOP
    FOR o IN SELECT p.oid FROM pg_proc p WHERE p.proname = n AND p.pronamespace = 'public'::regnamespace LOOP
      d := pg_get_functiondef(o);
      FOR r IN SELECT a, b FROM eng_attr_002_patch WHERE fn = n LOOP
        IF position(r.a IN d) > 0 THEN
          d := replace(d, r.a, r.b);
          UPDATE eng_attr_002_patch SET hits = hits + 1 WHERE fn = n AND a = r.a;
        END IF;
      END LOOP;
      EXECUTE d;
    END LOOP;
  END LOOP;
  SELECT array_agg(fn || ': ' || left(a, 50)) INTO missing FROM eng_attr_002_patch WHERE hits = 0;
  IF missing IS NOT NULL THEN RAISE EXCEPTION 'ENG-ATTR-002 patch did not match: %', missing; END IF;
END $patch$;

SELECT public.character_sync_derived_internal(id, false, hp > 0)
FROM public.characters WHERE level BETWEEN 1 AND 42 AND hp >= 0 AND cp >= 0 AND mp >= 0;