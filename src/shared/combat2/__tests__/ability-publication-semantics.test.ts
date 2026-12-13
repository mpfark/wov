import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import source from '../../combat/inventory/ability-publication-source.json';
import inventory from '../../combat/inventory/active-abilities.json';
import { publishAbilities } from '../../config/publish-abilities';
import { composeAbilityRow, indexAppliedStatuses } from '../../config/compose-ability';
import { applyAssignmentOverrides } from '../../config/effective-ability';
import { getClassScaling } from '../../formulas/classes';
import { buildAbilityCatalog } from '../catalog';
import { decideAttack, MECHANIC_HANDLERS, resolveAmount, resolveBasicAttack, type MechanicContext } from '../mechanics';
import { TickRandom } from '../rng';
import { combat2TickTiming } from '../time';

const published = publishAbilities(source);
const catalog = buildAbilityCatalog(published.abilities, published.statuses);
const spec = (key: string) => catalog.specs.get(key)!;
function context(): MechanicContext {
  const rng = new TickRandom({ encounterId: 'semantics', candidateTick: 1 });
  vi.spyOn(rng, 'd20').mockReturnValue(15);
  vi.spyOn(rng, 'roll').mockReturnValue(3);
  return { rng, nowMs: 0, tick: 1, actor: { id: 'f', character_id: 'a', entry_seq: 1,
    class: 'ranger', name: 'A', level: 20, hp: 80, max_hp: 100,
    cp: 200, max_cp: 250, str: 10, dex: 24, con: 16, int: 20, wis: 20, cha: 20,
    equipment: [] } as any, creature: { id: 'n', creature_id: 'c', spawn_seq: 1,
    name: 'C', level: 1, ac: 0, hp: 100, max_hp: 100 } as any };
}

describe('published ability semantic contract', () => {
  it('deterministically regenerates the committed catalogue and its Edge copy', () => {
    expect(inventory.abilities).toEqual(published.abilities);
    expect(inventory.statuses).toEqual(published.statuses);
    expect(readFileSync('src/shared/combat/inventory/active-abilities.json', 'utf8'))
      .toBe(readFileSync('supabase/functions/_shared/combat2/active-abilities.json', 'utf8'));
    expect(publishAbilities(source)).toEqual(published);
    expect(catalog.rejected).toEqual([]);
  });
  it('agrees with browser composition for every assignment and all seven classes', () => {
    const statuses = indexAppliedStatuses(source.statuses as any);
    const browser = applyAssignmentOverrides(source.assignments.map(row => ({ ...row,
      ability: { ...row.ability, ...composeAbilityRow(row.ability as any, row.ability.base as any, statuses) },
    })), key => {
      const configured = source.classes.find(row => row.class_key === key);
      return configured ? { primary: configured.primary_attribute, secondary: configured.secondary_attribute } as any : getClassScaling(key) as any;
    });
    expect(browser.errors).toEqual([]);
    expect(new Set(browser.rows.map(row => row.class_key)).size).toBe(7);
    for (const row of browser.rows) {
      const record = published.abilities.find(a => a.classKey === row.class_key && a.classAbilityKey === row.class_ability_key)!;
      expect(record.amountCalc).toEqual(row.ability.amount_calc);
      expect(record.durationCalc).toEqual(row.ability.duration_calc);
      expect(record.effectConfig).toEqual(row.ability.effect_config);
      expect(record.mechanicCalcs).toEqual(row.ability.mechanic_calcs);
      expect(record.cpCost).toBe(row.ability.cp_cost);
    }
  });
  it.each(['aimed_shot', 'backstab'])('%s evaluates DEX, independent of STR', key => {
    const ctx = context();
    const amount = resolveAmount(ctx, spec(key), 'test', 4);
    expect(amount).toBe(24); // ENG-ATTR-002: D3 + 0.25xDEX24 + base3 + 0.25xDEX24 + level6
    ctx.actor = { ...ctx.actor, str: 40 };
    expect(resolveAmount(ctx, spec(key), 'test', 4)).toBe(amount);
    ctx.actor = { ...ctx.actor, dex: 10 };
    expect(resolveAmount(ctx, spec(key), 'test', 4)).toBe(17);
  });
  it.each(['arcane_surge', 'natures_snare', 'dissonance', 'cloak_of_shadows', 'disengage', 'shadowstep'])(
    '%s preserves authored fractional values through effect creation', key => {
      const ctx = context(), ability = spec(key);
      const value = resolveAmount(ctx, ability, 'test', null)!;
      expect(value % 1).not.toBe(0);
      const effect = MECHANIC_HANDLERS[ability.mechanic](ctx, ability).effects[0];
      expect(effect.magnitude).toBe(value);
    });
  it('retains integer settlement for HP while ratios retain .25 and 1.30', () => {
    for (const [unit, base, expected] of [['percent', .25, .25], ['multiplier', 1.30, 1.30], ['hp', 1.30, 1]] as const) {
      expect(resolveAmount(context(), { ...spec('heal'), amountCalc: { base, terms: [], unit } }, 'unit', null)).toBe(expected);
    }
  });
  it('preserves statuses, class identity, supported overrides and independent unlock/cost', () => {
    expect(spec('fireball').appliedStatus?.key).toBe('scorched');
    expect(spec('frostbolt').appliedStatus?.key).toBe('chilled');
    expect(catalog.specs.get('wizard:orbs_of_fire')).toBe(spec('ignite'));
    const changed = structuredClone(source);
    const row = changed.assignments.find(row => row.class_ability_key === 'aimed_shot')!;
    row.unlock_level = 42;
    row.overrides = { label: 'Precision', combat_text: { hit_text: 'Hit {target}' }, scaling: { primary_attribute: 'wis' } } as any;
    const record = publishAbilities(changed).abilities.find(a => a.abilityKey === 'aimed_shot')!;
    expect(record.unlockLevel).toBe(42); expect(record.cpCost).toBe(10);
    expect(record.label).toBe('Precision'); expect(record.combatText.hit_text).toBe('Hit {target}');
    expect(record.amountCalc!.terms.filter(t => t.source === 'stat').every(t => t.stat === 'wis')).toBe(true);
  });
  it('preserves activation/reservation fields for all eight stances', () => {
    const stances = published.abilities.filter(a => a.activationMode === 'stance');
    expect(stances).toHaveLength(8);
    for (const stance of stances) {
      const base = source.assignments.find(row => row.class_ability_key === stance.classAbilityKey)!.ability.base;
      expect(stance.cpCost).toBe(base.cp_cost);
      expect(stance.cpReservePct).toBe(base.cp_reserve_pct);
      expect(MECHANIC_HANDLERS[spec(stance.abilityKey).mechanic]({ ...context(), creature: undefined }, spec(stance.abilityKey)).effects
        .every(effect => effect.expires_at === null)).toBe(true);
    }
  });
  it('creates an independent Disengage offensive charge with the authored window', () => {
    const ctx = context(), ability = spec('disengage');
    const cast = MECHANIC_HANDLERS.evasion_buff(ctx, ability);
    const charge = cast.effects.find(effect => effect.kind === 'offense')!;
    expect(charge.config?.offense_mode).toBe('next_hit_mult');
    expect(charge.config?.expires_after_tick).toBe(combat2TickTiming(1, 15000).expires_after_tick);
    const effect = { ...charge, id: 'charge' } as any;
    ctx.activeEffects = [effect];
    const attack = resolveBasicAttack(ctx);
    expect(attack.consumeEffectIds).toContain('charge');
    const baseline = resolveBasicAttack({ ...ctx, activeEffects: [] });
    expect(attack.creatureDamage).toBeGreaterThan(baseline.creatureDamage!);
    vi.mocked(ctx.rng.d20).mockReturnValue(1);
    expect(resolveBasicAttack(ctx).consumeEffectIds).not.toContain('charge');
  });
  it('consumes a next-hit charge at most once across a multi-attack', () => {
    const ctx = context(); ctx.activeEffects = [{ id: 'charge', kind: 'offense', magnitude: 1.5,
      config: { offense_mode: 'next_hit_mult' } } as any];
    const result = MECHANIC_HANDLERS.multi_attack(ctx, spec('barrage'));
    expect(result.consumeEffectIds).toEqual(['charge']);
    expect(result.events.filter(e => e.meta?.nextHitMultiplier)).toHaveLength(1);
  });
  it.each(['purifying_light', 'crescendo'])('%s explicitly publishes heartbeat normalization', key => {
    const record = published.abilities.find(a => a.abilityKey === key)!;
    expect(record.authoredIntervalMs).toBe(3000);
    expect(record.intervalMs).toBe(2000);
    expect(record.runtimeTransformations).toEqual(['party_presence_interval_is_one_combat2_heartbeat']);
  });
});

it('publishes Battle Cry chance reduction separately from critical damage softening', () => {
  const ability = spec('battle_cry');
  expect(ability.config.crit_chance_reduction_pct).toBe(.10);
  expect(ability.config.crit_softening_pct).toBeUndefined();
  expect(MECHANIC_HANDLERS[ability.mechanic](context(), ability).effects[0].config?.crit_chance_reduction_pct).toBe(.10);
});

describe('ENG-ATTR-003 composed attribute bindings', () => {
  const allowed = {
    power_strike: ['str'], second_wind: ['con'], battle_cry: ['str'], rend: ['str', 'con'], sunder_armor: ['str', 'con'],
    aimed_shot: ['dex'], eagle_eye: ['dex'], barrage: ['dex'], natures_snare: ['dex'], disengage: ['dex', 'con'],
    backstab: ['dex'], shadowstep: ['dex', 'con'], envenom: ['dex'], eviscerate: ['dex'], cloak_of_shadows: ['dex', 'con'],
    fireball: ['int'], frostbolt: ['int'], force_shield: ['con', 'int'], arcane_surge: ['int'], orbs_of_fire: ['int'], conflagrate: ['int'],
    smite: ['int'], heal: ['int'], transfer_health: ['int', 'con'], purifying_light: ['int', 'con'], divine_aegis: ['con'],
    cutting_words: ['int'], inspire: ['int'], dissonance: ['int'], crescendo: ['int', 'con'], grand_finale: ['int'],
    judgment: ['str'], holy_shield: ['str'], shield_wall: ['str', 'con'], consecrate: ['str', 'con'], divine_challenge: ['str', 'con'],
  } as const;

  function statsIn(value: unknown, found = new Set<string>()): Set<string> {
    if (!value || typeof value !== 'object') return found;
    if (Array.isArray(value)) {
      for (const item of value) statsIn(item, found);
      return found;
    }
    for (const [key, child] of Object.entries(value)) {
      if ((key === 'stat' || key.endsWith('_stat')) && typeof child === 'string'
          && ['str', 'dex', 'con', 'int', 'wis', 'cha'].includes(child)) found.add(child);
      else if (child && typeof child === 'object') statsIn(child, found);
    }
    return found;
  }

  it.each(Object.keys(allowed))('%s has only its approved composed stats', key => {
    const ability = published.abilities.find(row => row.classAbilityKey === key);
    expect(ability, key).toBeDefined();
    const found = statsIn({
      amount: ability!.amountCalc, duration: ability!.durationCalc,
      mechanics: ability!.mechanicCalcs, config: ability!.effectConfig,
    });
    expect([...found].sort()).toEqual([...allowed[key as keyof typeof allowed]].sort());
  });

  it('covers exactly the approved 36 assignments', () => {
    expect(Object.keys(allowed)).toHaveLength(36);
    expect(new Set(published.abilities.map(row => row.classAbilityKey))).toEqual(new Set(Object.keys(allowed)));
  });

  it('Power Strike authoring accuracy matches STR and the installed accuracy synchronizer', () => {
    const authored = source.assignments.find(row => row.class_ability_key === 'power_strike')!.ability;
    expect(authored.accuracy_stat).toBe('str');
    expect(authored.effect_config.accuracy_stat).toBe('str');
    expect(published.abilities.find(row => row.classAbilityKey === 'power_strike')!.effectConfig.accuracy_stat).toBe('str');
  });

  it('Eagle Eye preserves the former equal-stat result at 0.25 DEX and ignores WIS', () => {
    const ctx = context();
    ctx.actor = { ...ctx.actor, dex: 12, wis: 12 };
    expect(resolveAmount(ctx, spec('eagle_eye'), 'test', null)).toBe(3);
    ctx.actor = { ...ctx.actor, wis: 100 };
    expect(resolveAmount(ctx, spec('eagle_eye'), 'test', null)).toBe(3);
    expect(spec('eagle_eye').amountCalc!.terms).toHaveLength(1);
    expect(spec('eagle_eye').amountCalc!.terms[0]).toMatchObject({ stat: 'dex', mult: 0.25 });
  });

  it.each([[15, 2], [16, 3], [17, 3], [18, 4]])('Barrage at DEX %i fires %i arrows', (dex, attacks) => {
    const ctx = context();
    ctx.actor = { ...ctx.actor, dex, wis: 100 };
    const result = MECHANIC_HANDLERS.multi_attack(ctx, spec('barrage'));
    expect(result.events.find(event => event.kind === 'multi_attack_summary')?.meta?.attacks).toBe(attacks);
    const embedded = spec('barrage').config.arrow_count_calc as any;
    const runtime = spec('barrage').mechanicCalcs.arrow_count;
    expect(embedded).toMatchObject({ base: runtime.base, cap: runtime.cap });
    expect(embedded.terms.map((term: any) => ({ stat: term.stat, steps: term.steps })))
      .toEqual(runtime.terms.map(term => ({ stat: term.stat, steps: term.steps })));
  });

  it('Grand Finale uses INT once for burst and retains its INT crit edge', () => {
    const ctx = context();
    ctx.actor = { ...ctx.actor, int: 20, cha: 200, level: 20 };
    expect(resolveAmount(ctx, spec('grand_finale'), 'test', null)).toBe(50);
    expect(spec('grand_finale').mechanicCalcs.crit_edge.terms[0]).toMatchObject({ stat: 'int', mult: 0.125 });
    expect(spec('grand_finale').accuracyStat).toBe('int');
  });

  it('Envenom uses DEX for both actual and embedded stack limits', () => {
    const ctx = { ...context(), creature: undefined };
    ctx.actor = { ...ctx.actor, dex: 18, cha: 0 };
    const effect = MECHANIC_HANDLERS.stack_apply(ctx, spec('envenom')).effects[0];
    expect(effect.config?.max_stacks).toBe(4);
    for (const calc of [spec('envenom').mechanicCalcs.max_stacks, spec('envenom').config.max_stacks_calc]) {
      expect((calc as any).terms.every((term: any) => term.stat === 'dex')).toBe(true);
    }
  });

  it('Force Shield uses CON pool and INT reformation without replacing ward remaining', () => {
    const ability = spec('force_shield');
    expect(ability.config.regen_stat).toBe('int');
    expect(ability.config.duration_stat).toBe('int');
    const ctx = { ...context(), creature: undefined };
    ctx.actor = { ...ctx.actor, class: 'wizard', con: 16, int: 20, level: 20 };
    const effect = MECHANIC_HANDLERS.absorb_buff(ctx, ability).effects[0];
    expect(effect.magnitude).toBe(14);
    ctx.actor = { ...ctx.actor, int: 80 };
    expect(MECHANIC_HANDLERS.absorb_buff(ctx, ability).effects[0].magnitude).toBe(14);
  });

  it('Orbs of Fire uses INT for pulse, Ignite damage and duration and ignores WIS', () => {
    const ability = spec('ignite');
    expect(ability.config).toMatchObject({
      pulse_damage_stat: 'int', dot_stat: 'int', dot_duration_stat: 'int',
    });
    const ctx = { ...context(), creature: undefined };
    ctx.actor = { ...ctx.actor, class: 'wizard', int: 20, wis: 10 };
    const first = MECHANIC_HANDLERS.stack_apply(ctx, ability).effects[0];
    ctx.actor = { ...ctx.actor, wis: 100 };
    const second = MECHANIC_HANDLERS.stack_apply(ctx, ability).effects[0];
    expect(second.config).toEqual(first.config);
  });

  it('Holy Shield binds all retaliation terms to STR, including the former CON kicker', () => {
    const ability = spec('holy_shield');
    expect(ability.config.kicker_stat).toBe('str');
    expect(ability.mechanicCalcs.retaliation_damage.terms.map(term => term.stat)).toEqual(['str', 'str', undefined]);
    expect(ability.mechanicCalcs.retaliation_damage.terms.map(term => term.mult)).toEqual([0.2, 0.25, 0.25]);
  });
});

describe('ENG-ATTR-003 active Combat2 basic attacks', () => {
  it('uses class primary for accuracy and damage without universal INT accuracy', () => {
    const ctx = context();
    ctx.actor = { ...ctx.actor, class: 'warrior', str: 16, dex: 14, int: 10 };
    const low = decideAttack(ctx, spec('power_strike'), 0, 'test');
    const lowDamage = resolveBasicAttack(ctx).creatureDamage;
    ctx.actor = { ...ctx.actor, int: 40 };
    expect(decideAttack(ctx, spec('power_strike'), 0, 'test').total).toBe(low.total);
    expect(resolveBasicAttack(ctx).creatureDamage).toBe(lowDamage);
    ctx.actor = { ...ctx.actor, int: 10, str: 30 };
    expect(decideAttack(ctx, spec('power_strike'), 0, 'test').total).toBeGreaterThan(low.total);
    expect(resolveBasicAttack(ctx).creatureDamage).toBeGreaterThan(lowDamage!);
  });

  it('Wayfarer switches basic accuracy to the highest of STR/DEX/INT', () => {
    const ctx = context();
    ctx.actor = { ...ctx.actor, class: 'classless', str: 18, dex: 14, int: 10 };
    const strength = decideAttack(ctx, spec('power_strike'), 0, 'test').total;
    ctx.actor = { ...ctx.actor, int: 20 };
    expect(decideAttack(ctx, spec('power_strike'), 0, 'test').total).toBe(strength + 1);
  });
});
