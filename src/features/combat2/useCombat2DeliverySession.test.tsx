import { startCombat2Recording, recoverableCombat2Recording, clearCombat2Recording } from './diagnostics';
import { readFileSync } from 'node:fs';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Combat2DeliveryError,
  type Combat2DeliveryClient,
  type Combat2DeliveryOptions,
  type Combat2RealtimeChannel,
  type Combat2SyncResult,
} from './delivery';
import {
  useCombat2DeliverySession,
  type Combat2DeliveryController,
  type Combat2DeliveryControllerFactory,
} from './useCombat2DeliverySession';

const CHARACTER = 'aaaaaaaa-0000-4000-8000-000000000001';
const ENCOUNTER = 'bbbbbbbb-0000-4000-8000-000000000001';
const ENCOUNTER_2 = 'bbbbbbbb-0000-4000-8000-000000000002';
const unusedClient = { rpc: vi.fn(), channel: vi.fn(), removeChannel: vi.fn() };

function sync(ticks: number[], encounterId = ENCOUNTER): Combat2SyncResult {
  const latest = ticks.at(-1) ?? 0;
  return {
    ok: true, kind: 'sync', latest_tick: latest, returned_through_tick: latest, has_more: false,
    encounter: { id: encounterId, status: 'active', tick: latest, stateVersion: latest },
    character: { hp: 10 }, fighter: { present: true }, creatures: [], effects: [], rewardClaims: [],
    batches: ticks.map((tick) => ({ id: `${encounterId}-${tick}`, tick, createdAt: '2026-09-01T00:00:00Z', events: [] })),
  };
}

function controllers() {
  const options: Combat2DeliveryOptions[] = [];
  const instances: Array<Combat2DeliveryController & { stop: ReturnType<typeof vi.fn> }> = [];
  const factory: Combat2DeliveryControllerFactory = vi.fn((value) => {
    options.push(value);
    const controller = { lastAppliedTick: 0, start: vi.fn(async () => sync([])), stop: vi.fn() };
    instances.push(controller);
    return controller;
  });
  return { factory, options, instances };
}

describe('useCombat2DeliverySession dormant integration', () => {
  it.each([
    { enabled: false, characterId: CHARACTER, encounterId: ENCOUNTER, status: 'disabled' },
    { enabled: true, characterId: null, encounterId: ENCOUNTER, status: 'idle' },
    { enabled: true, characterId: CHARACTER, encounterId: null, status: 'idle' },
  ] as const)('performs zero work for $status inputs', ({ status, ...inputs }) => {
    const c = controllers();
    const { result } = renderHook(() => useCombat2DeliverySession({ ...inputs, client: unusedClient, createController: c.factory }));
    expect(result.current.status).toBe(status);
    expect(c.factory).not.toHaveBeenCalled();
  });

  it('accepts only the entry session authoritative encounter id at the application seam', () => {
    const page = readFileSync('src/pages/GamePage.tsx', 'utf8');
    const bridge = readFileSync('src/features/combat2/Combat2ClientSession.tsx', 'utf8');
    expect(page).toContain('useCombat2ClientSession({');
    expect(bridge).toMatch(/const enteredEncounterId = entry\.status === 'entered' \? entry\.encounterId : null/);
    expect(bridge).not.toContain('legacy');
  });

  it('contains no browser timer, write, worker, action, or legacy-combat call path', () => {
    const source = [
      readFileSync('src/features/combat2/delivery.ts', 'utf8'),
      readFileSync('src/features/combat2/useCombat2DeliverySession.ts', 'utf8'),
      readFileSync('src/pages/GameRoute.tsx', 'utf8'),
    ].join('\n');
    // delivery.ts may hold one read-only sync safety-net interval; nothing may drive ticks.
    expect(source.replace(/this\.poll = setInterval\(|ReturnType<typeof setInterval>/g, '')).not.toMatch(/setInterval|setTimeout/);
    expect(source).not.toMatch(/\.rpc\(['"](?:combat_enter|combat_intent|combat_flee|node_tick_claim|node_tick_commit)/);
    expect(source).not.toMatch(/\.from\([^)]*\)\.(?:insert|update|delete|upsert)\(/);
    expect(source).not.toContain('combat2-tick-once');
    expect(source).not.toContain('combat2-dispatch-once');
  });
});

describe('useCombat2DeliverySession active lifecycle', () => {
  it('delivers all final rounds before a terminal re-entry snapshot can detach delivery', async () => {
    const c = controllers();
    const view = renderHook(({ entrySeq }) => useCombat2DeliverySession({ enabled: true,
      characterId: CHARACTER, encounterId: ENCOUNTER, entrySeq, client: unusedClient, createController: c.factory }),
      { initialProps: { entrySeq: 1 } });
    await waitFor(() => expect(c.options).toHaveLength(1));
    act(() => c.options[0].onSync?.(sync([1])));
    view.rerender({ entrySeq: 2 });
    await waitFor(() => expect(c.options).toHaveLength(2));
    const terminal = sync([2, 3]);
    terminal.encounter.status = 'ended';
    terminal.fighter = { present: false };
    terminal.batches[0].createdAt = '2026-12-17T22:00:02Z';
    terminal.batches[1].createdAt = '2026-12-17T22:00:04Z';
    act(() => c.options[1].onSync?.(terminal));
    expect(view.result.current.batches.map(batch => batch.tick)).toEqual([1, 2, 3]);
    expect(view.result.current.snapshot?.encounter.status).toBe('ended');
    view.unmount();
  });
  it('rejects an old attachment callback after the same encounter is reactivated', async () => {
    const c = controllers();
    const view = renderHook(({ entrySeq }) => useCombat2DeliverySession({ enabled: true,
      characterId: CHARACTER, encounterId: ENCOUNTER, entrySeq, client: unusedClient, createController: c.factory }),
      { initialProps: { entrySeq: 1 } });
    await waitFor(() => expect(c.options).toHaveLength(1));
    act(() => c.options[0].onSync?.(sync([1])));
    view.rerender({ entrySeq: 2 });
    await waitFor(() => expect(c.options).toHaveLength(2));
    expect(c.options[1].initialTick).toBe(1);
    act(() => c.options[0].onSync?.(sync([2])));
    expect(view.result.current.snapshot).toBeNull();
    act(() => c.options[1].onSync?.(sync([2])));
    expect(view.result.current.batches.map(batch => batch.tick)).toEqual([1, 2]);
    view.unmount();
  });
  it('exposes authoritative snapshots and ordered, deduplicated batches', async () => {
    const c = controllers();
    const { result } = renderHook(() => useCombat2DeliverySession({ enabled: true, characterId: CHARACTER, encounterId: ENCOUNTER, client: unusedClient, createController: c.factory }));
    await waitFor(() => expect(c.options).toHaveLength(1));
    vi.useFakeTimers();
    try {
      act(() => c.options[0].onSync?.(sync([1, 2])));
      // A sync carrying two rounds shows them one at a time on the 2 s rhythm.
      expect(result.current.batches.map((batch) => batch.tick)).toEqual([1]);
      act(() => { vi.advanceTimersByTime(2000); });
      expect(result.current.batches.map((batch) => batch.tick)).toEqual([1, 2]);
      act(() => c.options[0].onSync?.(sync([2, 3])));
      act(() => { vi.advanceTimersByTime(2000); });
      act(() => { vi.advanceTimersByTime(2000); });
    } finally { vi.useRealTimers(); }
    expect(result.current.status).toBe('live');
    expect(result.current.lastAppliedTick).toBe(3);
    expect(result.current.batches.map((batch) => batch.tick)).toEqual([1, 2, 3]);
    expect(result.current.snapshot?.encounter.id).toBe(ENCOUNTER);
  });

  it('starts a mounted visit without old rounds, then accepts newly committed rounds', async () => {
    const current = sync([]);
    current.latest_tick = 8;
    current.returned_through_tick = 8;
    current.encounter = { ...current.encounter, tick: 8, stateVersion: 8 };
    const next = sync([9]);
    const responses = [current, current, next];
    let notice: ((payload: { new?: unknown }) => void) | undefined;
    const channel: Combat2RealtimeChannel = {
      on: vi.fn((_type, _filter, callback) => { notice = callback; return channel; }),
      subscribe: vi.fn(() => channel),
    };
    const rpc = vi.fn(async (
      _name: 'combat2_sync',
      _args: { _character_id: string; _encounter_id: string; _after_tick: number; _limit: number },
    ) => ({ data: responses.shift(), error: null }));
    const client = { rpc, channel: vi.fn(() => channel), removeChannel: vi.fn() } as unknown as Combat2DeliveryClient;
    const view = renderHook(() => useCombat2DeliverySession({
      enabled: true, characterId: CHARACTER, encounterId: ENCOUNTER, client,
    }));
    await waitFor(() => expect(view.result.current.lastAppliedTick).toBe(8));
    expect(view.result.current.batches).toEqual([]);
    expect(rpc.mock.calls.map(call => (call[1] as unknown as { _after_tick: number })._after_tick)).toEqual([2147483647, 8]);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    act(() => notice?.({ new: { encounter_id: ENCOUNTER, tick: 9 } }));
    await waitFor(() => expect(view.result.current.batches.map(batch => batch.tick)).toEqual([9]), { timeout: 3000 });
    expect(view.result.current.lastAppliedTick).toBe(9);
    view.unmount();
  });

  it('unsubscribes and resets safely when the encounter changes', async () => {
    const c = controllers();
    const { result, rerender } = renderHook(({ encounterId }) => useCombat2DeliverySession({ enabled: true, characterId: CHARACTER, encounterId, client: unusedClient, createController: c.factory }), { initialProps: { encounterId: ENCOUNTER } });
    await waitFor(() => expect(c.instances).toHaveLength(1));
    act(() => c.options[0].onSync?.(sync([1])));
    rerender({ encounterId: ENCOUNTER_2 });
    await waitFor(() => expect(c.instances).toHaveLength(2));
    expect(c.instances[0].stop).toHaveBeenCalledOnce();
    expect(result.current.lastAppliedTick).toBe(0);
    act(() => c.options[0].onSync?.(sync([2])));
    expect(result.current.snapshot).toBeNull();
  });

  it('stops on logout/unmount and ignores late results', async () => {
    const c = controllers();
    const { result, rerender, unmount } = renderHook(({ characterId }) => useCombat2DeliverySession({ enabled: true, characterId, encounterId: ENCOUNTER, client: unusedClient, createController: c.factory }), { initialProps: { characterId: CHARACTER as string | null } });
    await waitFor(() => expect(c.instances).toHaveLength(1));
    rerender({ characterId: null });
    expect(result.current.status).toBe('idle');
    expect(c.instances[0].stop).toHaveBeenCalledOnce();
    act(() => c.options[0].onSync?.(sync([1])));
    expect(result.current.snapshot).toBeNull();
    unmount();
  });

  it.each([
    [new Combat2DeliveryError('refused', 'unauthorized'), 'refused'],
    [new Combat2DeliveryError('gap', 'gap detected'), 'gap'],
    [new Combat2DeliveryError('error', 'transport failed'), 'error'],
  ] as const)('surfaces %s without retry loops', async (failure, status) => {
    const factory: Combat2DeliveryControllerFactory = vi.fn((options) => ({
      lastAppliedTick: 0,
      start: vi.fn(async () => { options.onError?.(failure); throw failure; }),
      stop: vi.fn(),
    }));
    const { result } = renderHook(() => useCombat2DeliverySession({ enabled: true, characterId: CHARACTER, encounterId: ENCOUNTER, client: unusedClient, createController: factory }));
    await waitFor(() => expect(result.current.status).toBe(status));
    expect(factory).toHaveBeenCalledOnce();
  });
});

 it('records received resources with snapshot tick/version distinct from paged delivery cursor', async () => {
   startCombat2Recording(CHARACTER,'node',ENCOUNTER);
   try {
     const c = controllers();
     const view = renderHook(() => useCombat2DeliverySession({ enabled:true,characterId:CHARACTER,encounterId:ENCOUNTER,client:unusedClient,createController:c.factory }));
     await waitFor(() => expect(c.options).toHaveLength(1));
     const received = sync([2]); received.encounter = { ...received.encounter,tick:5,stateVersion:8 };
     received.character = {hp:9,maxHp:20,cp:30,maxCp:100,mp:40,maxMp:100};
     received.creatures = [{id:'projection',creatureId:'creature',spawnSeq:2,hp:7,maxHp:80}];
     act(() => c.options[0].onSync?.(received));
     expect(recoverableCombat2Recording()?.resourceSnapshots?.at(-1)).toMatchObject({
       side:'client',layer:'client_received',source:'combat2_sync',tick:5,cursor:2,stateVersion:8,
       player:{hp:9,cp:30,mp:40},creatures:[{id:'creature',projectionId:'projection',spawnSeq:2,hp:7,maxHp:80}],
     });
     expect(view.result.current.lastAppliedTick).toBe(2);
     expect(unusedClient.rpc).not.toHaveBeenCalled(); view.unmount();
   } finally { clearCombat2Recording(); }
 });
