/**
 * formula-parity.test.ts — Snapshot guard against drift between the canonical
 * formula modules and any future re-introduction of duplicated math.
 *
 * If a value here changes, you have made a balance change — update the
 * expected number deliberately, and check that:
 *   1. `public.sync_character_resources()` SQL mirror still matches HP/CP/MP,
 *   2. The reward/combat edge functions still produce the intended numbers.
 *
 * Coverage:
 *   - HP / CP / MP base caps and gear-effective caps
 *   - AC and gear-effective AC
 *   - Anti-crit, shield block, hit quality
 *   - Both XP penalty curves (solo + party) and creature XP base
 *   - Item stat budget at representative rarities/levels
 *   - Creature stat generation at representative rarities/levels
 *   - Cross-check that the legacy barrel (`@/lib/game-data`) re-exports
 *     identical values to the canonical modules — guards against a future
 *     drift if anyone accidentally re-defines a formula in the barrel.
 */
import { describe, it, expect } from 'vitest';

// Canonical sources
import {
  getMaxHp, getMaxCp, getMaxMp,
  getEffectiveMaxHp, getEffectiveMaxCp, getEffectiveMaxMp,
} from '@/shared/formulas/resources';
import {
  calculateAC, getEffectiveAC,
  getWisAntiCrit, getShieldBlockChance, getShieldBlockAmount,
  getHitQuality, HIT_QUALITY_MULT,
  getRarityDieBonus, getWeaponDieForItem,
} from '@/shared/formulas/combat';
import {
  getXpPenalty,
  getCreatureXp, getXpForLevel,
} from '@/shared/formulas/xp';
import { getItemStatBudget } from '@/shared/formulas/items';
import { generateCreatureStats } from '@/shared/formulas/creatures';

// Barrel (must match canonical)
import * as gameData from '@/lib/game-data';

describe('Resource caps — fixed snapshots (ENG-ATTR-002 raw attributes)', () => {
  it('HP = class base + CON + 5 per level', () => {
    expect(getMaxHp('warrior', 10, 1)).toBe(34);
    expect(getMaxHp('warrior', 14, 10)).toBe(83); // 24 + 14 + 45
    expect(getMaxHp('wizard', 10, 20)).toBe(121);
    expect(getMaxHp('assassin', 12, 5)).toBe(48); // 16 + 12 + 20
  });
  it('CP = 30 + 3 per level + INT + WIS', () => {
    expect(getMaxCp(1, 10, 10)).toBe(50);
    expect(getMaxCp(10, 14, 14)).toBe(85);
    expect(getMaxCp(20, 16, 16)).toBe(119);
    expect(getMaxCp(1, 14, 10)).toBe(54);
    expect(getMaxCp(1, 10, 14)).toBe(54);
    expect(getMaxCp(1, 4, 8)).toBe(42);
  });
  it('MP = 100 + 5 x DEX + 2 per level', () => {
    expect(getMaxMp(1, 10)).toBe(150);
    expect(getMaxMp(10, 16)).toBe(198);
    expect(getMaxMp(20, 18)).toBe(228);
  });
  it('Gear-effective caps add bonuses', () => {
    expect(getEffectiveMaxHp('warrior', 10, 5, { hp: 5 })).toBe(getMaxHp('warrior', 10, 5) + 5);
    expect(getEffectiveMaxCp(5, 10, 10, { int: 4, wis: 4 })).toBe(getMaxCp(5, 10, 10) + 8);
    expect(getEffectiveMaxMp(5, 10, { dex: 4 })).toBe(getMaxMp(5, 10) + 20);
  });
});

describe('AC — fixed snapshots (class AC + DEX / 2)', () => {
  it('Base', () => {
    expect(calculateAC('warrior', 10)).toBe(17);
    expect(calculateAC('wizard', 14)).toBe(16);
    expect(calculateAC('assassin', 16)).toBe(18);
  });
  it('Effective with shield', () => {
    expect(getEffectiveAC('warrior', 10, { ac: 2 }, true)).toBe(20); // 17 + 2 + 1
    expect(getEffectiveAC('wizard', 14, {}, false)).toBe(16);
  });
});

describe('Anti-crit & shield block — fixed snapshots', () => {
  it('Anti-crit = WIS / 2 percent, capped at 15%', () => {
    expect(getWisAntiCrit(10)).toBeCloseTo(0.05, 6);
    expect(getWisAntiCrit(20)).toBeCloseTo(0.10, 6);
    expect(getWisAntiCrit(999)).toBeCloseTo(0.15, 6);
  });
  it('Shield block chance = 5% + DEX / 2 percent, max 25%', () => {
    expect(getShieldBlockChance(10)).toBeCloseTo(0.10, 6);
    expect(getShieldBlockChance(20)).toBeCloseTo(0.15, 6);
    expect(getShieldBlockChance(80)).toBeCloseTo(0.25, 6);
  });
  it('Shield block amount = 11 + STR / 4', () => {
    expect(getShieldBlockAmount(10)).toBe(14);
    expect(getShieldBlockAmount(20)).toBe(16);
  });
  it('Hit quality table', () => {
    expect(getHitQuality(0, false, false)).toBe('weak');
    expect(getHitQuality(7, false, false)).toBe('strong');
    expect(getHitQuality(-3, false, false)).toBe('glancing');
    expect(getHitQuality(0, true, false)).toBe('miss');
    expect(getHitQuality(0, false, true)).toBe('normal');
    expect(getHitQuality(7, false, true)).toBe('strong');
    expect(HIT_QUALITY_MULT.normal).toBe(1.0);
  });
});

describe('XP — fixed snapshots', () => {
  it('Penalty curve (server-authoritative; harsher)', () => {
    // playerLevel ≤ 5 → 10%/level
    expect(getXpPenalty(3, 1)).toBeCloseTo(1 - 2 * 0.10, 5);
    expect(getXpPenalty(5, 5)).toBe(1);
    // playerLevel 6–10 → 15%
    expect(getXpPenalty(8, 5)).toBeCloseTo(1 - 3 * 0.15, 5);
    // playerLevel 11+ → 20%
    expect(getXpPenalty(13, 11)).toBeCloseTo(1 - 2 * 0.20, 5);
    expect(getXpPenalty(42, 1)).toBe(0.10); // floor
  });
  it('Creature XP base', () => {
    expect(getCreatureXp(10, 'regular')).toBe(100);
    expect(getCreatureXp(10, 'rare')).toBe(150);
    expect(getCreatureXp(10, 'boss')).toBe(250);
  });
  it('XP curve', () => {
    expect(getXpForLevel(1)).toBe(50);
    expect(getXpForLevel(10)).toBe(5000);
    expect(getXpForLevel(42)).toBe(88200);
  });
});

describe('Item stat budget — fixed snapshots', () => {
  it('common L1', () => expect(getItemStatBudget(1, 'common')).toBe(2));
  it('uncommon L10', () => expect(getItemStatBudget(10, 'uncommon')).toBe(5)); // 2 + 9 × 0.24 × 1.5 = 5.24
  // Unique 2H uses the reduced hands_mult of 1.35 (see items.ts header):
  // 2 + 19 × 0.24 × 3.0 × 1.35 = 20.468 → floor 20.
  it('unique L20 2H', () => expect(getItemStatBudget(20, 'unique', 2)).toBe(20));
  it('consumable triples budget', () => {
    const eqp = getItemStatBudget(10, 'common', 1, 'equipment');
    const con = getItemStatBudget(10, 'common', 1, 'consumable');
    expect(con).toBe(eqp * 3);
  });
});

describe('Weapon die — rarity + level progression', () => {
  it('rarity bonus table', () => {
    expect(getRarityDieBonus('common')).toBe(0);
    expect(getRarityDieBonus('uncommon')).toBe(1);
    expect(getRarityDieBonus('unique')).toBe(2);
    expect(getRarityDieBonus('soulforged')).toBe(3);
    expect(getRarityDieBonus(null)).toBe(0);
    expect(getRarityDieBonus('mystery')).toBe(0);
  });
  it('stacks rarity + level on weapon die', () => {
    // sword 1H base d6
    expect(getWeaponDieForItem('sword', 1, 1, undefined, 'common')).toBe(6);
    expect(getWeaponDieForItem('sword', 1, 1, undefined, 'uncommon')).toBe(7);
    expect(getWeaponDieForItem('sword', 1, 21, undefined, 'common')).toBe(8);  // +2 level tier
    expect(getWeaponDieForItem('sword', 1, 31, undefined, 'soulforged')).toBe(12); // 6+3+3
  });
  it('unarmed ignores rarity', () => {
    expect(getWeaponDieForItem(null, 1, 40, undefined, 'soulforged')).toBe(3); // UNARMED_DIE
  });
});

describe('Creature generation — fixed snapshots', () => {
  it('regular L10', () => {
    const r = generateCreatureStats(10, 'regular');
    expect(r.hp).toBe(95);  // round((15+80)*1)
    expect(r.ac).toBe(18);  // round(10 + 5.75 + 2)
    expect(r.stats.str).toBe(15);
  });
  it('boss L20 hits expected scaling', () => {
    const r = generateCreatureStats(20, 'boss');
    expect(r.hp).toBe(round((15 + 160) * 6));
    expect(r.ac).toBe(round(10 + 11.5 + 6));
  });
});

function round(n: number) { return Math.round(n); }

describe('Barrels re-export the canonical implementation', () => {
  it('@/lib/game-data forwards getMaxHp identically', () => {
    expect(gameData.getMaxHp('warrior', 14, 10)).toBe(getMaxHp('warrior', 14, 10));
  });
  it('@/lib/game-data forwards getXpPenalty identically', () => {
    expect(gameData.getXpPenalty(20, 10)).toBe(getXpPenalty(20, 10));
  });
  it('@/lib/game-data forwards calculateAC identically', () => {
    expect(gameData.calculateAC('assassin', 16)).toBe(calculateAC('assassin', 16));
  });
  it('@/lib/game-data forwards getWisAntiCrit identically', () => {
    expect(gameData.getWisAntiCrit(20)).toBe(getWisAntiCrit(20));
  });
});
