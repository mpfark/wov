import { describe, expect, it } from 'vitest';
import type { Combat2TickBatch } from './delivery';
import { combat2EquipmentDamageBetween } from './equipment-damage';

const CHARACTER = 'character-1';

function wear(batchId: string, tick: number, inventoryId = 'inventory-1', actorId = CHARACTER): Combat2TickBatch {
  return { id: batchId, tick, createdAt: '2026-12-13T23:00:00Z', events: [{
    seq: 4, kind: 'durability_lost', actor: { type: 'character', id: actorId, name: 'Tester' },
    amount: 1, meta: { inventoryId, durabilityAfter: 99 },
  }] };
}

describe('Combat2 equipment damage feedback', () => {
  it('gives repeated wear on the same item a new one-shot identity in the next round', () => {
    const first = combat2EquipmentDamageBetween([wear('batch-1', 1)], CHARACTER, 0, 1);
    const second = combat2EquipmentDamageBetween([wear('batch-1', 1), wear('batch-2', 2)], CHARACTER, 1, 2);
    expect(first).toEqual({ flash: { id: 'batch-1:4', inventoryId: 'inventory-1' }, durabilityCommitted: true });
    expect(second).toEqual({ flash: { id: 'batch-2:4', inventoryId: 'inventory-1' }, durabilityCommitted: true });
    expect(second.flash?.id).not.toBe(first.flash?.id);
  });

  it('does not flash another character\'s item or replay an earlier round', () => {
    expect(combat2EquipmentDamageBetween([wear('batch-1', 1, 'inventory-2', 'character-2')], CHARACTER, 0, 1))
      .toEqual({ flash: null, durabilityCommitted: true });
    expect(combat2EquipmentDamageBetween([wear('batch-1', 1)], CHARACTER, 1, 1))
      .toEqual({ flash: null, durabilityCommitted: false });
  });
});
