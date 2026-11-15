import { describe, it, expect } from 'vitest';
import { readSimpleFormula, writeSimpleFormula } from '../simple-formula';
import { evaluateCalc, type AbilityCalc } from '../../combat2/rules/ability-calc';

const spell: AbilityCalc = {
  version: 2, base: 5, floor: 1, rounding: 'floor', unit: 'hp',
  terms: [
    { source: 'stat', role: 'primary', stat: 'int', mult: 2, rounding: 'round', clampAtZero: true, transform: { kind: 'soft', profile: 'damage' } },
    { source: 'level', mult: 1 / 3, rounding: 'floor' },
  ],
} as AbilityCalc;
const inputs = { level: 10, mods: { str: 0, dex: 0, con: 0, int: 4, wis: 0, cha: 0 } } as any;

describe('simple formula view', () => {
  it('reads base, stat factor and level factor', () => {
    expect(readSimpleFormula(spell)).toEqual({ base: 5, statMult: 2, levelMult: 1 / 3 });
  });
  it('writing the same numbers back leaves the math identical', () => {
    const same = writeSimpleFormula(spell, readSimpleFormula(spell)!);
    expect(evaluateCalc(same, inputs)).toBe(evaluateCalc(spell, inputs));
    expect(same.terms[0].transform).toEqual(spell.terms[0].transform);
  });
  it('changing base only changes base', () => {
    const next = writeSimpleFormula(spell, { base: 8 });
    expect(next.base).toBe(8);
    expect(next.terms).toEqual(spell.terms);
  });
});
