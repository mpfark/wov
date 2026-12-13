-- Prepared only. Install after verified ENG-ATTR-003 cutover; no top-level transaction.
-- Freeze all retained characters once. Deleted/unsafe characters remain pending
-- until the existing authority permits them; no attributes are rewritten here.
CREATE TABLE public.eng_attr_003_respec_cohort (
  character_id uuid PRIMARY KEY,
  request_id uuid NOT NULL UNIQUE,
  actor_id uuid,
  completed_at timestamptz,
  result jsonb,
  captured_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.eng_attr_003_respec_cohort ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.eng_attr_003_respec_cohort FROM PUBLIC, anon, authenticated, service_role;
INSERT INTO public.eng_attr_003_respec_cohort(character_id,request_id)
SELECT id,md5('ENG-ATTR-003:one-free-respec:'||id::text)::uuid FROM public.characters;
CREATE FUNCTION public.eng_attr_003_award_respec(_actor uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $fn$
DECLARE r record; outcome jsonb; granted integer:=0; pending integer:=0;
BEGIN
  IF auth.uid() IS NOT NULL OR NOT EXISTS(
    SELECT 1 FROM public.user_roles WHERE user_id=_actor AND role::text='overlord'
  ) THEN RAISE EXCEPTION 'unauthorized'; END IF;
  FOR r IN SELECT * FROM public.eng_attr_003_respec_cohort WHERE completed_at IS NULL ORDER BY character_id FOR UPDATE LOOP
    IF r.actor_id IS NOT NULL AND r.actor_id<>_actor THEN RAISE EXCEPTION 'campaign_actor_conflict'; END IF;
    outcome:=public.admin_respec_award(_actor,r.character_id,r.request_id,1,'ENG-ATTR-003: one free attribute respec for existing characters');
    UPDATE public.eng_attr_003_respec_cohort SET actor_id=_actor,result=outcome,
      completed_at=CASE WHEN outcome->>'kind' IN('committed','replayed') THEN now() ELSE NULL END
    WHERE character_id=r.character_id;
    IF outcome->>'kind' IN('committed','replayed') THEN granted:=granted+1; ELSE pending:=pending+1; END IF;
  END LOOP;
  RETURN jsonb_build_object('granted',granted,'pending',pending);
END $fn$;
ALTER FUNCTION public.eng_attr_003_award_respec(uuid) OWNER TO postgres;
ALTER TABLE public.eng_attr_003_respec_cohort OWNER TO postgres;
REVOKE ALL ON FUNCTION public.eng_attr_003_award_respec(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.eng_attr_003_award_respec(uuid) TO service_role;
COMMENT ON TABLE public.eng_attr_003_respec_cohort IS 'Frozen ENG-ATTR-003 retained-character cohort; one stable request through installed provenance-safe admin token authority, with unsafe lifecycle deferred.';

DO $acl$
DECLARE r record;
BEGIN
  FOR r IN SELECT DISTINCT a.grantee FROM pg_class c, LATERAL aclexplode(c.relacl) a
    WHERE c.oid='public.eng_attr_003_respec_cohort'::regclass AND a.grantee<>c.relowner AND a.grantee<>0 LOOP
    EXECUTE format('REVOKE ALL ON public.eng_attr_003_respec_cohort FROM %I',(SELECT rolname FROM pg_roles WHERE oid=r.grantee));
  END LOOP;
  FOR r IN SELECT DISTINCT a.grantee FROM pg_proc p, LATERAL aclexplode(p.proacl) a
    WHERE p.oid='public.eng_attr_003_award_respec(uuid)'::regprocedure AND a.grantee<>p.proowner
      AND a.grantee<>0 AND a.grantee<>'service_role'::regrole LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.eng_attr_003_award_respec(uuid) FROM %I',(SELECT rolname FROM pg_roles WHERE oid=r.grantee));
  END LOOP;
  IF has_function_privilege('anon','public.eng_attr_003_award_respec(uuid)','EXECUTE')
    OR has_function_privilege('authenticated','public.eng_attr_003_award_respec(uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'ENG-ATTR-003 inherited browser campaign access';
  END IF;
END $acl$;
