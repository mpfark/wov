/**
 * raw-attribute-calc.ts — ENG-ATTR-002 one-time authored-data rebalance.
 *
 * Before ENG-ATTR-002, `stat` terms read the attribute bonus (A-10)/2. Now they
 * read the raw attribute. This converts an authored calc written for the old
 * bonus into the approved raw-attribute balance (docs/design/attribute-formulas-eng-attr-002.md):
 *  - linear / soft stat terms:     mult x 0.25        (2 x bonus -> 0.5 x A)
 *  - sqrt-shaped stat terms:       linear, matching the old value at A = 18,
 *                                  the old cap kept on the calc when it is the only stat term
 *  - stat_threshold steps:         at -> 10 + 2 x at  (same trigger attribute)
 * The runtime never converts attributes; this only rewrites stored coefficients.
 * Marked converted with `attrScale: 'raw'` so it is idempotent.
 */
import type { AbilityCalc, CalcTerm } from './ability-calc.ts';

export const RAW_LINEAR_FACTOR = 0.25;

type AnyCalc = AbilityCalc & { attrScale?: 'raw' };

function convertTerm(term: CalcTerm, capOut: { cap?: number }): CalcTerm {
  if (term.source === 'stat_threshold') {
    return { ...term, steps: (term.steps ?? []).map(s => ({ ...s, at: 10 + 2 * s.at })) };
  }
  if (term.source !== 'stat') return term;
  const mult = term.mult ?? 1;
  const { transform, ...rest } = term;
  if (!transform || transform.kind === 'soft') {
    return { ...rest, mult: round6(mult * RAW_LINEAR_FACTOR) };
  }
  if (transform.kind === 'diminishing') {
    capOut.cap = mult * transform.cap;
    return { ...rest, mult: round6((mult * 2) / 18) };
  }
  capOut.cap = mult * transform.cap;
  return { ...rest, mult: round6((mult * 2 * transform.perPoint) / 18) };
}

function round6(v: number): number {
  return Math.round(v * 1e6) / 1e6;
}

export function toRawAttributeCalc<T extends AbilityCalc | null | undefined>(calc: T): T {
  if (!calc || typeof calc !== 'object' || !Array.isArray((calc as AbilityCalc).terms)) return calc;
  const c = calc as AnyCalc;
  if (c.attrScale === 'raw') return calc;
  const statTerms = c.terms.filter(t => t.source === 'stat').length;
  let addedCap: number | undefined;
  const terms = c.terms.map(t => {
    const out: { cap?: number } = {};
    const next = convertTerm(t, out);
    if (out.cap !== undefined && statTerms === 1) addedCap = out.cap;
    return next;
  });
  const next: AnyCalc = { ...c, terms, attrScale: 'raw' };
  if (addedCap !== undefined && (c.cap === null || c.cap === undefined)) {
    next.cap = round6(c.base + addedCap);
  }
  if (c.multiplierCalc) next.multiplierCalc = toRawAttributeCalc(c.multiplierCalc);
  return next as T;
}

/** Convert every calc in a `{ name: calc }` map (mechanic_calcs). */
export function toRawAttributeCalcMap<T extends Record<string, unknown> | null | undefined>(map: T): T {
  if (!map || typeof map !== 'object') return map;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(map)) out[k] = toRawAttributeCalc(v as AbilityCalc);
  return out as T;
}

/** Stack-source config coefficients that multiply a raw attribute. */
export function toRawAttributeConfig<T extends Record<string, unknown> | null | undefined>(cfg: T): T {
  if (!cfg || typeof cfg !== 'object' || (cfg as Record<string, unknown>).attr_scale === 'raw') return cfg;
  const c = { ...(cfg as Record<string, unknown>) };
  let touched = false;
  for (const key of ['dot_stat_mult', 'dot_duration_per_point_ms']) {
    if (typeof c[key] === 'number') { c[key] = round6((c[key] as number) * RAW_LINEAR_FACTOR); touched = true; }
  }
  if (typeof c.pulse_damage_stat === 'string') touched = true;
  if (touched) c.attr_scale = 'raw';
  return c as T;
}
