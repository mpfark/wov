-- ENG-BONDS-001: preserve soft-deleted pairs, restore them, remove only at authorized final purge.
-- Local reviewed candidate only; no top-level transaction control.
-- Requires player-bonds-v1.sql and the installed character lifecycle fences/purge authority.

CREATE TRIGGER character_lifecycle_child_fence
BEFORE INSERT OR UPDATE OR DELETE ON public.character_player_bonds
FOR EACH ROW EXECUTE FUNCTION public.character_lifecycle_child_fence('character_a_id','character_b_id');

CREATE TRIGGER character_lifecycle_child_fence
BEFORE INSERT OR UPDATE OR DELETE ON public.player_bond_reward_snapshots
FOR EACH ROW EXECUTE FUNCTION public.character_lifecycle_child_fence('character_id');

CREATE TRIGGER character_lifecycle_child_fence
BEFORE INSERT OR UPDATE OR DELETE ON public.character_player_bond_awards
FOR EACH ROW EXECUTE FUNCTION public.character_lifecycle_child_fence('character_a_id','character_b_id');

DO $purge_patch$
DECLARE target regprocedure := 'public.character_lifecycle_purge_internal(uuid)'::regprocedure;
  definition text; patched text; owner_before oid; config_before text[]; acl_before aclitem[];
  owned_anchor text; direct_anchor text; nested_anchor text;
BEGIN
  SELECT pg_get_functiondef(target::oid), proowner, proconfig, proacl
  INTO definition, owner_before, config_before, acl_before FROM pg_proc WHERE oid = target::oid;
  IF definition IS NULL THEN RAISE EXCEPTION 'Player Bond lifecycle purge target missing'; END IF;

  -- Pairs first, cascading their private award ledger before accepted claims are removed.
  owned_anchor := $$'character_materials','character_inventory','character_class_bonds','character_visited_nodes',$$;
  IF position(owned_anchor IN definition) = 0 THEN RAISE EXCEPTION 'Player Bond purge owned-list anchor drift'; END IF;
  patched := replace(definition, owned_anchor,
    $$'character_player_bonds','player_bond_reward_snapshots','character_materials','character_inventory','character_class_bonds','character_visited_nodes',$$);

  direct_anchor := $$WHEN child.relname=ANY(owned) OR child.relname IN ('character_creation_origin','issue_reports') THEN col.attname='character_id'$$;
  IF position(direct_anchor IN patched) = 0 THEN RAISE EXCEPTION 'Player Bond purge direct-fence anchor drift'; END IF;
  patched := replace(patched, direct_anchor,
    $$WHEN child.relname='character_player_bonds' THEN col.attname IN ('character_a_id','character_b_id')
          WHEN child.relname=ANY(owned) OR child.relname IN ('character_creation_origin','issue_reports') THEN col.attname='character_id'$$);

  nested_anchor := $$('character_stance_request','node_intent','intent_id','n'),$$;
  IF position(nested_anchor IN patched) = 0 THEN RAISE EXCEPTION 'Player Bond purge nested-fence anchor drift'; END IF;
  patched := replace(patched, nested_anchor,
    $$('character_player_bond_awards','character_player_bonds','character_a_id,character_b_id','c'),
    ('character_player_bond_awards','node_reward_claim','first_reward_claim_id','r'),
    ('character_player_bond_awards','node_reward_claim','second_reward_claim_id','r'),
    ('player_bond_reward_snapshots','node_reward_claim','reward_claim_id','c'),
    ('character_stance_request','node_intent','intent_id','n'),$$);

  -- Two endpoint columns require explicit cleanup and post-purge verification.
  IF position($$EXECUTE format('DELETE FROM public.%I WHERE character_id=$1',table_name) USING _character;$$ IN patched) = 0
      OR position($$EXECUTE format('SELECT EXISTS(SELECT 1 FROM public.%I WHERE character_id=$1)',table_name) INTO remains USING _character;$$ IN patched) = 0 THEN
    RAISE EXCEPTION 'Player Bond purge endpoint-loop anchor drift';
  END IF;
  patched := replace(patched,
    $$EXECUTE format('DELETE FROM public.%I WHERE character_id=$1',table_name) USING _character;$$,
    $$IF table_name='character_player_bonds' THEN
      EXECUTE format('DELETE FROM public.%I WHERE character_a_id=$1 OR character_b_id=$1',table_name) USING _character;
    ELSE
      EXECUTE format('DELETE FROM public.%I WHERE character_id=$1',table_name) USING _character;
    END IF;$$);
  patched := replace(patched,
    $$EXECUTE format('SELECT EXISTS(SELECT 1 FROM public.%I WHERE character_id=$1)',table_name) INTO remains USING _character;$$,
    $$IF table_name='character_player_bonds' THEN
      EXECUTE format('SELECT EXISTS(SELECT 1 FROM public.%I WHERE character_a_id=$1 OR character_b_id=$1)',table_name) INTO remains USING _character;
    ELSE
      EXECUTE format('SELECT EXISTS(SELECT 1 FROM public.%I WHERE character_id=$1)',table_name) INTO remains USING _character;
    END IF;$$);

  EXECUTE patched;
  IF NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid = target::oid
    AND proowner = owner_before AND proconfig IS NOT DISTINCT FROM config_before
    AND proacl IS NOT DISTINCT FROM acl_before
    AND position('character_player_bonds' IN prosrc) > 0
    AND position('character_a_id,character_b_id' IN prosrc) > 0) THEN
    RAISE EXCEPTION 'Player Bond lifecycle purge verification failed';
  END IF;
END;
$purge_patch$;

COMMENT ON FUNCTION public.player_bond_pair_visible(uuid,uuid) IS 'Owner read only while both endpoints are active; soft deletion hides without erasing progress.';
