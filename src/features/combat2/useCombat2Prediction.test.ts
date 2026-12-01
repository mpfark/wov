import { describe, expect, it } from 'vitest';
import inventory from '@/shared/combat/inventory/active-abilities.json';
import * as engine from '@/shared/combat2/engine';
import { CLAIM } from '@/shared/combat2/__tests__/roundtrip-contract.test';
import type { NodeSnapshot } from '@/shared/combat2/types';
import { electHost, MAX_LEAD, predictAhead, predictNextRound } from './useCombat2Prediction';

function state() {
  const snapshot = structuredClone(CLAIM.snapshot) as NodeSnapshot;
  snapshot.boss_configurations = snapshot.creatures.map(creature => ({
    encounter_id: snapshot.encounter.id, node_creature_id: creature.id,
    creature_id: creature.creature_id, spawn_seq: creature.spawn_seq, boss_cast: null,
  }));
  return snapshot;
}

describe('browser round prediction (ENG-RT-001 step 2)', () => {
  it('predicts exactly the round the combat server resolves from the same state', () => {
    const inv = inventory as unknown as { abilities: engine.AuthoredAbilityRecord[]; statuses: engine.AppliedStatusRow[] };
    const prepared = engine.prepareTick(state(), inv.abilities, inv.statuses);
    if (prepared.ok === false) throw new Error(prepared.kind);
    expect(predictNextRound(state())).toEqual(engine.step(prepared.state, prepared.deps));
  });
  it('predicts nothing from an unusable state instead of guessing', () => {
    expect(predictNextRound({} as NodeSnapshot)).toBeNull();
  });
});

describe('realtime-first play (ENG-RT-001 steps 3–5)', () => {
  it('plays ahead with consecutive round numbers when the server is late', () => {
    const rounds = predictAhead(state(), MAX_LEAD);
    expect(rounds[0]).toEqual(predictNextRound(state()));
    rounds.forEach((r, i) => expect(r.tick).toBe(rounds[0].tick + i));
    expect(rounds.length).toBeLessThanOrEqual(MAX_LEAD);
  });
  it('elects the same host on every peer, and none when alone-less', () => {
    expect(electHost(['c', 'a', 'b'])).toBe('a');
    expect(electHost(['b', 'c', 'a'])).toBe('a');
    expect(electHost([])).toBeNull();
  });
});
