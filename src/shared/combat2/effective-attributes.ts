import type { SnapshotFighter } from './types';
import { calculateAC } from './rules/combat';
import { getMaxCp, getMaxHp, getMaxMp } from './rules/resources';
import { getPlayerBondAura } from './rules/player-bonds';

/**
 * Compose the temporary Bond aura onto an already equipment-composed fighter.
 * The input remains the no-Bond baseline, so repeated rounds cannot compound it.
 */
export function applyPlayerBondAuraToFighter(fighter: SnapshotFighter, level: number): SnapshotFighter {
  if (level === 0) return { ...fighter };
  const aura = getPlayerBondAura(level);
  const classKey = fighter.class ?? '';
  const hasShield = fighter.equipment.some(item => item.slot === 'off_hand' && item.weapon_tag === 'shield');
  const acDelta = calculateAC(classKey, fighter.dex + aura.dex) - calculateAC(classKey, fighter.dex);
  const hpDelta = getMaxHp(classKey, fighter.con + aura.con, fighter.level)
    - getMaxHp(classKey, fighter.con, fighter.level);
  const cpDelta = getMaxCp(fighter.level, fighter.int + aura.int) - getMaxCp(fighter.level, fighter.int);
  const mpDelta = getMaxMp(fighter.level, fighter.con + aura.con) - getMaxMp(fighter.level, fighter.con);
  return {
    ...fighter,
    str: fighter.str + aura.str,
    dex: fighter.dex + aura.dex,
    con: fighter.con + aura.con,
    int: fighter.int + aura.int,
    wis: fighter.wis + aura.wis,
    cha: fighter.cha + aura.cha,
    ac: fighter.ac + acDelta,
    max_hp: Math.min(10_000, Math.max(1, fighter.max_hp + hpDelta)),
    max_cp: Math.min(5_000, Math.max(0, fighter.max_cp + cpDelta)),
    max_mp: Math.min(5_000, Math.max(0, fighter.max_mp + mpDelta)),
  };
}

/** Clamp-only resource transition: aura appearance never fills the new capacity. */
export function clampResourcesToFighterMaxima(
  fighter: SnapshotFighter,
  resources: { hp: number; cp: number; mp: number },
): { hp: number; cp: number; mp: number } {
  return {
    hp: Math.min(resources.hp, fighter.max_hp),
    cp: Math.min(resources.cp, fighter.max_cp),
    mp: Math.min(resources.mp, fighter.max_mp),
  };
}
