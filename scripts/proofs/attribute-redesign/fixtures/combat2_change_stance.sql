CREATE OR REPLACE FUNCTION public.combat2_change_stance(_character_id uuid, _ability_key text, _action text, _request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE prior public.character_stance_request; c public.characters; e public.node_encounter; f public.node_fighter;
 catalogue_ability_id public.abilities.id%TYPE; pct numeric; cost integer;
 reserved integer; new_reserved integer; conflict text; intent_id uuid; result jsonb; arena uuid;
 bonus_wis integer:=0; wis_mod integer; ward integer;
BEGIN
 IF _request_id IS NULL OR _action NOT IN('activate','drop') OR _ability_key NOT IN
   ('envenom','eagle_eye','holy_shield','shield_wall','battle_cry','arcane_surge','force_shield','ignite') THEN
   RETURN jsonb_build_object('ok',false,'kind','invalid_request');
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('combat2_stance_request:'||_request_id::text,0));
 SELECT * INTO prior FROM public.character_stance_request WHERE request_id=_request_id;
 IF FOUND THEN
   IF prior.character_id<>_character_id OR prior.ability_key<>_ability_key OR prior.action<>_action THEN
     RETURN jsonb_build_object('ok',false,'kind','request_conflict');
   END IF;
   RETURN prior.result;
 END IF;
 SELECT ne.* INTO e FROM public.node_fighter nf JOIN public.node_encounter ne ON ne.id=nf.encounter_id
  WHERE nf.character_id=_character_id AND nf.present AND ne.status='active' ORDER BY ne.id LIMIT 1;
 IF e.id IS NOT NULL THEN
   PERFORM pg_advisory_xact_lock(hashtextextended('combat_enter_node:'||e.node_id::text,0));
   SELECT * INTO e FROM public.node_encounter WHERE id=e.id FOR UPDATE;
 END IF;
 SELECT * INTO c FROM public.characters WHERE id=_character_id FOR UPDATE;
 IF c.id IS NULL OR c.user_id IS DISTINCT FROM auth.uid() THEN RETURN jsonb_build_object('ok',false,'kind','not_authorized'); END IF;
 IF c.hp<=0 THEN RETURN jsonb_build_object('ok',false,'kind','incapacitated'); END IF;
 IF EXISTS(SELECT 1 FROM public.character_stance_request r WHERE r.character_id=c.id AND r.intent_id IS NOT NULL AND r.committed_at IS NULL) THEN
   RETURN jsonb_build_object('ok',false,'kind','action_in_flight');
 END IF;
 IF e.id IS NOT NULL AND EXISTS(SELECT 1 FROM public.node_intent ni WHERE ni.encounter_id=e.id AND ni.character_id=c.id AND ni.status='pending') THEN
   RETURN jsonb_build_object('ok',false,'kind','action_in_flight');
 END IF;
 SELECT ab.id,coalesce(ab.cp_reserve_pct,base.cp_reserve_pct,0),greatest(0,coalesce(ab.cp_cost,base.cp_cost,0))
  INTO catalogue_ability_id,pct,cost FROM public.class_ability_assignments caa
  JOIN public.abilities ab ON ab.id=caa.ability_id LEFT JOIN public.base_abilities base ON base.id=ab.base_ability_id
  WHERE caa.class_key=c.class AND caa.status='active' AND ab.status='active'
    AND (caa.class_ability_key=_ability_key OR ab.ability_key=_ability_key)
    AND coalesce(ab.activation_mode,base.activation_mode)='stance' LIMIT 1;
 IF catalogue_ability_id IS NULL THEN RETURN jsonb_build_object('ok',false,'kind','ability_unavailable'); END IF;
 IF _action='activate' AND _ability_key='shield_wall' AND NOT EXISTS(
   SELECT 1 FROM public.character_inventory ci JOIN public.items i ON i.id=ci.item_id
    WHERE ci.character_id=c.id AND ci.equipped_slot='off_hand' AND ci.current_durability>0 AND i.weapon_tag='shield'
 ) THEN RETURN jsonb_build_object('ok',false,'kind','ability_requirement_unmet','reason','shield_required'); END IF;
 IF _action='activate' THEN
   IF EXISTS(SELECT 1 FROM public.character_stance WHERE character_id=c.id AND ability_key=_ability_key) THEN
     RETURN jsonb_build_object('ok',false,'kind','stance_already_active');
   END IF;
   IF _ability_key IN('ignite','envenom') THEN
     SELECT ability_key INTO conflict FROM public.character_stance WHERE character_id=c.id
       AND ability_key=CASE _ability_key WHEN 'ignite' THEN 'envenom' ELSE 'ignite' END;
     IF conflict IS NOT NULL THEN RETURN jsonb_build_object('ok',false,'kind','stance_mutually_exclusive','conflicts_with',conflict); END IF;
   END IF;
   reserved:=public.combat2_stance_reserved_cp(c.id,c.max_cp); new_reserved:=floor(greatest(0,c.max_cp)*pct)::integer;
   IF greatest(0,c.cp-reserved)<cost+new_reserved THEN
     RETURN jsonb_build_object('ok',false,'kind','insufficient_cp','required_cp',cost+new_reserved,'available_cp',greatest(0,c.cp-reserved));
   END IF;
 END IF;
 IF _action='drop' AND NOT EXISTS(SELECT 1 FROM public.character_stance WHERE character_id=c.id AND ability_key=_ability_key) THEN
   RETURN jsonb_build_object('ok',false,'kind','stance_not_active');
 END IF;
 SELECT t.arena_id INTO arena FROM public.combat2_test_arena_node t WHERE t.node_id=c.current_node_id;
 IF arena IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.combat2_test_arena_stance_snapshot_header h WHERE h.arena_id=arena AND h.character_id=c.id) THEN
   INSERT INTO public.combat2_test_arena_stance_snapshot_header(arena_id,character_id) VALUES(arena,c.id);
   INSERT INTO public.combat2_test_arena_stance_snapshot(arena_id,character_id,ability_key,reserve_pct,state,version,activated_at)
    SELECT arena,character_id,ability_key,reserve_pct,state,version,activated_at FROM public.character_stance WHERE character_id=c.id;
 END IF;
 IF _action='activate' THEN
   IF _ability_key='force_shield' THEN
     SELECT coalesce(sum(coalesce((coalesce(nullif(ci.stat_override,'{}'::jsonb),i.stats,'{}'::jsonb)->>'wis')::integer,0)
       +coalesce((coalesce(ci.applied_gems,'{}'::jsonb)->>'pearl')::integer,0)),0)::integer INTO bonus_wis
     FROM public.character_inventory ci JOIN public.items i ON i.id=ci.item_id
     WHERE ci.character_id=c.id AND ci.equipped_slot IS NOT NULL AND ci.current_durability>0;
     wis_mod:=floor(0.25*(c.wis+bonus_wis))::integer; ward:=greatest(1,wis_mod+floor(c.level/2.0)::integer);
   END IF;
   INSERT INTO public.character_stance(character_id,ability_key,reserve_pct,state)
    VALUES(c.id,_ability_key,pct,CASE WHEN _ability_key='force_shield' THEN jsonb_build_object('ward_remaining',ward) ELSE '{}'::jsonb END);
   PERFORM set_config('app.trusted_rpc','true',true);
   UPDATE public.characters SET cp=greatest(0,cp-cost) WHERE id=c.id;
 ELSE
   DELETE FROM public.character_stance WHERE character_id=c.id AND ability_key=_ability_key;
 END IF;
 IF e.id IS NOT NULL THEN
   INSERT INTO public.node_intent(encounter_id,character_id,intent_kind,stance_key,request_id)
    VALUES(e.id,c.id,CASE _action WHEN 'activate' THEN 'stance_activate' ELSE 'stance_drop' END,_ability_key,_request_id)
    RETURNING id INTO intent_id;
   UPDATE public.node_encounter SET state_version=state_version+1,claim_token=NULL,claim_expires_at=NULL,claimed_tick=NULL WHERE id=e.id;
 END IF;
 result:=jsonb_build_object('ok',true,'kind',CASE _action WHEN 'activate' THEN 'activated' ELSE 'dropped' END,
   'character_id',c.id,'ability_key',_ability_key,'encounter_id',e.id,'intent_id',intent_id,
   'projection',public.combat2_character_stances(c.id));
 INSERT INTO public.character_stance_request(request_id,character_id,ability_key,action,encounter_id,intent_id,result,committed_at)
 VALUES(_request_id,c.id,_ability_key,_action,e.id,intent_id,result,CASE WHEN e.id IS NULL THEN clock_timestamp() ELSE NULL END);
 RETURN result;
END $function$
