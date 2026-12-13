/** ENG-ATTR-002 raw values with the approved ENG-ATTR-003 bindings. */
import { describe, expect, it } from 'vitest';
import { getMaxHp, getMaxCp, getMaxMp, getCpRegen, getWisLearningMultiplier } from '../resources';
import { calculateAC, getDexCritBonus, getWisAntiCrit, getShieldBlockChance } from '../combat';
import { getChaSellMultiplier, getCarryCapacity } from '../economy';
import { evaluateCalc, type AbilityCalc } from '../ability-calc';
import { toRawAttributeCalc } from '../raw-attribute-calc';

const A = [8, 10, 13, 14, 18, 24, 30];
const mods = (v: number) => ({ str: v, dex: v, con: v, int: v, wis: v, cha: v });

describe('approved raw-attribute formulas', () => {
  it('Max HP adds CON', () => {
    expect(A.map(a => getMaxHp('warrior', a, 1) - 24)).toEqual(A);
  });
  it('Max CP is 40 + 4 per level after 1 + raw INT', () => {
    expect(A.map(a => getMaxCp(1, a) - 40)).toEqual(A);
    expect([1, 10, 20, 42].map(level => getMaxCp(level, 10))).toEqual([50, 86, 126, 214]);
  });
  it('Max MP adds 5 x CON', () => {
    expect(A.map(a => getMaxMp(1, a) - 100)).toEqual([40, 50, 65, 70, 90, 120, 150]);
  });
  it('WIS keeps CP regeneration and owns diminishing-return learning, not Max CP', () => {
    expect(getCpRegen(10)).toBe(2);
    expect(getCpRegen(14)).toBe(4);
    expect(getWisLearningMultiplier(0)).toBe(1);
    expect(getWisLearningMultiplier(10)).toBeCloseTo(1.1666666667, 10);
    expect(getWisLearningMultiplier(50)).toBe(1.5);
    expect(getWisLearningMultiplier(1000)).toBeLessThan(2);
  });
  it('AC adds DEX / 2 rounded down', () => {
    expect(A.map(a => calculateAC('warrior', a) - calculateAC('warrior', 0))).toEqual([4, 5, 6, 7, 9, 12, 15]);
  });
  it('DEX crit range is DEX / 7, max 4', () => {
    expect(A.map(getDexCritBonus)).toEqual([1, 1, 1, 2, 2, 3, 4]);
  });
  it('retains the existing inactive helper math without making it a new passive rule', () => {
    expect(A.map(a => Math.round(getWisAntiCrit(a) * 1000) / 10)).toEqual([4, 5, 6.5, 7, 9, 12, 15]);
    expect(A.map(a => Math.round(getShieldBlockChance(a) * 1000) / 10)).toEqual([9, 10, 11.5, 12, 14, 17, 20]);
  });
  it('CHA sell price is 40% + CHA percent, max 80', () => {
    expect(A.map(a => Math.round(getChaSellMultiplier(a) * 100))).toEqual([48, 50, 53, 54, 58, 64, 70]);
  });
  it('Carry capacity is STR + 2, at least 10', () => {
    expect(A.map(getCarryCapacity)).toEqual([10, 12, 15, 16, 20, 26, 32]);
  });
});

describe('authored ability coefficients for raw attributes', () => {
  it('2 x old bonus becomes 0.5 x INT', () => {
    const old: AbilityCalc = { base: 0, unit: 'hp', terms: [{ source: 'stat', stat: 'int', mult: 2 }] };
    const next = toRawAttributeCalc(old);
    expect(next.terms[0].mult).toBe(0.5);
    expect(evaluateCalc(next, { level: 1, mods: mods(14) })).toBe(7);
  });
  it('threshold steps keep their trigger attribute', () => {
    const old: AbilityCalc = { base: 2, unit: 'count', terms: [{ source: 'stat_threshold', stat: 'dex', steps: [{ at: 3, add: 1 }] }] };
    const next = toRawAttributeCalc(old);
    expect(evaluateCalc(next, { level: 1, mods: mods(15) })).toBe(2);
    expect(evaluateCalc(next, { level: 1, mods: mods(16) })).toBe(3);
  });
  it('conversion runs once', () => {
    const once = toRawAttributeCalc({ base: 0, unit: 'hp', terms: [{ source: 'stat', stat: 'int', mult: 2 }] });
    expect(toRawAttributeCalc(once)).toEqual(once);
  });
});
