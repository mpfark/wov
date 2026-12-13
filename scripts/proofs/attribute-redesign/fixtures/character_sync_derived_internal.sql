CREATE OR REPLACE FUNCTION public.character_sync_derived_internal(_character uuid, _level_gained boolean, _was_alive boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE c public.characters%ROWTYPE; cfg jsonb; h numeric; bc numeric; bi numeric; bw numeric; bd numeric;
  mh integer; mc integer; mm integer; ph integer; pc integer; pm integer;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'progression_browser_context_forbidden'; END IF;
  IF _level_gained IS NULL OR _was_alive IS NULL THEN RAISE EXCEPTION 'invalid_resource_policy'; END IF;
  SELECT * INTO STRICT c FROM public.characters WHERE id=_character FOR UPDATE;
  IF c.level NOT BETWEEN 1 AND 42 OR c.hp<0 OR c.cp<0 OR c.mp<0 THEN RAISE EXCEPTION 'invalid_resource_state'; END IF;
  PERFORM 1 FROM public.classes WHERE class_key=c.class FOR SHARE;
  BEGIN cfg:=public.progression_class_config_internal(c.class,c.is_classless);
  EXCEPTION WHEN raise_exception THEN
   IF SQLERRM='invalid_class_config' THEN
    RAISE;
   END IF; RAISE;
  END;
  -- Verified installed equipment fallback/gem policy. Numeric intermediates
  -- avoid int4 overflow before final verified caps; malformed JSON refuses.
  WITH equipped AS (
    SELECT COALESCE(NULLIF(ci.stat_override,'{}'::jsonb),i.stats,'{}'::jsonb) base,
      COALESCE(ci.applied_gems,'{}'::jsonb) gems
    FROM public.character_inventory ci JOIN public.items i ON i.id=ci.item_id
    WHERE ci.character_id=_character AND ci.equipped_slot IS NOT NULL AND ci.current_durability>0
  ) SELECT COALESCE(sum(COALESCE((base->>'hp')::integer,0)::numeric),0),
    COALESCE(sum(COALESCE((base->>'con')::integer,0)::numeric+COALESCE((gems->>'emerald')::integer,0)),0),
    COALESCE(sum(COALESCE((base->>'int')::integer,0)::numeric+COALESCE((gems->>'sapphire')::integer,0)),0),
    COALESCE(sum(COALESCE((base->>'wis')::integer,0)::numeric+COALESCE((gems->>'pearl')::integer,0)),0),
    COALESCE(sum(COALESCE((base->>'dex')::integer,0)::numeric+COALESCE((gems->>'topaz')::integer,0)),0)
    INTO h,bc,bi,bw,bd FROM equipped;
  mh:=least(greatest((cfg->>'base_hp')::numeric+(c.con::numeric+bc)+5*(c.level-1)+h,1),10000)::integer;
  mc:=least(greatest(30+3*(c.level-1)+(greatest(c.int::numeric+bi,0)
    +greatest(c.wis::numeric+bw,0)),0),5000)::integer;
  mm:=least(greatest(100+5*greatest(c.dex::numeric+bd,0)+2*(c.level-1),0),5000)::integer;
  ph:=CASE WHEN NOT _was_alive THEN 0 WHEN _level_gained THEN mh ELSE least(c.hp,mh) END;
  pc:=least(c.cp,mc); pm:=least(c.mp,mm);
  UPDATE public.characters SET max_hp=mh,max_cp=mc,max_mp=mm,hp=ph,cp=pc,mp=pm WHERE id=_character;
  RETURN jsonb_build_object('hp',ph,'cp',pc,'mp',pm,'max_hp',mh,'max_cp',mc,'max_mp',mm);
END $function$
