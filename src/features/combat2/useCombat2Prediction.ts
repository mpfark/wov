/**
 * ENG-RT-001 step 2 — browser round prediction.
 *
 * After each committed round the combat server publishes the post-commit state.
 * Two seconds after the last shown round, the browser resolves the next round
 * locally with the same pure engine and seeded randomness, and shows it at once.
 * When the server's committed round arrives it replaces the prediction; the
 * server stays the only writer of HP, rewards and persistent state.
 */
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import * as engine from '@/shared/combat2/engine';
import inventory from '@/shared/combat/inventory/active-abilities.json';
import type { GameLogEvent } from '@/features/combat/events/log-event';
import { presentPredictedRound, type Combat2PresentationModel } from './presentation';
import { ROUND_MS } from './round-pacer';

export interface PredictedRound { tick: number; events: GameLogEvent[] }

/** Pure: resolve the next round from a published post-commit state, or null when it cannot. */
export function predictNextRound(snapshot: engine.EngineState): engine.ProposedTick | null {
  try {
    const inv = inventory as unknown as { abilities: engine.AuthoredAbilityRecord[]; statuses: engine.AppliedStatusRow[] };
    const prepared = engine.prepareTick(snapshot, inv.abilities, inv.statuses);
    if (prepared.ok === false) return null;
    return engine.step(prepared.state, prepared.deps);
  } catch {
    return null;
  }
}

export function useCombat2Prediction(
  model: Combat2PresentationModel | null,
  characterId: string,
  classKey?: string,
): PredictedRound | null {
  const [predicted, setPredicted] = useState<PredictedRound | null>(null);
  const shownAt = useRef<{ tick: number; at: number }>({ tick: -1, at: 0 });
  const predictedAt = useRef<{ tick: number; at: number }>({ tick: -1, at: 0 });
  const encounterId = model?.encounterStatus === 'active' ? model.encounterId : null;
  const lastTick = model?.lastAppliedTick ?? null;

  useEffect(() => {
    if (!encounterId || lastTick === null) { setPredicted(null); return; }
    setPredicted(p => (p && p.tick <= lastTick ? null : p));
    if (shownAt.current.tick !== lastTick) {
      // A round already shown as a prediction keeps its original rhythm slot.
      shownAt.current = { tick: lastTick, at: predictedAt.current.tick === lastTick ? predictedAt.current.at : Date.now() };
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    void supabase.from('combat2_prediction_snapshots').select('tick, snapshot')
      .eq('encounter_id', encounterId).maybeSingle()
      .then(({ data }) => {
        if (cancelled || !data || data.tick !== lastTick) return;
        const wait = Math.max(0, shownAt.current.at + ROUND_MS - Date.now());
        timer = setTimeout(() => {
          if (cancelled) return;
          const proposal = predictNextRound(data.snapshot as unknown as engine.EngineState);
          if (!proposal || proposal.tick !== lastTick + 1) return;
          predictedAt.current = { tick: proposal.tick, at: Date.now() };
          setPredicted({ tick: proposal.tick,
            events: presentPredictedRound(proposal.tick, proposal.events, characterId, classKey) });
        }, wait);
      });
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [encounterId, lastTick, characterId, classKey]);

  return predicted && lastTick !== null && predicted.tick > lastTick ? predicted : null;
}
