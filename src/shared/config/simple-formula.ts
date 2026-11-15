/**
 * simple-formula — a plain-language view over an AbilityCalc.
 *
 * Authors see three numbers: Base, Stat factor (the primary-role stat term)
 * and Level factor (the level term). Writing them back only patches those
 * coefficients; every other part of the calc (soft-scaling transforms,
 * rounding, riders, dice, caps) is preserved, so the combat math is unchanged.
 */
import type { AbilityCalc, CalcTerm } from '../combat2/rules/ability-calc';

export interface SimpleFormula {
  base: number;
  statMult: number | null;
  levelMult: number | null;
}

function statIndex(terms: CalcTerm[]): number {
  const primary = terms.findIndex(t => t.source === 'stat' && t.role === 'primary');
  return primary >= 0 ? primary : terms.findIndex(t => t.source === 'stat');
}
const levelIndex = (terms: CalcTerm[]) => terms.findIndex(t => t.source === 'level');

export function readSimpleFormula(calc: AbilityCalc | null | undefined): SimpleFormula | null {
  if (!calc) return null;
  const terms = Array.isArray(calc.terms) ? calc.terms : [];
  const s = statIndex(terms);
  const l = levelIndex(terms);
  return {
    base: typeof calc.base === 'number' ? calc.base : 0,
    statMult: s >= 0 ? (terms[s].mult ?? 1) : null,
    levelMult: l >= 0 ? (terms[l].mult ?? 1) : null,
  };
}

export function writeSimpleFormula(
  calc: AbilityCalc | null | undefined,
  patch: Partial<SimpleFormula>,
): AbilityCalc {
  const src: AbilityCalc = calc ?? { version: 2, base: 0, terms: [], rounding: 'floor', unit: 'hp' };
  const terms = [...(src.terms ?? [])];
  if (patch.statMult != null) {
    const i = statIndex(terms);
    if (i >= 0) terms[i] = { ...terms[i], mult: patch.statMult };
    else terms.push({ source: 'stat', role: 'primary', stat: 'str', mult: patch.statMult } as CalcTerm);
  }
  if (patch.levelMult != null) {
    const i = levelIndex(terms);
    if (i >= 0) terms[i] = { ...terms[i], mult: patch.levelMult };
    else terms.push({ source: 'level', mult: patch.levelMult, rounding: 'floor' } as CalcTerm);
  }
  return { ...src, base: patch.base ?? src.base, terms };
}
