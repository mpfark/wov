-- Creature HP clock correction: three existing callers only.
-- Standard Lovable Drizzle lane owns the outer transaction; no data rewrite.
-- Preserve finite/backward cutoff validation, coverage/lock order, eligibility,
-- four-second rate/fractions, combat/reward rules, ownership and complete ACLs.
-- Explicit privilege intent: account/maintain remain private (no PUBLIC, anon,
-- authenticated or service_role access); Admin retains authenticated execution
-- and its installed authorization. Existing platform grants are preserved, not
-- extended or newly accepted. No default privileges, roles, jobs or gates change.
DO $hp_clock$
DECLARE r record; f regprocedure; s text; metadata jsonb; after_metadata jsonb;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.world_state WHERE state='asleep')
 OR EXISTS(SELECT 1 FROM public.world_state WHERE state IS DISTINCT FROM 'asleep')
 OR (SELECT value FROM public.combat_config WHERE key='combat_mode') IS DISTINCT FROM 'maintenance'
 OR EXISTS(SELECT 1 FROM public.node_encounter WHERE claim_token IS NOT NULL AND claim_expires_at>clock_timestamp())
 THEN RAISE EXCEPTION 'HP clock correction requires asleep maintenance without live claims'; END IF;
 IF md5((SELECT prosrc FROM pg_proc WHERE oid='public.creature_regen_settle(uuid,timestamptz)'::regprocedure))
 IS DISTINCT FROM '06d257c8a67354a4e2bb3b961dbcc978'
 OR md5((SELECT prosrc FROM pg_proc WHERE oid='public.creature_admin_cover(uuid,uuid)'::regprocedure))
 IS DISTINCT FROM '24fda70c8450f8488b8493205e8cfbbe'
 THEN RAISE EXCEPTION 'HP clock dependency drift'; END IF;
 SELECT jsonb_agg(jsonb_build_object('oid',oid,'owner',proowner,'acl',proacl::text,
   'definer',prosecdef,'config',proconfig,'volatility',provolatile,'args',proargnames,
   'return',prorettype,'language',prolang) ORDER BY oid) INTO metadata FROM pg_proc
 WHERE oid IN('public.creature_hp_account(jsonb)'::regprocedure,
   'public.creature_hp_maintain()'::regprocedure,
   'public.admin_creature_mutate(text,uuid,jsonb,jsonb)'::regprocedure);
 FOR r IN SELECT * FROM (VALUES
   ('public.creature_hp_account(jsonb)','8d57c37f9dda692ffdad621a301f21bf'),
   ('public.creature_hp_maintain()','9bb73601df0a069beee48413c113ef37'),
   ('public.admin_creature_mutate(text,uuid,jsonb,jsonb)','b32cef31cf8a5876539bb102ad023b4b')) v(signature,body_md5) LOOP
   f:=to_regprocedure(r.signature);
   IF f IS NULL OR NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid=f AND md5(prosrc)=r.body_md5
      AND proowner='postgres'::regrole AND prosecdef
      AND proconfig=ARRAY['search_path=pg_catalog, public, pg_temp'])
   THEN RAISE EXCEPTION 'HP clock before-image mismatch: %',r.signature; END IF;
 END LOOP;
 f:='public.creature_hp_account(jsonb)'::regprocedure;
 s:=pg_get_functiondef(f);
 s:=replace(s,'   PERFORM public.creature_regen_settle(cid,now());','   PERFORM public.creature_admin_cover(cid);
   PERFORM public.creature_regen_settle(cid,clock_timestamp());');
 EXECUTE s;
 f:='public.creature_hp_maintain()'::regprocedure;
 s:=pg_get_functiondef(f);
 s:=replace(s,'DECLARE discovered jsonb; current_coverage jsonb; n uuid; cid uuid;','DECLARE discovered jsonb; current_coverage jsonb; n uuid; cid uuid; hp_cutoff timestamptz;');
 s:=replace(s,' IF discovered IS DISTINCT FROM current_coverage THEN RAISE EXCEPTION ''maintenance coverage changed'' USING ERRCODE=''40001''; END IF;',' IF discovered IS DISTINCT FROM current_coverage THEN RAISE EXCEPTION ''maintenance coverage changed'' USING ERRCODE=''40001''; END IF;
 hp_cutoff:=clock_timestamp();');
 s:=replace(s,'   PERFORM public.creature_regen_settle(cid,now());','   PERFORM public.creature_regen_settle(cid,hp_cutoff);');
 EXECUTE s;
 f:='public.admin_creature_mutate(text,uuid,jsonb,jsonb)'::regprocedure;
 s:=pg_get_functiondef(f);
 s:=replace(s,' hp_mult numeric; ac_add integer; base integer; generated_max integer; new_hp integer; dest uuid; all_match boolean;',' hp_mult numeric; ac_add integer; base integer; generated_max integer; new_hp integer; dest uuid; all_match boolean; hp_cutoff timestamptz;');
 s:=replace(s,'       IF _action=''create'' THEN
         INSERT INTO public.creatures','       IF _action=''create'' THEN
         hp_cutoff:=clock_timestamp();
         INSERT INTO public.creatures');
 s:=replace(s,'desired.family_id,desired.species_id,desired.variant,now(),now());','desired.family_id,desired.species_id,desired.variant,hp_cutoff,hp_cutoff);');
 s:=replace(s,'         PERFORM public.creature_regen_settle(_creature_id,now());','         hp_cutoff:=clock_timestamp();
         PERFORM public.creature_regen_settle(_creature_id,hp_cutoff);');
 s:=replace(s,'THEN now() ELSE regen_accounted_at END','THEN hp_cutoff ELSE regen_accounted_at END');
 EXECUTE s;
 FOR r IN SELECT * FROM (VALUES
   ('public.creature_hp_account(jsonb)','613ac8fc65466a97ff2bde3130717609'),
   ('public.creature_hp_maintain()','add1475423f93ee14ab3382aa89cf14c'),
   ('public.admin_creature_mutate(text,uuid,jsonb,jsonb)','1c8e8ad643d24b0967378dde8839bb41')) v(signature,body_md5) LOOP
   IF md5((SELECT prosrc FROM pg_proc WHERE oid=r.signature::regprocedure)) IS DISTINCT FROM r.body_md5
   THEN RAISE EXCEPTION 'HP clock after-image mismatch: %',r.signature; END IF;
 END LOOP;
 SELECT jsonb_agg(jsonb_build_object('oid',oid,'owner',proowner,'acl',proacl::text,
   'definer',prosecdef,'config',proconfig,'volatility',provolatile,'args',proargnames,
   'return',prorettype,'language',prolang) ORDER BY oid) INTO after_metadata FROM pg_proc
 WHERE oid IN('public.creature_hp_account(jsonb)'::regprocedure,
   'public.creature_hp_maintain()'::regprocedure,
   'public.admin_creature_mutate(text,uuid,jsonb,jsonb)'::regprocedure);
 IF metadata IS DISTINCT FROM after_metadata THEN RAISE EXCEPTION 'HP clock security/signature metadata changed'; END IF;
END $hp_clock$;
