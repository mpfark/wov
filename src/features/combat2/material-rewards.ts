import type { Combat2TickBatch } from './delivery';

/** Only committed, newly delivered personal salvage can refresh the material pouch. */
export function combat2MaterialRewardBetween(
  batches: readonly Combat2TickBatch[], characterId: string | null, afterTick: number, throughTick: number,
): boolean {
  return !!characterId && batches.some(batch => batch.tick > afterTick && batch.tick <= throughTick
    && batch.events.some(event => event.kind === 'salvage_reward'
      && event.actor?.type === 'character' && event.actor.id === characterId
      && typeof event.amount === 'number' && event.amount > 0));
}