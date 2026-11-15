import { describe, it, expect } from 'vitest';
import { abilityEditorPreview } from '../ability-editor-preview';
import { composeAbilityRow } from '../compose-ability';
import type { AbilityCalc } from '../../combat2/rules/ability-calc';

const calc: AbilityCalc = { version: 2, base: 5, unit: 'hp', rounding: 'floor', terms: [
  { source: 'stat', role: 'primary', stat: 'int', mult: 2 },
  { source: 'level', mult: 0.5 },
  { source: 'dice', die: 'd6' },
] };
describe('editor reference magnitude', () => {
  it('uses level 10 and INT 14 (modifier +2), including authored dice', () => {
    expect(abilityEditorPreview(calc)).toEqual({ min: 15, max: 20, stats: 'INT 14', assumptions: [] });
  });
  it('applies the specific ability scale through the shared composer', () => {
    const composed = composeAbilityRow({ ability_key: 'frostbolt', label: 'Frostbolt', description: '', tooltip: '', mechanic_key: 'spell_attack', class_scale: 1.2, primary_attribute: 'int' },
      { base_key: 'spell_attack', mechanic_key: 'spell_attack', amount_calc: calc });
    expect(abilityEditorPreview(composed.amount_calc)?.min).toBe(18);
    expect(abilityEditorPreview(composed.amount_calc)?.max).toBe(24);
  });
  it('keeps a non-INT ability honest about its reference attribute', () => {
    expect(abilityEditorPreview({ ...calc, terms: [{ source: 'stat', stat: 'wis', mult: 2 }] })).toMatchObject({ min: 9, max: 9, stats: 'WIS 14' });
  });
  it('does not invent damage when there is no amount formula', () => {
    expect(abilityEditorPreview(null)).toBeNull();
  });
});