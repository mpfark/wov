-- ENG-BONDS-001: strongest active party aura in ordinary resource synchronization and settlement.
-- Local reviewed candidate only; no top-level transaction control.
-- Requires player-bonds-v1.sql and player-bonds-aura-v1.sql. Existing owners/ACLs are preserved.

DO $sync_patch$
DECLARE target regprocedure := 'public.sync_character_resources(uuid)'::regprocedure;
  definition text; owner_before oid; config_before text[]; acl_before aclitem[];
  anchor text; replacement text;
BEGIN
  SELECT pg_get_functiondef(target::oid),proowner,proconfig,proacl
  INTO definition,owner_before,config_before,acl_before FROM pg_proc WHERE oid=target::oid;
  anchor := 'new_hp integer; new_cp integer; new_mp integer; base_hp integer;';
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond sync declaration anchor drift'; END IF;
  definition := replace(definition,anchor,'new_hp integer; new_cp integer; new_mp integer; base_hp integer; bond_level integer;');
  anchor := '  new_hp := least(greatest(c.hp,0),new_max_hp);';
  replacement := $replacement$  bond_level := public.player_bond_aura_level(c.id,c.current_node_id,clock_timestamp());
  new_max_hp := least(greatest(new_max_hp + bond_level,1),10000);
  new_max_cp := least(greatest(new_max_cp + bond_level,0),5000);
  new_max_mp := least(greatest(new_max_mp + 5 * bond_level,0),5000);
  new_hp := least(greatest(c.hp,0),new_max_hp);$replacement$;
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond sync cap anchor drift'; END IF;
  definition := replace(definition,anchor,replacement);
  EXECUTE definition;
  IF NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid=target::oid AND proowner=owner_before
    AND proconfig IS NOT DISTINCT FROM config_before AND proacl IS NOT DISTINCT FROM acl_before
    AND position('5 * bond_level' IN prosrc)>0) THEN RAISE EXCEPTION 'Player Bond sync verification failed'; END IF;
END;
$sync_patch$;

DO $derived_patch$
DECLARE target regprocedure := 'public.character_sync_derived_internal(uuid,boolean,boolean)'::regprocedure;
  definition text; owner_before oid; config_before text[]; acl_before aclitem[];
  anchor text; replacement text;
BEGIN
  SELECT pg_get_functiondef(target::oid),proowner,proconfig,proacl
  INTO definition,owner_before,config_before,acl_before FROM pg_proc WHERE oid=target::oid;
  anchor := 'mh integer; mc integer; mm integer; ph integer; pc integer; pm integer;';
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond derived declaration anchor drift'; END IF;
  definition := replace(definition,anchor,'mh integer; mc integer; mm integer; ph integer; pc integer; pm integer; bond_level integer;');
  anchor := '  ph:=CASE WHEN NOT _was_alive THEN 0 WHEN _level_gained THEN mh ELSE least(c.hp,mh) END;';
  replacement := $replacement$  bond_level:=public.player_bond_aura_level(c.id,c.current_node_id,clock_timestamp());
  mh:=least(greatest(mh+bond_level,1),10000);
  mc:=least(greatest(mc+bond_level,0),5000);
  mm:=least(greatest(mm+5*bond_level,0),5000);
  ph:=CASE WHEN NOT _was_alive THEN 0 WHEN _level_gained THEN mh ELSE least(c.hp,mh) END;$replacement$;
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond derived cap anchor drift'; END IF;
  definition := replace(definition,anchor,replacement);
  EXECUTE definition;
  IF NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid=target::oid AND proowner=owner_before
    AND proconfig IS NOT DISTINCT FROM config_before AND proacl IS NOT DISTINCT FROM acl_before
    AND position('mm+5*bond_level' IN prosrc)>0) THEN RAISE EXCEPTION 'Player Bond derived verification failed'; END IF;
END;
$derived_patch$;

DO $settlement_patch$
DECLARE target regprocedure := 'public.settle_out_of_combat_resources_without_character_stances(timestamptz)'::regprocedure;
  definition text; owner_before oid; config_before text[]; acl_before aclitem[];
  anchor text; replacement text;
BEGIN
  SELECT pg_get_functiondef(target::oid),proowner,proconfig,proacl
  INTO definition,owner_before,config_before,acl_before FROM pg_proc WHERE oid=target::oid;
  anchor := '  inn_bonus integer;';
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond settlement declaration anchor drift'; END IF;
  definition := replace(definition,anchor,'  inn_bonus integer; bond_level integer;');

  anchor := '    effective_con := c.con + bonus_con;';
  replacement := $replacement$    bond_level := public.player_bond_aura_level(c.id,c.current_node_id,_now);
    effective_con := c.con + bonus_con + bond_level;$replacement$;
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond settlement CON anchor drift'; END IF;
  definition := replace(definition,anchor,replacement);
  anchor := '    effective_wis := c.wis + bonus_wis;';
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond settlement WIS anchor drift'; END IF;
  definition := replace(definition,anchor,'    effective_wis := c.wis + bonus_wis + bond_level;');
  anchor := '    effective_dex := c.dex + bonus_dex;';
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond settlement DEX anchor drift'; END IF;
  definition := replace(definition,anchor,'    effective_dex := c.dex + bonus_dex + bond_level;');

  anchor := '    SELECT CASE WHEN n.is_inn THEN 10 ELSE 0 END INTO inn_bonus';
  replacement := $replacement$    hp_cap := least(greatest(hp_cap + bond_level,1),10000);
    cp_cap := least(greatest(cp_cap + bond_level,0),5000);
    mp_cap := least(greatest(mp_cap + 5 * bond_level,0),5000);
    SELECT CASE WHEN n.is_inn THEN 10 ELSE 0 END INTO inn_bonus$replacement$;
  IF position(anchor IN definition)=0 THEN RAISE EXCEPTION 'Player Bond settlement cap anchor drift'; END IF;
  definition := replace(definition,anchor,replacement);
  EXECUTE definition;
  IF NOT EXISTS(SELECT 1 FROM pg_proc WHERE oid=target::oid AND proowner=owner_before
    AND proconfig IS NOT DISTINCT FROM config_before AND proacl IS NOT DISTINCT FROM acl_before
    AND position('mp_cap + 5 * bond_level' IN prosrc)>0
    AND position('c.wis + bonus_wis + bond_level' IN prosrc)>0) THEN
    RAISE EXCEPTION 'Player Bond settlement verification failed'; END IF;
END;
$settlement_patch$;
