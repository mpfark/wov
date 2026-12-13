-- ENG-ATTR-003: contain inherited/default privileges on the new private backup only.
-- No data, function, RLS policy, ownership or platform default privilege changes.
REVOKE ALL ON TABLE public.eng_attr_003_cutover_backup FROM PUBLIC, anon, authenticated;
DO $acl$
DECLARE r record;
BEGIN
  FOR r IN SELECT DISTINCT a.grantee
    FROM pg_class c, LATERAL aclexplode(c.relacl) a
    WHERE c.oid='public.eng_attr_003_cutover_backup'::regclass
      AND a.grantee<>c.relowner AND a.grantee<>0
      AND a.grantee<>'service_role'::regrole LOOP
    EXECUTE format('REVOKE ALL ON TABLE public.eng_attr_003_cutover_backup FROM %I',
      (SELECT rolname FROM pg_roles WHERE oid=r.grantee));
  END LOOP;
  IF EXISTS(SELECT 1 FROM pg_class c, LATERAL aclexplode(c.relacl) a
    WHERE c.oid='public.eng_attr_003_cutover_backup'::regclass
      AND a.grantee<>c.relowner AND a.grantee<>'service_role'::regrole)
    OR has_table_privilege('anon','public.eng_attr_003_cutover_backup','SELECT,INSERT,UPDATE,DELETE')
    OR has_table_privilege('authenticated','public.eng_attr_003_cutover_backup','SELECT,INSERT,UPDATE,DELETE')
    OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.eng_attr_003_cutover_backup'::regclass)
    OR EXISTS(SELECT 1 FROM pg_policy WHERE polrelid='public.eng_attr_003_cutover_backup'::regclass) THEN
    RAISE EXCEPTION 'ENG-ATTR-003 private backup access not contained';
  END IF;
END $acl$;
