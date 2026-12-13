import type { Combat2TickBatch } from './delivery';

export interface Combat2EquipmentDamageFlash {
  id: string;
  inventoryId: string;
}

export interface Combat2EquipmentDamageResult {
  flash: Combat2EquipmentDamageFlash | null;
  durabilityCommitted: boolean;
}

/** Select only newly committed wear for this character; never infer item damage from inventory state. */
export function combat2EquipmentDamageBetween(
  batches: readonly Combat2TickBatch[],
  characterId: string | null,
  afterTick: number,
  throughTick: number,
): Combat2EquipmentDamageResult {
  let flash: Combat2EquipmentDamageFlash | null = null;
  let durabilityCommitted = false;
  const newlyApplied = batches.filter(batch => batch.tick > afterTick && batch.tick <= throughTick)
    .sort((a, b) => a.tick - b.tick);
  for (const batch of newlyApplied) {
    batch.events.forEach((event, index) => {
      if (event.kind !== 'durability_lost' && event.kind !== 'equipment_broken') return;
      durabilityCommitted = true;
      if (event.actor?.type !== 'character' || event.actor.id !== characterId
        || typeof event.meta?.inventoryId !== 'string' || !event.meta.inventoryId) return;
      flash = {
        id: `${batch.id}:${typeof event.seq === 'number' ? event.seq : index}`,
        inventoryId: event.meta.inventoryId,
      };
    });
  }
  return { flash, durabilityCommitted };
}
