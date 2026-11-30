CREATE OR REPLACE FUNCTION public.shutdown_world()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'cron'
AS $function$
DECLARE
  _job record;
BEGIN
  BEGIN PERFORM public.final_maintenance_sweep();
  EXCEPTION WHEN OTHERS THEN RAISE WARNING 'final_maintenance_sweep() failed during shutdown: %', SQLERRM; END;

  FOR _job IN
    SELECT jobname FROM cron.job
    WHERE jobname IN (
      'world-watchdog','expire-timed-state','prune-logs','return-unique-items',
      'tick-creatures','process-email-queue','idle-shutdown-check','effects-catchup',
      'prune-combat-audit','prune-encounter-tick-batches','prune-encounter-access-grants',
      'purge-ground-loot','prune-effects-catchup-log','sweep-stranded-encounters',
      'prune-terminal-combat-actions'
    )
  LOOP
    BEGIN PERFORM cron.unschedule(_job.jobname); EXCEPTION WHEN OTHERS THEN NULL; END;
  END LOOP;

  BEGIN ALTER TABLE public.characters DISABLE TRIGGER characters_wake_world; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER TABLE pgmq.q_auth_emails DISABLE TRIGGER email_queue_wake_auth; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER TABLE pgmq.q_transactional_emails DISABLE TRIGGER email_queue_wake_transactional; EXCEPTION WHEN OTHERS THEN NULL; END;

  -- Fixed realtime table list; static statements, no runtime-assembled SQL.
  BEGIN ALTER PUBLICATION supabase_realtime DROP TABLE public.characters; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime DROP TABLE public.creatures; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime DROP TABLE public.marketplace_listings; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime DROP TABLE public.node_ground_loot; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime DROP TABLE public.parties; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime DROP TABLE public.party_members; EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime DROP TABLE public.summon_requests; EXCEPTION WHEN OTHERS THEN NULL; END;

  PERFORM public.sim_note_suspend();

  UPDATE public.world_state
     SET state = 'asleep', changed_at = now(), changed_by = NULL
   WHERE id = 1;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.shutdown_world() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shutdown_world() TO service_role;