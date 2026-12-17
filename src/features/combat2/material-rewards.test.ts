import { describe, expect, it } from 'vitest';
import { combat2MaterialRewardBetween } from './material-rewards';
import { formatCombat2Event } from './event-message';
import { presentPredictedRound } from './presentation';
import type { Combat2SafeEvent, Combat2TickBatch } from './delivery';
const actor = { type: 'character' as const, id: 'owner', name: 'Hero' };
const target = { type: 'creature' as const, id: 'wolf', name: 'Wolf' };
const event: Combat2SafeEvent = { kind: 'salvage_reward', actor, target, amount: 1 };
const batch: Combat2TickBatch = { id: 'batch', tick: 2, createdAt: '2026-12-17T22:00:00Z', events: [event] };
describe('personal salvage feedback', () => {
  it('refreshes materials for a newly committed personal salvage award', () => {
    expect(combat2MaterialRewardBetween([batch], 'owner', 1, 2)).toBe(true);
  });
  it('does not refresh for old, future, another recipient, absent or zero awards', () => {
    expect(combat2MaterialRewardBetween([batch], 'owner', 2, 3)).toBe(false);
    expect(combat2MaterialRewardBetween([batch], 'owner', 0, 1)).toBe(false);
    expect(combat2MaterialRewardBetween([batch], 'other', 1, 2)).toBe(false);
    expect(combat2MaterialRewardBetween([batch], null, 1, 2)).toBe(false);
    expect(combat2MaterialRewardBetween([{ ...batch, events: [{ ...event, amount: 0 }] }], 'owner', 1, 2)).toBe(false);
  });
  it('shows personal salvage and never implies another character’s award is yours', () => {
    expect(formatCombat2Event(event, { characterId: 'owner' })).toBe('You gain 1 salvage.');
    expect(formatCombat2Event(event, { characterId: 'other' })).toBeNull();
  });
  it('includes salvage in the same victory line without a duplicate', () => {
    const lines = presentPredictedRound(2, [
      { kind: 'creature_died', actor: target, meta: { killedBy: 'owner' } },
      { kind: 'xp_reward', actor, target, amount: 17 }, event,
    ], 'owner');
    expect(lines.map(line => line.message)).toEqual(['You killed Wolf and gained 17 XP and 1 salvage.']);
  });
});