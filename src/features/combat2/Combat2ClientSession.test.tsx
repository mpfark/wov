import { readFileSync } from 'node:fs';
import { act, render, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { supabase } from '@/integrations/supabase/client';
import { Combat2ClientSession, useCombat2ClientSession } from './Combat2ClientSession';

const CHARACTER = 'aaaaaaaa-0000-4000-8000-000000000001';
const NODE = 'eeeeeeee-0000-4000-8000-000000000001';
const NODE_2 = 'eeeeeeee-0000-4000-8000-000000000002';
const ENCOUNTER = 'bbbbbbbb-0000-4000-8000-000000000001';
const ENCOUNTER_2 = 'bbbbbbbb-0000-4000-8000-000000000002';

afterEach(() => vi.restoreAllMocks());

describe('Combat2ClientSession application bridge', () => {
  it('recovers a dead owner-read character after reconnect without an active encounter', async () => {
    const rpc = vi.spyOn(supabase,'rpc').mockResolvedValue({data:{ok:true,kind:'respawned',destination_node_id:NODE_2,restored_hp:16,gold_lost:20},error:null} as never);
    const view=renderHook(()=>useCombat2ClientSession({enabled:false,recoveryEnabled:true,controlled:true,characterId:CHARACTER,nodeId:NODE,characterHp:0,hasLivingCreatures:false}));
    expect(view.result.current.dead).toBe(true);
    await act(async()=>{await view.result.current.respawn.submit();});
    expect(rpc).toHaveBeenCalledWith('combat2_respawn',expect.objectContaining({_character_id:CHARACTER}));
    view.unmount();
  });
  it('does zero entry and delivery work while the shared gate is disabled', () => {
    const rpc = vi.spyOn(supabase, 'rpc');
    const channel = vi.spyOn(supabase, 'channel');
    const view = render(<Combat2ClientSession enabled={false} characterId={CHARACTER} nodeId={NODE} hasLivingCreatures />);
    expect(rpc).not.toHaveBeenCalled();
    expect(channel).not.toHaveBeenCalled();
    expect(view.container).toBeEmptyDOMElement();
    view.unmount();
  });

  it('unsubscribes old delivery before activating a new node encounter', async () => {
    let entryCount = 0;
    vi.spyOn(supabase, 'rpc').mockImplementation((async (name: string, args: Record<string, unknown>) => {
      if (name === 'combat_enter') {
        entryCount += 1;
        return { data: { ok: true, kind: 'entered', encounter_id: entryCount === 1 ? ENCOUNTER : ENCOUNTER_2 }, error: null };
      }
      if (name === 'combat2_sync') {
        const encounterId = args._encounter_id as string;
        return { data: {
          ok: true, kind: 'sync', latest_tick: 0, returned_through_tick: 0, has_more: false,
          encounter: { id: encounterId, status: 'active', tick: 0, stateVersion: 0 },
          character: {}, fighter: null, creatures: [], effects: [], rewardClaims: [], batches: [],
        }, error: null };
      }
      throw new Error(`unexpected RPC ${name}`);
    }) as never);
    const channels: Array<{ on: ReturnType<typeof vi.fn>; subscribe: ReturnType<typeof vi.fn> }> = [];
    const channelSpy = vi.spyOn(supabase, 'channel').mockImplementation((() => {
      const channel = {
        on: vi.fn(() => channel),
        subscribe: vi.fn(() => channel),
      };
      channels.push(channel);
      return channel;
    }) as never);
    const remove = vi.spyOn(supabase, 'removeChannel').mockResolvedValue('ok');

    const view = render(<Combat2ClientSession enabled characterId={CHARACTER} nodeId={NODE} hasLivingCreatures />);
    await waitFor(() => expect(channels).toHaveLength(1));
    view.rerender(<Combat2ClientSession enabled characterId={CHARACTER} nodeId={NODE_2} hasLivingCreatures />);
    await waitFor(() => expect(channels).toHaveLength(2));
    expect(remove).toHaveBeenCalledWith(channels[0]);
    expect(remove.mock.invocationCallOrder[0]).toBeLessThan(channelSpy.mock.invocationCallOrder[1]);
    view.unmount();
  });

  it('orders entry before initial sync and accepts the installed autoattack effect projection', async () => {
    const calls: string[] = [];
    vi.spyOn(supabase, 'rpc').mockImplementation((async (name: string) => {
      calls.push(name);
      if (name === 'combat_enter') return { data: { ok: true, kind: 'entered', encounter_id: ENCOUNTER, fighter_id: 'dddddddd-0000-4000-8000-000000000001', entry_seq: 1 }, error: null };
      if (name === 'combat2_departure_state') return {data:{ok:true,kind:'departure_state',status:'none'},error:null};
      if (name === 'combat2_sync') return { data: {
        ok:true,kind:'sync',latest_tick:0,returned_through_tick:0,has_more:false,
        encounter:{id:ENCOUNTER,status:'active',tick:0,stateVersion:1},
        character:{id:CHARACTER,hp:20,maxHp:20,cp:10,maxCp:10,mp:10,maxMp:10,level:1,xp:0,gold:0},
        fighter:{id:'dddddddd-0000-4000-8000-000000000001',characterId:CHARACTER,entrySeq:1,present:true,exitState:null},
        creatures:[{id:'node-creature-1',creatureId:'cccccccc-0000-4000-8000-000000000001',spawnSeq:1,name:'Target',hp:20,maxHp:20,isAlive:true,engaged:true,tankFighterId:'dddddddd-0000-4000-8000-000000000001',pendingAction:null}],
        effects:[{id:'effect-1',kind:'autoattack',effectType:'basic_attack',targetCharacterId:CHARACTER,targetCreatureId:'cccccccc-0000-4000-8000-000000000001',sourceCharacterId:CHARACTER,sourceCreatureId:null,stacks:1,magnitude:0,expiresAt:null,nextDueAt:null,intervalMs:null,lastPulseTick:null,isReservation:false}],
        rewardClaims:[],autoattack:{targetCreatureId:'cccccccc-0000-4000-8000-000000000001',nodeCreatureId:'node-creature-1',spawnSeq:1,active:true},batches:[],
      },error:null};
      throw new Error(`unexpected RPC ${name}`);
    }) as never);
    const channel={on:vi.fn(()=>channel),subscribe:vi.fn(()=>channel)};
    vi.spyOn(supabase,'channel').mockReturnValue(channel as never);
    vi.spyOn(supabase,'removeChannel').mockResolvedValue('ok');
    const view=renderHook(()=>useCombat2ClientSession({enabled:true,controlled:true,characterId:CHARACTER,nodeId:NODE,hasLivingCreatures:true}));
    const {result}=view;
    await waitFor(()=>expect(result.current.presentation.status).toBe('live'));
    expect(calls.filter(name=>name==='combat_enter'||name==='combat2_sync').slice(0,2)).toEqual(['combat_enter','combat2_sync']);
    expect(result.current.actionsReady).toBe(true);
    expect(result.current.presentation.model?.effects[0]).toMatchObject({kind:'autoattack',targetCharacterId:CHARACTER});
    view.unmount();
  });

  it('authoritative flee exits only that session, stops delivery, preserves batches, and blocks intents', async () => {
    const eventId = 'cccccccc-0000-4000-8000-000000000001';
    let syncCount = 0;
    const rpc = vi.spyOn(supabase, 'rpc').mockImplementation((async (name: string, args: Record<string, unknown>) => {
      if (name === 'combat_enter') return { data: { ok: true, kind: 'entered', encounter_id: ENCOUNTER }, error: null };
      if (name === 'combat2_sync') {
        syncCount += 1;
        const beforeFirstRound = syncCount === 1;
        return { data: {
        ok: true, kind: 'sync', latest_tick: beforeFirstRound ? 0 : 1, returned_through_tick: beforeFirstRound ? 0 : 1, has_more: false,
        encounter: { id: ENCOUNTER, status: 'active', tick: beforeFirstRound ? 0 : 1, stateVersion: beforeFirstRound ? 0 : 1 },
        character: { id: CHARACTER, hp: 9, maxHp: 10, cp: 4, maxCp: 8, mp: 7, maxMp: 10, level: 2, xp: 20, gold: 4 },
        fighter: { id: 'fighter-1', characterId: CHARACTER, entrySeq: 3, present: true },
        creatures: [{
          id: 'node-creature-1', creatureId: 'creature-1', spawnSeq: 2, name: 'Sentinel',
          hp: 10, maxHp: 10, isAlive: true, engaged: true, tankFighterId: 'fighter-1',
          pendingAction: {
            abilityKey: 'granite_slam', abilityLabel: 'Granite Slam', startedAtTick: 1, resolveAtTick: 3,
            targetMode: 'current_tank_at_resolution', targetFighterId: null, targetCharacterId: null, targetEntrySeq: null,
          },
        }], effects: [], rewardClaims: [],
        batches: beforeFirstRound ? [] : [{ id: 'batch-1', tick: 1, createdAt: '2026-09-01T00:00:00Z', events: [
          { seq: 1, kind: 'attack', amount: 2 },
          { seq: 2, kind: 'durability_lost', actor: { type: 'character', id: CHARACTER, name: 'Tester' },
            meta: { inventoryId: 'inventory-1', slot: 'chest', durabilityAfter: 99 } },
        ] }],
      }, error: null };
      }
      if (name === 'combat_flee') return { data: { ok: true, kind: 'already_fled', event_id: eventId }, error: null };
      throw new Error(`unexpected RPC ${name}: ${JSON.stringify(args)}`);
    }) as never);
    const channel = { on: vi.fn(() => channel), subscribe: vi.fn(() => channel) };
    vi.spyOn(supabase, 'channel').mockReturnValue(channel as never);
    const remove = vi.spyOn(supabase, 'removeChannel').mockResolvedValue('ok');

    const { result } = renderHook(() => useCombat2ClientSession({
      enabled: true, characterId: CHARACTER, nodeId: NODE, hasLivingCreatures: true,
    }));
    await waitFor(() => expect(result.current.sessionStatus).toBe('active'));
    await waitFor(() => expect(result.current.delivery.batches).toHaveLength(1));
    expect(result.current.presentation.model).toMatchObject({ character: { hp: 9, cp: 4, mp: 7 }, lastAppliedTick: 1 });
    expect(result.current.presentation.model?.events).toHaveLength(1);
    expect(result.current.presentation.model?.telegraphs).toHaveLength(1);
    await waitFor(() => expect(result.current.equipmentDamageFlash).toEqual({ id: 'batch-1:2', inventoryId: 'inventory-1' }));
    expect(result.current.presentation.model?.events.some(event => event.message.includes('durability'))).toBe(false);
    await act(async () => { expect(await result.current.flee.flee()).toMatchObject({ status: 'fled', classification: 'already_fled' }); });
    await waitFor(() => expect(result.current.sessionStatus).toBe('exited'));
    expect(result.current.encounterId).toBeNull();
    expect(remove).toHaveBeenCalledWith(channel);
    expect(result.current.delivery.batches).toHaveLength(1);
    expect(result.current.presentation.model?.events).toHaveLength(1);
    expect(result.current.sessionStatus === 'active' ? result.current.presentation.model?.telegraphs : []).toEqual([]);
    await expect(result.current.intents.submit({ kind: 'ability', abilityKey: 'fireball', stanceKey: null, targetCreatureId: null }))
      .resolves.toMatchObject({ status: 'local_refusal', classification: 'no_session' });
    expect(rpc.mock.calls.filter(([name]) => name === 'combat_intent')).toHaveLength(0);
  });

  it('releases a completed encounter from fighter presence and cannot be restored by retained delivery state', async () => {
    vi.spyOn(supabase, 'rpc').mockImplementation((async (name: string) => {
      if (name === 'combat_enter') return { data: { ok: true, kind: 'entered', encounter_id: ENCOUNTER }, error: null };
      if (name === 'combat2_sync') return { data: {
        ok: true, kind: 'sync', latest_tick: 1, returned_through_tick: 1, has_more: false,
        encounter: { id: ENCOUNTER, status: 'ended', tick: 1, stateVersion: 2 },
        character: { id: CHARACTER, hp: 10, maxHp: 10, cp: 8, maxCp: 8, mp: 10, maxMp: 10, level: 1, xp: 0, gold: 0 },
        fighter: { id: 'fighter-1', characterId: CHARACTER, entrySeq: 1, present: false, exitState: null },
        creatures: [], effects: [], rewardClaims: [], batches: [{ id: 'batch-1', tick: 1,
          createdAt: '2026-09-22T00:00:00Z', events: [] }],
      }, error: null };
      throw new Error(`unexpected RPC ${name}`);
    }) as never);
    const channel = { on: vi.fn(() => channel), subscribe: vi.fn(() => channel) };
    vi.spyOn(supabase, 'channel').mockReturnValue(channel as never);
    const remove = vi.spyOn(supabase, 'removeChannel').mockResolvedValue('ok');
    const { result } = renderHook(() => useCombat2ClientSession({ enabled: true, controlled: true,
      characterId: CHARACTER, nodeId: NODE, hasLivingCreatures: true }));
    await waitFor(() => expect(result.current.sessionStatus).toBe('exited'));
    expect(result.current.encounterId).toBeNull();
    expect(result.current.ownsActiveCombat).toBe(false);
    expect(result.current.actionsReady).toBe(false);
    expect(result.current.presentation.model).toMatchObject({ encounterStatus: 'ended', fighterPresent: false });
    expect(remove).toHaveBeenCalledWith(channel);
  });

  it.each(['engage', 'engageAction'] as const)('keeps logging the second creature after %s reactivates the same encounter', async (action) => {
    let secondFight = false;
    const secondCreature = 'cccccccc-0000-4000-8000-000000000002';
    let syncCalls = 0;
    const rpc = vi.spyOn(supabase, 'rpc').mockImplementation((async (name: string, args: Record<string, unknown>) => {
      if (name === 'combat_enter') return { data: { ok: true, kind: 'entered', encounter_id: ENCOUNTER, entry_seq: 1 }, error: null };
      if (name === 'combat2_engage' || name === 'combat2_hostile_action') {
        secondFight = true;
        return { data: { ok: true, kind: 'queued', entry_kind: 'reentered', reactivated: true,
          encounter_id: ENCOUNTER, entry_seq: 2 }, error: null };
      }
      if (name === 'combat2_sync') {
        syncCalls += 1;
        const tick = syncCalls === 1 ? 0 : secondFight ? 2 : 1;
        const batches = Number(args._after_tick) < tick ? [{ id: `batch-${tick}`, tick,
          createdAt: `2026-12-17T22:00:0${tick}Z`, events: [{ seq: 0, kind: 'attack', amount: 2,
            actor: { type: 'character', id: CHARACTER, name: 'Tester' },
            target: { type: 'creature', id: secondCreature, name: secondFight ? 'Second Rat' : 'First Rat' } }] }] : [];
        return { data: { ok: true, kind: 'sync', latest_tick: tick,
          returned_through_tick: tick, has_more: false,
          encounter: { id: ENCOUNTER, status: secondFight ? 'active' : 'ended', tick, stateVersion: tick },
          character: { id: CHARACTER, hp: 20, maxHp: 20, cp: 10, maxCp: 10, mp: 10, maxMp: 10, level: 1, xp: 0, gold: 0 },
          fighter: { id: 'fighter', characterId: CHARACTER, entrySeq: secondFight ? 2 : 1, present: secondFight },
          creatures: [{ id: 'life-2', creatureId: secondCreature, spawnSeq: 1, name: 'Second Rat', hp: 10,
            maxHp: 10, isAlive: true, engaged: secondFight, tankFighterId: secondFight ? 'fighter' : null, pendingAction: null }],
          effects: [], rewardClaims: [], batches }, error: null };
      }
      throw new Error(`unexpected RPC ${name}`);
    }) as never);
    const channel = { on: vi.fn(() => channel), subscribe: vi.fn(() => channel) };
    vi.spyOn(supabase, 'channel').mockReturnValue(channel as never);
    vi.spyOn(supabase, 'removeChannel').mockResolvedValue('ok');
    const view = renderHook(() => useCombat2ClientSession({ enabled: true, controlled: true,
      characterId: CHARACTER, nodeId: NODE, hasLivingCreatures: true }));
    await waitFor(() => expect(view.result.current.sessionStatus).toBe('exited'));
    expect(view.result.current.presentation.model?.events.some(event => event.message.includes('First Rat'))).toBe(true);
    await act(async () => {
      if (action === 'engage') await view.result.current.entry.engage(secondCreature);
      else await view.result.current.entry.engageAction(secondCreature, 'fireball');
    });
    await waitFor(() => expect(view.result.current.actionsReady).toBe(true));
    expect(view.result.current.sessionStatus).toBe('active');
    expect(view.result.current.delivery.batches.map(batch => batch.tick)).toEqual([1, 2]);
    expect(view.result.current.presentation.model?.events.some(event => event.message.includes('Second Rat'))).toBe(true);
    expect(rpc.mock.calls.filter(([name]) => name === 'combat2_sync').map(([, args]) =>
      (args as Record<string, unknown>)._after_tick)).toEqual([2147483647, 0, 1]);
    view.unmount();
  });

  it('passes only authoritative entry identity and contains no prohibited call path', () => {
    const bridge = readFileSync('src/features/combat2/Combat2ClientSession.tsx', 'utf8');
    const entry = readFileSync('src/features/combat2/entry.ts', 'utf8');
    const session = readFileSync('src/features/combat2/useCombat2EntrySession.ts', 'utf8');
    const source = `${bridge}\n${entry}\n${session}`;
    expect(bridge).toMatch(/const enteredEncounterId = entry\.status === 'entered' \? entry\.encounterId : null/);
    expect(source).not.toMatch(/combat_intent|combat_flee|node_tick_claim|node_tick_commit/);
    expect(source).not.toMatch(/setInterval|setTimeout/);
    expect(source).not.toMatch(/\.from\([^)]*\)\.(?:insert|update|delete|upsert)\(/);
  });

  it('mounts from the authoritative roster hint under the restricted ownership gate', () => {
    const page = readFileSync('src/pages/GamePage.tsx', 'utf8');
    expect(page).toContain('useCombat2ClientSession({');
    expect(page).toContain('enabled: COMBAT2_CLIENT_ENABLED');
    expect(page).toContain('characterId: character.id');
    expect(page).toContain('nodeId: character.current_node_id');
    expect(page).toMatch(/hasLivingCreatures:\s*!ownership\.locked && rosterActionable \? creatures\.some\(\(creature\) => creature\.is_alive\) : null/);
  });
});
