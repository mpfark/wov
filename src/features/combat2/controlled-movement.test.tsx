import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMovementActions, type UseMovementActionsParams } from '@/features/world/hooks/useMovementActions';
import { guardControlledAction, MOVEMENT_UNAVAILABLE } from './controlled-actions';
import { supabase } from '@/integrations/supabase/client';
import fs from 'node:fs';

vi.mock('@/features/creatures/hooks/useCreatures', () => ({ preheatNode: vi.fn() }));
vi.mock('@/features/world/utils/visitedNodesCache', () => ({ markNodeVisited: vi.fn() }));
vi.mock('@/features/world/hooks/useServerWaymark', () => ({ useServerWaymark: () => ({ waymarkNodeId: null, refreshWaymark: async () => {} }) }));

function params() {
  const write = vi.fn().mockResolvedValue(undefined);
  const log = vi.fn();
  const node = { id: 'node', region_id: 'region', connections: [] };
  const options = {
    character: { id: 'character', user_id: 'account', name: 'Tester', current_node_id: 'node', hp: 10, mp: 100, cp: 100, str: 10, level: 10 },
    updateCharacter: write, addLogEvent: log, equipped: [], unequipped: [], equipmentBonuses: {},
    getNode: () => node, getRegion: () => ({ id: 'region' }), getNodeArea: () => null, currentNode: node,
    creatures: [], party: null, partyMembers: [], isLeader: false, inCombat: true, isDead: false,
    fleeStopCombat: vi.fn(), buffState: {}, buffSetters: {}, broadcastMove: vi.fn(),
  } as unknown as UseMovementActionsParams;
  return { options, write, log };
}

describe('controlled test movement lock', () => {
  afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear(); });

  it('revalidates a visible party against server authority instead of trusting the legacy roster',()=>{
    const page=fs.readFileSync('src/pages/GamePage.tsx','utf8');
    expect(page).toContain('checkCombat2SessionPreflight(character.id,character.current_node_id)');
    expect(page).toContain('if(current&&!allowed)ownership.lock()');
    expect(page).not.toContain('if (combat2BlocksLegacy && (party || myMembership?.is_following)) ownership.lock()');
  });
  it('shares the authoritative lifecycle across pointer, map and keyboard entry points',()=>{
    const page=fs.readFileSync('src/pages/GamePage.tsx','utf8');
    expect(page).toContain('departurePending: authoritativeDeparture.pending');
    expect(page).toContain('if (movementInputDisabled) return');
    expect(page).toContain('onMove: handleMovementInput, disabled: movementInputDisabled');
    expect(page).toContain('onNodeClick: handleMovementInput');
    expect(page).toContain('onMove={handleMovementInput} disabled={movementInputDisabled}');
  });
  it('routes ordinary movement authoritatively while active-combat teleport remains refused', async () => {
    const { options, write, log } = params();
    const flee = vi.fn();
    const depart = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMovementActions({ ...options, movementBlocked: true, authorizeCombat2Flee: flee, authorizeCombat2Depart: depart }));
    await act(async () => {
      await result.current.handleMove('other');
      await result.current.handleTeleport('other', 1);
    });
    expect(write).not.toHaveBeenCalled();
    expect(flee).not.toHaveBeenCalled();
    expect(depart).toHaveBeenCalledExactlyOnceWith('other', expect.any(String), undefined);
    expect(JSON.stringify(log.mock.calls)).toContain('cannot teleport while in combat');
    expect(JSON.stringify(log.mock.calls)).not.toContain(MOVEMENT_UNAVAILABLE);
  });

  it.each(['NE', undefined])('passes the direction from input or the origin connection (%s)', async direction => {
    const { options } = params();
    options.currentNode.connections = [{ node_id: 'other', direction: 'NE' }];
    const depart = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useMovementActions({ ...options, authorizeCombat2Depart: depart }));
    await act(async () => { await result.current.handleMove('other', direction); });
    expect(depart).toHaveBeenCalledExactlyOnceWith('other', expect.any(String), 'NE');
  });

  it('single-flights authoritative special travel and refreshes instead of writing location locally', async () => {
    const { options, write, log } = params();
    const refreshCharacter = vi.fn().mockResolvedValue(undefined);
    let finish!: (value: unknown) => void;
    const rpc = vi.spyOn(supabase, 'rpc').mockImplementation(((name: string, args: any) => {
      if (name === 'hidden_path_openings') return Promise.resolve({ data: [], error: null });
      return new Promise(resolve => { finish = (value: any) => resolve({ ...value, data: { ...value.data, request_id: args._request_id, account_id: 'account', character_id: args._character_id, travel_kind: args._kind, outcome: 'committed' } }); });
    }) as unknown as typeof supabase.rpc);
    const { result } = renderHook(() => useMovementActions({
      ...options, inCombat: false, movementBlocked: true, refreshCharacter,
      getNode: (id: string) => ({ id, name: id === 'other' ? 'Elsewhere' : 'Origin', region_id: 'region', connections: [] }),
    }));
    let first!: Promise<void>;
    act(() => {
      first = result.current.handleTeleport('other', 1);
      void result.current.handleTeleport('other', 1);
    });
    expect(rpc.mock.calls.filter(([name]) => name === 'character_special_travel')).toHaveLength(1);
    await act(async () => {
      finish({ data: { ok: true, kind: 'moved', destination_node_id: 'other', cp_cost: 1 }, error: null });
      await first;
    });
    expect(write).not.toHaveBeenCalled();
    expect(refreshCharacter).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).toContain('You teleport to Elsewhere');
  });

  it('does not announce a waymark before commit; retains exact replay after CP/node/combat state changes',async()=>{
    const {options,write,log}=params();const refresh=vi.fn();const calls:any[]=[];
    vi.spyOn(supabase,'rpc').mockImplementation(((name:string,args:any)=>{
      if(name==='hidden_path_openings')return Promise.resolve({data:[],error:null});
      calls.push(args);if(calls.length===1)return Promise.resolve({data:null,error:{message:'response lost'}});
      return Promise.resolve({data:{ok:true,kind:'already_moved',request_id:args._request_id,account_id:'account',character_id:args._character_id,
        travel_kind:args._kind,destination_node_id:args._destination_node_id,outcome:'committed',cp_cost:10,waymark_node_id:'node'},error:null});
    }) as unknown as typeof supabase.rpc);
    const {result,rerender}=renderHook(({cp,node,combat})=>useMovementActions({...options,inCombat:combat,refreshCharacter:refresh,
      character:{...options.character,cp,current_node_id:node,level:22},getNode:(id:string)=>({id,name:id,region_id:'region'})}),
      {initialProps:{cp:100,node:'node',combat:false}});
    await act(async()=>{await result.current.handleTeleport('other',10);});
    expect(result.current.waymarkNodeId).toBeNull();expect(JSON.stringify(log.mock.calls)).not.toContain('leave a hidden waymark');
    rerender({cp:0,node:'other',combat:true});await act(async()=>{await result.current.retrySpecialTravel();});
    expect(calls).toHaveLength(2);expect(calls[1]).toEqual(calls[0]);expect(write).not.toHaveBeenCalled();expect(refresh).toHaveBeenCalledOnce();
    expect(result.current.waymarkNodeId).toBeNull(); // historical replay is not a new live mark
  });

  it('discards a special-travel response after the authoritative character location changes', async () => {
    const { options, write, log } = params();
    const refreshCharacter = vi.fn();
    let finish!: (value: unknown) => void;
    vi.spyOn(supabase, 'rpc').mockImplementation(((name: string, args: any) => {
      if (name === 'hidden_path_openings') return Promise.resolve({ data: [], error: null });
      return new Promise(resolve => { finish = (value: any) => resolve({ ...value, data: { ...value.data, request_id: args._request_id, account_id: 'account', character_id: args._character_id, travel_kind: args._kind, outcome: 'committed' } }); });
    }) as unknown as typeof supabase.rpc);
    const { result, rerender } = renderHook(({ nodeId }) => useMovementActions({
      ...options, inCombat: false, movementBlocked: true, refreshCharacter,
      character: { ...options.character, current_node_id: nodeId },
      getNode: (id: string) => ({ id, name: id, region_id: 'region', connections: [] }),
    }), { initialProps: { nodeId: 'node' } });
    let pending!: Promise<void>;
    act(() => { pending = result.current.handleTeleport('other', 1); });
    rerender({ nodeId: 'new-node' });
    await act(async () => {
      finish({ data: { ok: true, kind: 'moved', destination_node_id: 'other', cp_cost: 1 }, error: null });
      await pending;
    });
    expect(write).not.toHaveBeenCalled();
    expect(refreshCharacter).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });

  it.each([true, false])('invalidates a saved flee/movement continuation (flee returned %s)', async result => {
    const { options, write } = params();
    let finish!: (value: boolean) => void;
    const flee = vi.fn(() => new Promise<boolean>(resolve => { finish = resolve; }));
    const { result: hook, rerender } = renderHook(({ blocked }) => useMovementActions({ ...options, movementBlocked: blocked, authorizeCombat2Flee: flee }), { initialProps: { blocked: false } });
    let pending!: Promise<void>;
    act(() => { pending = hook.current.handleMove('other'); });
    expect(flee).toHaveBeenCalledOnce();
    rerender({ blocked: true });
    await act(async () => { finish(result); await pending; });
    expect(write).not.toHaveBeenCalled();
  });

  it.each(['summon acceptance', 'follow initiation', 'party creation', 'party invitation'])('blocks %s through the shared callback guard', async () => {
    const action = vi.fn();
    const diagnose = vi.fn();
    let allowed = true;
    const saved = guardControlledAction(() => allowed, diagnose, action);
    allowed = false;
    await saved();
    expect(action).not.toHaveBeenCalled();
    expect(diagnose).toHaveBeenCalledWith(MOVEMENT_UNAVAILABLE);
    allowed = true;
    await saved();
    expect(action).toHaveBeenCalledOnce();
  });
});
