import { evaluateCalc, type AbilityCalc, type CalcStat } from '../combat2/rules/ability-calc';
import { getStatModifier } from '../combat2/rules/stats';

/** Presentation only: normal authored magnitude, before hit quality and defenses. */
export function abilityEditorPreview(calc: AbilityCalc | null | undefined) {
  if (!calc) return null;
  const terms = [...calc.terms, ...(calc.multiplierCalc?.terms ?? [])];
  const mods = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
  const stats = [...new Set(terms.flatMap(t =>
    (t.source === 'stat' || t.source === 'stat_threshold') && t.stat ? [t.stat] : []))];
  for (const stat of stats) mods[stat as CalcStat] = getStatModifier(14);
  const inputs = { level: 10, mods, weaponDie: 8, context: { active_stacks: 3, consumed_stacks: 3, extra_cp: 0 } };
  const values = [
    evaluateCalc(calc, { ...inputs, diceMode: 'min', rangeMode: 'min' }),
    evaluateCalc(calc, { ...inputs, diceMode: 'max', rangeMode: 'max' }),
  ];
  if (!values.every(Number.isFinite)) return null;
  return {
    min: Math.min(...values), max: Math.max(...values),
    stats: stats.length ? stats.map(s => `${s.toUpperCase()} 14`).join(' / ') : 'INT 14',
    assumptions: [
      ...(terms.some(t => t.source === 'dice' && (t.die === 'weapon_main' || !t.die)) ? ['weapon d8'] : []),
      ...(terms.some(t => t.source === 'context' && t.contextKey !== 'extra_cp') ? ['3 stacks'] : []),
      ...(terms.some(t => t.source === 'context' && t.contextKey === 'extra_cp') ? ['0 extra CP'] : []),
    ],
  };
}