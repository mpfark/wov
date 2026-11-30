import { describe, it, expect } from 'vitest';
import { interpretCombatTickResult, type CombatTickResponse } from '../interpretCombatTickResult';

function base(overrides: Partial<CombatTickResponse>): CombatTickResponse {
  return { events: [], creature_states: [], member_states: [], ...overrides } as CombatTickResponse;
}
const dividers = (r: ReturnType<typeof interpretCombatTickResult>) =>
  r.formattedLogMessages.filter(l => typeof l !== 'string' && l.effectType === 'tick_separator');

describe('combat round divider', () => {
  it('adds exactly one divider labelled with the round when a round has events', () => {
    const r = interpretCombatTickResult(base({
      encounter_tick: 7,
      events: [{ type: 'tick_separator' } as any, { type: 'tick_separator' } as any],
    }), 'c1', 'Hero', []);
    const d = dividers(r);
    expect(d).toHaveLength(1);
    expect((d[0] as any).message).toBe('Round 7');
  });

  it('adds no divider for an empty round', () => {
    const r = interpretCombatTickResult(base({ encounter_tick: 3 }), 'c1', 'Hero', []);
    expect(dividers(r)).toHaveLength(0);
  });
});
