/**
 * ENG-RT-001 steps 2–5 — realtime-first round display.
 *
 * Step 2: after each committed round the combat server publishes the post-commit
 * state; two seconds after the last shown round the browser resolves the next
 * round locally with the same pure engine and seeded randomness.
 * Step 3/5: the browser never waits for the server. If the server is late the
 * browser keeps playing ahead on its own heartbeat (up to MAX_LEAD rounds),
 * chaining `engine.applyTick`. Committed server rounds replace predictions; the
 * server heartbeat stays the only writer of HP, rewards and persistent state and
 * the database snapshot is the recovery authority.
 * Step 4: same-encounter players join one realtime channel. Presence elects the
 * host (lowest character id); the host broadcasts each predicted round so peers
 * show the same round at once. Without a host message a peer predicts itself.
 */
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import * as engine from '@/shared/combat2/engine';
import inventory from '@/shared/combat/inventory/active-abilities.json';
import type { GameLogEvent } from '@/features/combat/events/log-event';
import { presentPredictedRound, type Combat2PresentationModel } from './presentation';
import { ROUND_MS } from './round-pacer';

export interface PredictedRound { tick: number; events: GameLogEvent[] }
/** How many rounds the browser may run ahead of the last committed server round. */
export const MAX_LEAD = 2;

type Inv = { abilities: engine.AuthoredAbilityRecord[]; statuses: engine.AppliedStatusRow[] };

/** Pure: resolve the next round from a state, or null when it cannot. */
export function predictNextRound(snapshot: engine.EngineState): engine.ProposedTick | null {
  return predictAhead(snapshot, 1)[0] ?? null;
}

/** Pure: resolve up to `rounds` consecutive rounds by chaining engine.step + applyTick. */
export function predictAhead(snapshot: engine.EngineState, rounds: number): engine.ProposedTick[] {
  const out: engine.ProposedTick[] = [];
  const inv = inventory as unknown as Inv;
  let state = snapshot;
  try {
    for (let i = 0; i < rounds; i++) {
      const prepared = engine.prepareTick(state, inv.abilities, inv.statuses);
      if (prepared.ok === false) break;
      const proposal = engine.step(prepared.state, prepared.deps);
      out.push(proposal);
      state = engine.applyTick(prepared.state, proposal);
    }
  } catch { /* keep what resolved */ }
  return out;
}

/** Pure: the presence host is the lowest character id present. */
export function electHost(keys: string[]): string | null {
  return keys.length ? [...keys].sort()[0] : null;
}

export function useCombat2Prediction(
  model: Combat2PresentationModel | null,
  characterId: string,
  classKey?: string,
): PredictedRound | null {
  const [predicted, setPredicted] = useState<PredictedRound[]>([]);
  const shownAt = useRef<{ tick: number; at: number }>({ tick: -1, at: 0 });
  const predictedAt = useRef<Map<number, number>>(new Map());
  const received = useRef<Map<number, engine.ProposedTick['events']>>(new Map());
  const isHost = useRef(true);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const encounterId = model?.encounterStatus === 'active' ? model.encounterId : null;
  const lastTick = model?.lastAppliedTick ?? null;

  // Step 4: node channel with presence-elected host.
  useEffect(() => {
    if (!encounterId) return;
    received.current.clear();
    const ch = supabase.channel(`combat2-rounds-${encounterId}`, {
      config: { broadcast: { self: false }, presence: { key: characterId } },
    });
    ch.on('presence', { event: 'sync' }, () => {
      isHost.current = electHost(Object.keys(ch.presenceState())) === characterId;
    });
    ch.on('broadcast', { event: 'round' }, ({ payload }) => {
      const p = payload as { tick?: number; events?: engine.ProposedTick['events'] };
      if (typeof p?.tick === 'number' && Array.isArray(p.events)) received.current.set(p.tick, p.events);
    });
    ch.subscribe((status) => { if (status === 'SUBSCRIBED') void ch.track({ at: Date.now() }); });
    channelRef.current = ch;
    return () => { channelRef.current = null; void supabase.removeChannel(ch); };
  }, [encounterId, characterId]);

  useEffect(() => {
    if (!encounterId || lastTick === null) { setPredicted([]); return; }
    setPredicted(p => p.filter(r => r.tick > lastTick));
    if (shownAt.current.tick !== lastTick) {
      // A round already shown as a prediction keeps its original rhythm slot.
      shownAt.current = { tick: lastTick, at: predictedAt.current.get(lastTick) ?? Date.now() };
    }
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    void supabase.from('combat2_prediction_snapshots').select('tick, snapshot')
      .eq('encounter_id', encounterId).maybeSingle()
      .then(({ data }) => {
        if (cancelled || !data || data.tick !== lastTick) return;
        const local = predictAhead(data.snapshot as unknown as engine.EngineState, MAX_LEAD);
        local.forEach((proposal, i) => {
          if (proposal.tick !== lastTick + 1 + i) return;
          const wait = Math.max(0, shownAt.current.at + ROUND_MS * (i + 1) - Date.now());
          timers.push(setTimeout(() => {
            if (cancelled) return;
            const events = received.current.get(proposal.tick) ?? proposal.events;
            if (isHost.current && !received.current.has(proposal.tick)) {
              void channelRef.current?.send({ type: 'broadcast', event: 'round', payload: { tick: proposal.tick, events } });
            }
            predictedAt.current.set(proposal.tick, Date.now());
            if (predictedAt.current.size > 20) predictedAt.current.delete(predictedAt.current.keys().next().value);
            const round = { tick: proposal.tick, events: presentPredictedRound(proposal.tick, events, characterId, classKey) };
            setPredicted(p => [...p.filter(r => r.tick !== round.tick), round].sort((a, b) => a.tick - b.tick));
          }, wait));
        });
      });
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [encounterId, lastTick, characterId, classKey]);

  const visible = lastTick === null ? [] : predicted.filter(r => r.tick > lastTick);
  if (!visible.length) return null;
  return { tick: visible[visible.length - 1].tick, events: visible.flatMap(r => r.events) };
}
