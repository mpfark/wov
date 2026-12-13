/**
 * statContributions.ts — player-facing effects of the six raw attributes.
 * ENG-ATTR-003 keeps class-specific offense separate from universal functions.
 */

import {
  getStatRegen,
  getCpRegen,
  getMpRegenRate,
  getMaxCp,
  getMaxMp,
  getDexCritBonus,
  getChaBuyDiscount,
  getChaSellMultiplier,
  getCarryCapacity,
  calculateAC,
  getWisLearningMultiplier,
} from '@/lib/game-data';

export type StatKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';

interface StatEffect {
  label: string;
  value: (effective: number, level: number) => string;
}

const dash = '–';
const fmtPlus = (n: number) => (n > 0 ? `+${n}` : dash);
const fmtPct = (n: number) => (n > 0 ? `${Math.round(n * 100)}%` : dash);
const fmtRegen = (n: number) => `+${n}/tick`;
const fmtCritRange = (bonus: number) => {
  const lo = 20 - bonus;
  return bonus > 0 ? `${lo}–20` : '20';
};

export const STAT_CONTRIBUTIONS: Record<StatKey, {
  full: string;
  short: string;
  effects: StatEffect[];
}> = {
  str: {
    full: 'Strength',
    short: 'Warrior and Templar attacks, carrying capacity',
    effects: [
      { label: 'Carry Capacity', value: e => `${getCarryCapacity(e)}` },
    ],
  },
  dex: {
    full: 'Dexterity',
    short: 'Ranger and Assassin attacks, Armor Class, critical hit chance',
    effects: [
      { label: 'AC contribution', value: e => fmtPlus(calculateAC('classless', e) - calculateAC('classless', 0)) },
      { label: 'Crit Range', value: e => fmtCritRange(getDexCritBonus(e)) },
    ],
  },
  con: {
    full: 'Constitution',
    short: 'HP and regeneration, Movement Points, defensive abilities',
    effects: [
      { label: 'HP Regen', value: e => fmtRegen(getStatRegen(e)) },
      { label: 'Max Stamina', value: (e, lvl) => `${getMaxMp(lvl, e)}` },
      { label: 'Stamina Regen', value: e => fmtRegen(getMpRegenRate(e)) },
    ],
  },
  int: {
    full: 'Intelligence',
    short: 'Wizard, Healer and Bard scaling, Concentration pool',
    effects: [
      { label: 'Max CP contribution', value: (e, lvl) => `${getMaxCp(lvl, e) - getMaxCp(lvl, 10)}` },
    ],
  },
  wis: {
    full: 'Wisdom',
    short: 'CP regeneration and Creature Familiarity learning speed',
    effects: [
      { label: 'CP Regen', value: e => fmtRegen(getCpRegen(e)) },
      { label: 'Learning bonus', value: e => fmtPct(getWisLearningMultiplier(e) - 1) },
    ],
  },
  cha: {
    full: 'Charisma',
    short: 'Vendor prices and humanoid gold; future relationships',
    effects: [
      { label: 'Buy Discount', value: e => {
        const v = getChaBuyDiscount(e);
        return v > 0 ? `−${Math.round(v * 100)}%` : dash;
      } },
      { label: 'Sell Bonus', value: e => {
        const pct = Math.round(((getChaSellMultiplier(e) - 1) / 0.05) * 5);
        return pct > 0 ? `+${pct}%` : dash;
      } },
    ],
  },
};

// Development-only drift guard for the displayed universal contributions.
if (import.meta.env.DEV) {
  try {
    const probes: Array<[string, () => number]> = [
      ['STR → carry capacity', () => getCarryCapacity(20)],
      ['CON → HP regen', () => getStatRegen(20)],
      ['CON → MP regen', () => getMpRegenRate(20)],
      ['CON → Max MP', () => getMaxMp(10, 20)],
      ['INT → Max CP', () => getMaxCp(10, 20)],
      ['WIS → CP regen', () => getCpRegen(20)],
      ['WIS → learning', () => getWisLearningMultiplier(20)],
      ['DEX → AC', () => calculateAC('classless', 20)],
      ['DEX → Crit bonus', () => getDexCritBonus(20)],
      ['CHA → Buy discount', () => getChaBuyDiscount(20)],
      ['CHA → Sell mult', () => getChaSellMultiplier(20)],
    ];
    for (const [name, fn] of probes) {
      const v = fn();
      if (typeof v !== 'number' || Number.isNaN(v) || v < 0) {
        // eslint-disable-next-line no-console
        console.error(`[statContributions] Drift detected: "${name}" returned ${v}.`);
      }
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[statContributions] Probe threw — a referenced formula may have been removed:', err);
  }
}
