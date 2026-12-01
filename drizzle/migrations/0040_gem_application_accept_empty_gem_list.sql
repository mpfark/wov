UPDATE public.character_inventory SET applied_gems='{}'::jsonb WHERE applied_gems='[]'::jsonb;
DO $do$
DECLARE d text; old text := 'gems:=COALESCE(inv.applied_gems,''{}''::jsonb);';
BEGIN
  SELECT pg_get_functiondef('public.gem_application_internal(uuid,uuid,uuid,text,uuid)'::regprocedure) INTO d;
  IF position(old IN d)=0 THEN RAISE EXCEPTION 'gem_application_internal: expected text not found'; END IF;
  d := replace(d, old, 'gems:=CASE WHEN inv.applied_gems IS NULL OR inv.applied_gems=''[]''::jsonb THEN ''{}''::jsonb ELSE inv.applied_gems END;');
  EXECUTE d;
END $do$;