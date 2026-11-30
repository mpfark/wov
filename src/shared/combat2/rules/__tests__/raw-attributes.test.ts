/** ENG-ATTR-002: every formula reads the raw attribute (approved table 2026-11-30). */
import { describe, expect, it } from 'vitest';
import { getMaxHp, getMaxCp, getMaxMp } from '../resources';
import {
  calculateAC, getIntHitBonus, getDexCritBonus, getWisAntiCrit, getShieldBlockChance,
} from '../combat';
import { getChaSellMultiplier, getCarryCapacity } from '../economy';
import { evaluateCalc, type AbilityCalc } from '../ability-calc';
import { toRawAttributeCalc } from '../raw-attribute-calc';

const A = [8, 10, 13, 14, 18, 24, 30];
const mods = (v: number) => ({ str: v, dex: v, con: v, int: v, wis: v, cha: v });

describe('approved raw-attribute formulas', () => {
  it('Max HP adds CON', () => {
    expect(A.map(a => getMaxHp('warrior', a, 1) - 24)).toEqual([8, 10, 13, 14, 18, 24, 30]);
  });
  it('Max CP adds INT and WIS', () => {
    expect(A.map(a => getMaxCp(1, a, 0) - 30)).toEqual([8, 10, 13, 14, 18, 24, 30]);
  });
  it('Max MP adds 5 x DEX', () => {
    expect(A.map(a => getMaxMp(1, a) - 100)).toEqual([40, 50, 65, 70, 90, 120, 150]);
  });
  it('AC adds DEX / 2 rounded down', () => {
    expect(A.map(a => calculateAC('warrior', a) - calculateAC('warrior', 0))).toEqual([4, 5, 6, 7, 9, 12, 15]);
  });
  it('INT hit bonus is INT / 5, max 5', () => {
    expect(A.map(getIntHitBonus)).toEqual([1, 2, 2, 2, 3, 4, 5]);
  });
  it('DEX crit range is DEX / 7, max 4', () => {
    expect(A.map(getDexCritBonus)).toEqual([1, 1, 1, 2, 2, 3, 4]);
  });
  it('WIS anti-crit is WIS / 2 percent, max 15', () => {
    expect(A.map(a => Math.round(getWisAntiCrit(a) * 1000) / 10)).toEqual([4, 5, 6.5, 7, 9, 12, 15]);
  });
  it('Shield block is 5% + DEX / 2 percent, max 25', () => {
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
