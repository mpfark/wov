import { describe, it, expect } from 'vitest';
import { attributeBonus } from '../stats';
import { getMaxHp, getMaxCp, getMaxMp } from '../resources';
import { calculateAC } from '../combat';
import { getCarryCapacity } from '../economy';

// ENG-ATTR-001: even attributes match the retired modifier; odd attributes count their half point.
describe('ENG-ATTR-001 attribute formulas', () => {
  it('attribute bonus is half the points above 10, unrounded', () => {
    expect(attributeBonus(14)).toBe(2);
    expect(attributeBonus(13)).toBe(1.5);
    expect(attributeBonus(8)).toBe(-1);
  });
  it('CON 13 gives 3 HP over CON 10, CON 14 gives 4', () => {
    expect(getMaxHp('warrior', 13, 1) - getMaxHp('warrior', 10, 1)).toBe(3);
    expect(getMaxHp('warrior', 14, 1) - getMaxHp('warrior', 10, 1)).toBe(4);
  });
  it('INT 13 gives 4 CP, INT 14 gives 6', () => {
    expect(getMaxCp(1, 13, 10) - getMaxCp(1, 10, 10)).toBe(4);
    expect(getMaxCp(1, 14, 10) - getMaxCp(1, 10, 10)).toBe(6);
  });
  it('DEX 13 gives 15 MP', () => {
    expect(getMaxMp(1, 13) - getMaxMp(1, 10)).toBe(15);
  });
  it('AC and carry capacity round down at the end', () => {
    expect(calculateAC('warrior', 13) - calculateAC('warrior', 10)).toBe(1);
    expect(getCarryCapacity(13)).toBe(13);
  });
});
