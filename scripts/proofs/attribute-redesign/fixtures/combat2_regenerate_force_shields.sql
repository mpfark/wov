CREATE OR REPLACE FUNCTION public.combat2_regenerate_force_shields(_now timestamp with time zone, _settlement_steps integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE row record; bonus_int integer; bonus_wis integer; int_mod integer; wis_mod integer;
 cap integer; per_tick integer; changed integer:=0;
BEGIN
 IF _settlement_steps<=0 THEN RETURN 0; END IF;
 FOR row IN SELECT c.*,s.state,s.version FROM public.characters c JOIN public.character_stance s ON s.character_id=c.id
  WHERE s.ability_key='force_shield' AND c.deleted_at IS NULL ORDER BY c.id FOR UPDATE OF c,s LOOP
   IF row.hp<=0 OR row.current_node_id IS NULL
      OR EXISTS(SELECT 1 FROM public.combat2_test_arena_node t WHERE t.node_id=row.current_node_id)
      OR EXISTS(SELECT 1 FROM public.combat2_departure_request d WHERE d.character_id=row.id
        AND (d.status='queued' OR d.resolved_at>=date_bin(interval '4 seconds',_now,timestamptz 'epoch')))
      OR EXISTS(SELECT 1 FROM public.combat2_party_departure_member m JOIN public.combat2_party_departure_request r ON r.request_id=m.request_id
        WHERE m.character_id=row.id AND ((r.status='queued' AND m.status IN('waiting','queued'))
          OR m.resolved_at>=date_bin(interval '4 seconds',_now,timestamptz 'epoch')))
      OR EXISTS(SELECT 1 FROM public.combat2_respawn_request rr WHERE rr.character_id=row.id
        AND rr.created_at>=date_bin(interval '4 seconds',_now,timestamptz 'epoch'))
      OR EXISTS(SELECT 1 FROM public.node_fighter released WHERE released.character_id=row.id
        AND released.left_at>=date_bin(interval '4 seconds',_now,timestamptz 'epoch'))
      OR EXISTS(SELECT 1 FROM public.node_fighter f JOIN public.node_encounter e ON e.id=f.encounter_id
        WHERE f.character_id=row.id AND e.status='active' AND ((f.present AND EXISTS(
          SELECT 1 FROM public.node_creature nc WHERE nc.encounter_id=e.id AND nc.is_alive AND nc.hp>0 AND nc.engaged))
          OR (e.claim_token IS NOT NULL AND e.claim_expires_at>_now))) THEN CONTINUE; END IF;
   SELECT coalesce(sum(coalesce((coalesce(nullif(ci.stat_override,'{}'::jsonb),i.stats,'{}'::jsonb)->>'int')::integer,0)
       +coalesce((coalesce(ci.applied_gems,'{}'::jsonb)->>'sapphire')::integer,0)),0)::integer,
     coalesce(sum(coalesce((coalesce(nullif(ci.stat_override,'{}'::jsonb),i.stats,'{}'::jsonb)->>'wis')::integer,0)
       +coalesce((coalesce(ci.applied_gems,'{}'::jsonb)->>'pearl')::integer,0)),0)::integer
     INTO bonus_int,bonus_wis FROM public.character_inventory ci JOIN public.items i ON i.id=ci.item_id
     WHERE ci.character_id=row.id AND ci.equipped_slot IS NOT NULL AND ci.current_durability>0;
   int_mod:=greatest(0,floor(0.25*(row.int+bonus_int))::integer);
   wis_mod:=greatest(0,floor(0.25*(row.wis+bonus_wis))::integer);
   cap:=greatest(1,wis_mod+floor(row.level/2.0)::integer); per_tick:=1+floor(int_mod/2.0)::integer;
   UPDATE public.character_stance SET state=jsonb_set(state,'{ward_remaining}',to_jsonb(least(cap,
       greatest(0,coalesce((state->>'ward_remaining')::integer,cap))+(_settlement_steps*2*per_tick))),true),
     version=version+1,updated_at=clock_timestamp()
    WHERE character_id=row.id AND ability_key='force_shield' AND version=row.version
      AND greatest(0,coalesce((state->>'ward_remaining')::integer,cap))<cap;
   IF FOUND THEN changed:=changed+1; END IF;
 END LOOP;
 RETURN changed;
END $function$
