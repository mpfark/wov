-- lovable-cron-fallback-reviewed: unchanged existing sleep-aware maintenance jobs, re-armed only on wake; security fix only removes dynamic SQL and anon access
CREATE OR REPLACE FUNCTION public.wake_world()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'cron'
AS $function$
DECLARE
  _healed integer := 0;
  _pending boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  BEGIN ALTER TABLE public.characters ENABLE TRIGGER characters_wake_world; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER TABLE pgmq.q_auth_emails ENABLE TRIGGER email_queue_wake_auth; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER TABLE pgmq.q_transactional_emails ENABLE TRIGGER email_queue_wake_transactional; EXCEPTION WHEN OTHERS THEN NULL; END;

  -- Fixed realtime table list; static statements, no runtime-assembled SQL.
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='characters') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.characters; EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='creatures') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.creatures; EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='marketplace_listings') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.marketplace_listings; EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='node_ground_loot') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.node_ground_loot; EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='parties') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.parties; EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='party_members') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.party_members; EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='summon_requests') THEN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.summon_requests; EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='world-watchdog') THEN
    PERFORM cron.schedule('world-watchdog', '*/5 * * * *', $c$SELECT public.world_watchdog();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='expire-timed-state') THEN
    PERFORM cron.schedule('expire-timed-state', '*/15 * * * *', $c$SELECT public.guarded_expire_timed_state();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='prune-logs') THEN
    PERFORM cron.schedule('prune-logs', '0 * * * *', $c$DELETE FROM cron.job_run_details WHERE end_time < now() - interval '2 days';$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='return-unique-items') THEN
    PERFORM cron.schedule('return-unique-items', '0 * * * *', $c$SELECT public.guarded_return_unique_items();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='idle-shutdown-check') THEN
    PERFORM cron.schedule('idle-shutdown-check', '*/30 * * * *', $c$SELECT public.idle_shutdown_check();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='prune-encounter-tick-batches') THEN
    PERFORM cron.schedule('prune-encounter-tick-batches', '*/5 * * * *', $c$SELECT public.guarded_prune_encounter_tick_batches();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='prune-encounter-access-grants') THEN
    PERFORM cron.schedule('prune-encounter-access-grants', '*/5 * * * *', $c$SELECT public.guarded_prune_encounter_access_grants();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='purge-ground-loot') THEN
    PERFORM cron.schedule('purge-ground-loot', '*/5 * * * *', $c$SELECT public.guarded_cleanup_ground_loot();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='sweep-stranded-encounters') THEN
    PERFORM cron.schedule('sweep-stranded-encounters', '*/5 * * * *', $c$SELECT public.guarded_sweep_stranded_encounters();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='prune-effects-catchup-log') THEN
    PERFORM cron.schedule('prune-effects-catchup-log', '23 * * * *', $c$SELECT public.guarded_prune_effects_catchup_log();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='prune-terminal-combat-actions') THEN
    PERFORM cron.schedule('prune-terminal-combat-actions', '37 * * * *', $c$SELECT public.guarded_prune_terminal_combat_actions();$c$);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname='prune-combat-audit') THEN
    PERFORM cron.schedule('prune-combat-audit', '17 * * * *', $c$SELECT public.guarded_prune_combat_audit_log();$c$);
  END IF;

  PERFORM public.schedule_tick_creatures();

  _healed := public.heal_creatures_on_wake();

  PERFORM public.sim_note_resume();

  SELECT EXISTS (SELECT 1 FROM public.effects_due_scopes(1, NULL)) INTO _pending;
  IF _pending THEN
    PERFORM public.schedule_effects_catchup();
  END IF;

  UPDATE public.world_state
     SET state = 'awake', changed_at = now(), changed_by = auth.uid()
   WHERE id = 1;

  RETURN jsonb_build_object('state','awake','changed_at', now(), 'creatures_healed', _healed);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.wake_world() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.wake_world() TO authenticated, service_role;