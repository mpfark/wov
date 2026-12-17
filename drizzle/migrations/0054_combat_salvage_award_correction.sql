-- Future accepted claims only. No backfill, new jobs, privilege changes or historical replay.
DO $repair$
DECLARE
  target regprocedure := 'public.node_tick_commit_without_bounded_failure(uuid,uuid,integer,integer,bigint,uuid[],jsonb)'::regprocedure;
  definition text;
  before_owner oid;
  before_acl aclitem[];
  before_config text[];
  before_definer boolean;
  old_fragment text := $old$    IF FOUND THEN
      PERFORM public.combat2_apply_claim_progression_internal(v_progression_claim,_encounter_id);$old$;
  new_fragment text := $new$    IF FOUND THEN
      -- The accepted claim gates every currency award; replay cannot add salvage twice.
      IF COALESCE((rec->>'salvage_awarded')::integer, 0) > 0 THEN
        PERFORM public.add_material((rec->>'character_id')::uuid, 'salvage', (rec->>'salvage_awarded')::integer);
      END IF;
      PERFORM public.combat2_apply_claim_progression_internal(v_progression_claim,_encounter_id);$new$;
BEGIN
  SELECT proowner, proacl, proconfig, prosecdef INTO before_owner, before_acl, before_config, before_definer
    FROM pg_proc WHERE oid=target;
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=target) <> 'd8f51f22e47930b0edbd01eb03713554'
    OR before_owner <> 'postgres'::regrole OR NOT before_definer
    OR before_config IS DISTINCT FROM ARRAY['search_path=public']::text[]
    OR before_acl::text IS DISTINCT FROM '{postgres=X/postgres}'
    OR (SELECT md5(prosrc) FROM pg_proc WHERE oid='public.add_material(uuid,text,integer)'::regprocedure) <> '48d7ef378210fbea03d16ba0e753229e'
  THEN RAISE EXCEPTION 'combat_salvage_source_or_security_drift'; END IF;
  definition := pg_get_functiondef(target);
  IF (length(definition)-length(replace(definition,old_fragment,'')))/length(old_fragment) <> 1
  THEN RAISE EXCEPTION 'combat_salvage_reward_branch_drift'; END IF;
  EXECUTE replace(definition,old_fragment,new_fragment);
  -- CREATE OR REPLACE preserves the exact private postgres-only EXECUTE contract.
  -- PUBLIC, anon, authenticated and service_role gain no helper access.
  IF EXISTS (SELECT 1 FROM pg_proc WHERE oid=target AND
    (proowner IS DISTINCT FROM before_owner OR proacl IS DISTINCT FROM before_acl
     OR proconfig IS DISTINCT FROM before_config OR prosecdef IS DISTINCT FROM before_definer))
  THEN RAISE EXCEPTION 'combat_salvage_security_changed'; END IF;
END
$repair$;
