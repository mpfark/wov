/**
 * resources.ts — HP/CP/MP cap & regen formulas.
 *
 * CANONICAL OWNER for: getMaxHp, getMaxCp, getMaxMp, getEffectiveMax*, regen helpers.
 *
 * SQL MIRROR: `public.sync_character_resources()` mirrors getMaxHp/Cp/Mp
 * in PL/pgSQL. If you change the numbers here, also update that RPC.
 */

import { CLASS_BASE_HP } from './classes.ts';

/** Max HP = base class HP + CON + (level-1)*5 (ENG-ATTR-002, raw attribute).
 *  Returns the BASE max — gear bonuses are layered on by `getEffectiveMaxHp`. */
export function getMaxHp(charClass: string, con: number, level: number): number {
  const baseHP = CLASS_BASE_HP[charClass] || 18;
  return Math.floor(baseHP + con + (level - 1) * 5);
}

/** Max Concentration Points — INT and WIS contribute equally. */
export function getMaxCp(level: number, int: number = 10, wis: number = 10): number {
  return Math.floor(30 + (level - 1) * 3 + Math.max(0, int) + Math.max(0, wis));
}

/** Max Movement Points (stamina) */
export function getMaxMp(level: number, dex: number = 10): number {
  return Math.floor(100 + 5 * Math.max(0, dex) + (level - 1) * 2);
}

/** Gear-effective max HP: base HP using (CON + gear CON) plus flat hp gear bonus. */
export function getEffectiveMaxHp(
  charClass: string,
  baseCon: number,
  level: number,
  equipmentBonuses: Record<string, number>,
): number {
  return getMaxHp(charClass, baseCon + (equipmentBonuses.con || 0), level) + (equipmentBonuses.hp || 0);
}

/** Gear-effective max CP from effective INT and WIS. */
export function getEffectiveMaxCp(
  level: number,
  int: number,
  wis: number,
  equipmentBonuses: Record<string, number>,
): number {
  return getMaxCp(level, int + (equipmentBonuses.int || 0), wis + (equipmentBonuses.wis || 0));
}

export function getEffectiveMaxMp(level: number, dex: number, equipmentBonuses: Record<string, number>): number {
  return getMaxMp(level, dex + (equipmentBonuses.dex || 0));
}

/** Generic stat → per-tick regen amount. Used for HP regen via CON. */
export function getStatRegen(stat: number): number {
  return 2 + Math.floor(Math.sqrt(Math.max(0, stat - 10)));
}

/** CP regen per tick — scales with WIS only.
 *  Numerically identical to `getStatRegen(wis)` today, exposed under a
 *  dedicated name so HP-vs-CP balance can diverge later without surprise. */
export function getCpRegen(wis: number): number {
  return 2 + Math.floor(Math.sqrt(Math.max(0, wis - 10)));
}

export function getMpRegenRate(dex: number = 10): number {
  return Math.round((5 + 0.25 * Math.max(0, dex)) * 0.67);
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
