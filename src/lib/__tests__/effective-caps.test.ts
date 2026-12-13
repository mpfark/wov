/** ENG-ATTR-003 gear-adjusted resource formula drift guards. */
import { describe, it, expect } from 'vitest';
import {
  getMaxHp, getMaxCp, getMaxMp,
  getEffectiveMaxHp, getEffectiveMaxCp, getEffectiveMaxMp,
} from '@/shared/formulas';

describe('Base max formulas — fixed snapshots', () => {
  it('warrior L1 con=10 → 24 + 10 = 34 HP', () => {
    expect(getMaxHp('warrior', 10, 1)).toBe(34);
  });
  it('warrior L10 con=14 → 24 + 14 + 45 = 83 HP', () => {
    expect(getMaxHp('warrior', 14, 10)).toBe(83);
  });
  it('wizard L20 con=10 → 16 + 10 + 95 = 121 HP', () => {
    expect(getMaxHp('wizard', 10, 20)).toBe(121);
  });
  it('CP uses level and INT only', () => {
    expect(getMaxCp(1, 10)).toBe(50);
    expect(getMaxCp(10, 14)).toBe(90);
    expect(getMaxCp(1, 4)).toBe(44);
  });
  it('MP uses level and CON', () => {
    expect(getMaxMp(1, 10)).toBe(150);
    expect(getMaxMp(10, 16)).toBe(198);
  });
});

describe('Gear-effective caps add only their approved attributes', () => {
  it('+5 hp gear raises max by exactly 5', () => {
    const base = getMaxHp('warrior', 10, 5);
    expect(getEffectiveMaxHp('warrior', 10, 5, { hp: 5 })).toBe(base + 5);
  });
  it('+4 con gear raises HP by 4', () => {
    const base = getMaxHp('warrior', 10, 5);
    expect(getEffectiveMaxHp('warrior', 10, 5, { con: 4 })).toBe(base + 4);
  });
  it('+4 WIS does not raise CP', () => {
    const base = getMaxCp(5, 10);
    expect(getEffectiveMaxCp(5, 10, { wis: 4 })).toBe(base);
  });
  it('+4 INT raises CP while CHA does not', () => {
    const base = getMaxCp(5, 10);
    expect(getEffectiveMaxCp(5, 10, { int: 4, cha: 4 })).toBe(base + 4);
  });
  it('+4 CON raises MP by 20 while DEX does not', () => {
    const base = getMaxMp(5, 10);
    expect(getEffectiveMaxMp(5, 10, { con: 4 })).toBe(base + 20);
    expect(getEffectiveMaxMp(5, 10, { dex: 4 })).toBe(base);
  });
  it('empty bonuses return base values', () => {
    expect(getEffectiveMaxHp('assassin', 12, 8, {})).toBe(getMaxHp('assassin', 12, 8));
    expect(getEffectiveMaxCp(8, 12, {})).toBe(getMaxCp(8, 12));
    expect(getEffectiveMaxMp(8, 14, {})).toBe(getMaxMp(8, 14));
  });
});
