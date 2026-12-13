/** ENG-ATTR-003 class-primary attack rules; no universal INT hit rider. */
import { describe, expect, it } from 'vitest';
import { getAccuracyBonus, getAccuracyProficiency, getDexCritBonus, type AccuracyStat } from '@/shared/formulas/combat';
import { getClassPrimaryValue } from '@/shared/formulas/classes';
import { seededAttackRoll } from '@/shared/combat/pure/rolls';
import type { RngStream, TickRandom } from '@/shared/combat/pure/rng';
import { predictConservativeDamage } from '@/features/combat/utils/combat-predictor';
import { participant, CONFIG } from './fixtures';

function fixedRng(d20: number, dieRoll: number) {
  const draws: RngStream[] = [];
  const rng: TickRandom = {
    sample(stream) { draws.push(stream); return 0.99; },
    roll(stream, sides) { draws.push(stream); return sides === 20 ? d20 : Math.min(dieRoll, sides); },
    pick(stream, items) { draws.push(stream); return items[0] ?? null; },
    weighted(stream, items) { draws.push(stream); return items[0] ?? null; },
  } as unknown as TickRandom;
  return { rng, draws };
}

const baseAttrs = { str: 16, dex: 14, con: 15, int: 10, wis: 14, cha: 14 };
function attack(opts: {
  attrs?: Partial<typeof baseAttrs>;
  d20?: number;
  creatureAC?: number;
  classKey?: string;
  weaponBased?: boolean;
  accuracyStat?: AccuracyStat;
}) {
  const p = participant({
    level: 12,
    classKey: opts.classKey ?? 'warrior',
    attrs: { ...baseAttrs, ...opts.attrs },
    weapon: { tag: 'sword', hands: 1, itemLevel: 12, rarity: 'uncommon', equippedInventoryIds: [] },
  });
  const { rng, draws } = fixedRng(opts.d20 ?? 10, 3);
  const res = seededAttackRoll({
    rng, attacker: p, creatureId: 'crt-1', creatureAC: opts.creatureAC ?? 20,
    accuracyStat: opts.accuracyStat ?? 'dex', weaponBased: opts.weaponBased ?? true,
    progression: CONFIG.weaponProgression, key: ['t', 1],
  });
  return { res, draws };
}

describe('class-primary accuracy and damage', () => {
  it.each([
    ['warrior', 'str'], ['templar', 'str'], ['ranger', 'dex'], ['assassin', 'dex'],
    ['wizard', 'int'], ['healer', 'int'], ['bard', 'int'],
  ] as const)('%s uses %s', (classKey, primary) => {
    const low = attack({ classKey, attrs: { str: 10, dex: 10, int: 10 } });
    const high = attack({ classKey, attrs: { str: 10, dex: 10, int: 10, [primary]: 20 } });
    expect(high.res.totalAtk - low.res.totalAtk).toBe(getAccuracyBonus(20) - getAccuracyBonus(10));
    expect(high.res.baseDamage).toBeGreaterThan(low.res.baseDamage);
  });

  it('does not add universal INT accuracy for Warrior', () => {
    const low = attack({ classKey: 'warrior', attrs: { int: 10 } });
    const high = attack({ classKey: 'warrior', attrs: { int: 30 } });
    expect(high.res.totalAtk).toBe(low.res.totalAtk);
    expect(high.res.baseDamage).toBe(low.res.baseDamage);
  });

  it('counts INT once for Wizard and ignores STR', () => {
    const low = attack({ classKey: 'wizard', weaponBased: false, attrs: { int: 10, str: 10 } });
    const high = attack({ classKey: 'wizard', weaponBased: false, attrs: { int: 30, str: 40 } });
    expect(high.res.totalAtk - low.res.totalAtk).toBe(getAccuracyBonus(30) - getAccuracyBonus(10));
    expect(high.res.baseDamage).toBeGreaterThan(low.res.baseDamage);
  });

  it('Wayfarer uses highest effective STR/DEX/INT, including a changed leader', () => {
    const attrs = { str: 18, dex: 14, con: 10, int: 10, wis: 10, cha: 10 };
    expect(getClassPrimaryValue('classless', attrs)).toBe(18);
    expect(getClassPrimaryValue('classless', { ...attrs, int: 20 })).toBe(20);
    expect(getClassPrimaryValue('classless', { ...attrs, str: 14, dex: 14, int: 14 })).toBe(14);
  });

  it('keeps DEX critical range independent of class primary', () => {
    const result = attack({ classKey: 'warrior', d20: 18, attrs: { dex: 14, int: 40 } });
    expect(result.res.isCrit).toBe(true);
    expect(20 - getDexCritBonus(14)).toBe(18);
  });

  it('keeps weapon affinity out of non-weapon attacks', () => {
    const weapon = attack({ classKey: 'warrior', weaponBased: true, d20: 7 });
    const other = attack({ classKey: 'warrior', weaponBased: false, d20: 7 });
    expect(weapon.res.totalAtk - other.res.totalAtk).toBe(1);
  });

  it('matches the conservative client preview without an INT rider', () => {
    const result = attack({ classKey: 'warrior', d20: 11, creatureAC: 24, attrs: { int: 22 } });
    const bonus = getAccuracyProficiency(12) + getAccuracyBonus(16) + 1;
    expect(result.res.totalAtk - 11).toBe(bonus);
    const prediction = predictConservativeDamage({
      classKey: 'warrior', attackerStat: 16, level: 12, int: 999,
      creatureAC: 24, weaponTag: 'sword', weaponHands: 1, weaponItemLevel: 12, weaponItemRarity: 'uncommon',
    });
    const hitChance = Math.min((21 - Math.max(24 - bonus, 1)) / 20, 1);
    expect(prediction.shouldPredict).toBe(hitChance >= 0.7);
  });

  it('adds no extra hit or crit roll', () => {
    const { draws } = attack({ d20: 12, creatureAC: 15 });
    expect(draws.filter(stream => stream === 'attack_roll')).toHaveLength(1);
    expect(draws.filter(stream => stream === 'attack_damage')).toHaveLength(1);
    expect(draws).toHaveLength(2);
  });
});
