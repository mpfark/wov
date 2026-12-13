/**
 * resources.ts — HP/CP/MP cap & regen formulas.
 *
 * CANONICAL OWNER for: getMaxHp, getMaxCp, getMaxMp, getEffectiveMax*, regen helpers.
 * ENG-ATTR-003: raw INT owns Max CP, raw WIS owns CP regen, raw CON owns MP.
 *
 * SQL MIRROR: creation, character resource synchronization and settlement must
 * use the same numbers at the separately authorized ENG-ATTR-003 cutover.
 */

import { CLASS_BASE_HP } from './classes.ts';

/** Max HP = base class HP + CON + (level-1)*5. Gear is layered on below. */
export function getMaxHp(charClass: string, con: number, level: number): number {
  const baseHP = CLASS_BASE_HP[charClass] || 18;
  return Math.floor(baseHP + con + (level - 1) * 5);
}

/** Max Concentration Points — level capacity plus effective INT. */
export function getMaxCp(level: number, int: number = 10): number {
  return Math.floor(40 + (level - 1) * 4 + Math.max(0, int));
}

/** Max Movement Points (stamina) — level capacity plus effective CON. */
export function getMaxMp(level: number, con: number = 10): number {
  return Math.floor(100 + 5 * Math.max(0, con) + (level - 1) * 2);
}

/** Gear-effective max HP: base HP using (CON + gear CON) plus flat HP gear. */
export function getEffectiveMaxHp(
  charClass: string,
  baseCon: number,
  level: number,
  equipmentBonuses: Record<string, number>,
): number {
  return getMaxHp(charClass, baseCon + (equipmentBonuses.con || 0), level) + (equipmentBonuses.hp || 0);
}

/** Gear-effective max CP from effective INT; WIS has no capacity contribution. */
export function getEffectiveMaxCp(
  level: number,
  int: number,
  equipmentBonuses: Record<string, number>,
): number {
  return getMaxCp(level, int + (equipmentBonuses.int || 0));
}

/** Gear-effective max MP from effective CON; DEX has no stamina contribution. */
export function getEffectiveMaxMp(level: number, con: number, equipmentBonuses: Record<string, number>): number {
  return getMaxMp(level, con + (equipmentBonuses.con || 0));
}

/** Generic stat → per-tick regen amount. Used for HP regen via CON. */
export function getStatRegen(stat: number): number {
  return 2 + Math.floor(Math.sqrt(Math.max(0, stat - 10)));
}

/** CP regen per four-second opportunity — raw WIS with diminishing returns. */
export function getCpRegen(wis: number): number {
  return 2 + Math.floor(Math.sqrt(Math.max(0, wis - 10)));
}

/** Base MP regeneration rate from raw CON. Settlement applies its existing cadence. */
export function getMpRegenRate(con: number = 10): number {
  return Math.round((5 + 0.25 * Math.max(0, con)) * 0.67);
}

/** ENG-ATTR-003 WIS learning speed; approaches 2 without a hard cap. */
export function getWisLearningMultiplier(wis: number): number {
  const effectiveWis = Math.max(0, wis);
  return 1 + effectiveWis / (effectiveWis + 50);
}

// ── Milestone Regen Track (Level 20+) ───────────────────────────

export function getMilestoneHpRegen(level: number): number {
  if (level >= 40) return 10;
  if (level >= 35) return 8;
  if (level >= 30) return 6;
  if (level >= 25) return 4;
  if (level >= 20) return 2;
  return 0;
}

export function getMilestoneCpRegen(level: number): number {
  if (level >= 40) return 5;
  if (level >= 35) return 4;
  if (level >= 30) return 3;
  if (level >= 25) return 2;
  if (level >= 20) return 1;
  return 0;
}
