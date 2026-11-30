/**
 * economy.ts — Vendor / gold / encumbrance / teleport-cost formulas.
 *
 * CANONICAL OWNER for: CHA price multipliers, CHA gold multiplier,
 * carry capacity / bag weight / move cost, teleport CP cost.
 */


// ── CHA → vendor & gold ─────────────────────────────────────────

export function getChaSellMultiplier(cha: number): number {
  // ENG-ATTR-002: 40% + 1% per CHA point, max 80%.
  return Math.min(0.8, 0.4 + Math.max(0, cha) * 0.01);
}

export function getChaBuyDiscount(cha: number): number {
  return Math.min(0.10, Math.max(0, cha) * 0.002);
}

/** CHA → Bonus gold from humanoid kills: 0.5% per CHA point, capped at +25% */
export function getChaGoldMultiplier(cha: number): number {
  return 1 + Math.min(0.25, Math.max(0, cha) * 0.005);
}

// ── Encumbrance ──────────────────────────────────────────────────

export function getCarryCapacity(str: number): number {
  return Math.max(Math.floor(str + 2), 10);
}

/** Calculate weighted bag size: equipment = 1 slot, consumables = 1/3 slot */
export function getBagWeight(bagItems: { item: { item_type: string } }[]): number {
  let weight = 0;
  for (const i of bagItems) {
    weight += i.item.item_type === 'consumable' ? 1 / 3 : 1;
  }
  return Math.ceil(weight);
}

export function getMoveCost(bagWeight: number, str: number): number {
  const capacity = getCarryCapacity(str);
  const itemsOver = Math.max(0, bagWeight - capacity);
  // Movement cost halved: base 5 MP, +3 MP per weight unit over capacity.
  return 5 + itemsOver * 3;
}

// ── Teleport CP cost (shared between teleport & summon) ─────────

export function calculateTeleportCpCost(
  fromRegionMinLevel: number | undefined,
  toRegionMinLevel: number,
  sameRegion: boolean,
): number {
  if (fromRegionMinLevel === undefined) return 15;
  if (sameRegion) return 10;
  const levelDiff = Math.abs(toRegionMinLevel - fromRegionMinLevel);
  return Math.min(10 + levelDiff * 2, 30);
}
