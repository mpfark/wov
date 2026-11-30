import { afterEach, describe, expect, it, vi } from 'vitest';
import inventory from '@/shared/combat/inventory/active-abilities.json';
import { TickRandom } from '../rng';
import { resolveNodeTick } from '../resolver';
import { buildAbilitySpec, buildAbilityCatalog, type AuthoredAbilityInventory } from '../catalog';
import type { AbilitySpec } from '../mechanics';
import type { NodeSnapshot, SnapshotCreature, SnapshotEffect, SnapshotFighter, SnapshotIntent } from '../types';

const NOW = '2026-01-01T00:00:00.000Z';
describe('ENG-COMBAT-HIT-001 creature grazing', () => {
  afterEach(() => vi.restoreAllMocks());
  const hit = (out: ReturnType<typeof resolveNodeTick>) => out.events.find(e => e.kind === 'creature_attack')!;
  const run = (input = snapshot()) => resolveNodeTick(input, { abilities });
  function rolls(roll = 10, damage = 41) {
    vi.spyOn(TickRandom.prototype, 'd20').mockReturnValue(roll);
    vi.spyOn(TickRandom.prototype, 'roll').mockReturnValue(damage);
  }
  function grazing() {
    return snapshot({ fighters: [fighter({ character_id: 'ch-1', ac: 20 })],
      creatures: [creature({ hp: 10000, max_hp: 10000, stats: { str: 0 } })] }); // ENG-ATTR-002: roll 10 + level bonus 4 + 5 - AC 20 = -1; STR 0 adds no damage
  }
  function effect(kind: SnapshotEffect['kind'], magnitude: number, config = {}): SnapshotEffect {
    return { ...absorbEffect(kind, 'ch-1', magnitude), kind, ability_key: kind, config };
  }

  it.each([[-6, 'miss', 0], [-5, 'glancing', 10], [-1, 'glancing', 10], [0, 'normal', 41], [7, 'normal', 41]] as const)(
    'margin %i resolves as %s without a grazing cap', (margin, quality, amount) => {
      rolls();
      const input = grazing(); input.fighters[0].ac = 19 - margin;
      expect(hit(run(input))).toMatchObject({ hitQuality: quality, amount });
    });

  it.each([[1, -100, 'miss', 0], [20, 999, 'strong', 51]] as const)(
    'natural %i preserves its override and critical multiplier', (roll, ac, quality, amount) => {
      rolls(roll); const input = grazing(); input.fighters[0].ac = ac;
      expect(hit(run(input))).toMatchObject({ hitQuality: quality, amount });
    });

  it('keeps a suppressed natural 20 at full normal damage below AC', () => {
    rolls(20); const input = grazing(); input.fighters[0].ac = 999;
    input.effects = [effect('mitigation', 0, { crit_chance_reduction_pct: .05 })];
    expect(hit(run(input))).toMatchObject({ hitQuality: 'normal', amount: 41, meta: { isCrit: false } });
  });

  it('rounds outgoing reduction before grazing, then applies percent and flat mitigation', () => {
    rolls(); const input = grazing();
    input.effects = [
      { ...effect('control', .1, { control_mode: 'damage_reduction' }), target_character_id: null, target_creature_id: 'cr-1' },
      effect('mitigation', .25),
      { ...effect('mitigation', 1, { mitigation_mode: 'flat' }), id: 'flat' },
    ];
    // floor(41*.9)=36; floor(36*.25)=9; 9-floor(9*.25)-1=6.
    expect(hit(run(input))).toMatchObject({ amount: 6, meta: { outgoingReduced: 5, percentMitigated: 2, flatMitigated: 1 } });
  });

  it.each([1, 2, 3, 7])('floors grazing magnitude %i without adding minimum damage', damage => {
    rolls(10, damage);
    expect(hit(run(grazing())).amount).toBe(Math.floor(damage / 4));
  });

  it('evasion prevents grazing contact and consumes Disengage only on landed attempts', () => {
    rolls(); const input = grazing();
    input.effects = [effect('evasion', 1, { dodge_chance: 1, evasion_source: 'disengage' }),
      effect('reactive', 12, { once_per_attacker_per_tick: true })];
    const out = run(input);
    expect(out.events.some(e => e.kind === 'attack_evaded')).toBe(true);
    expect(out.effects_delete).toContain('evasion');
    expect(out.events.some(e => e.kind === 'effect_pulse')).toBe(false);
    for (const [roll, ac] of [[1, 0], [10, 25]]) {
      vi.mocked(TickRandom.prototype.d20).mockReturnValue(roll);
      input.fighters[0].ac = ac;
      expect(hit(run(input)).hitQuality).toBe('miss');
      expect(run(input).effects_delete).not.toContain('evasion');
    }
  });

  it('allows zero HP damage from mitigation and from absorb with contact reactions', () => {
    rolls(); const input = grazing();
    for (const defense of [effect('mitigation', 99, { mitigation_mode: 'flat' }), absorbEffect('ward', 'ch-1', 50)]) {
      input.effects = [defense, effect('reactive', 12, { once_per_attacker_per_tick: true })];
      const out = run(input);
      expect(hit(out)).toMatchObject({ hitQuality: 'glancing', amount: 0 });
      expect(out.events.filter(e => e.kind === 'effect_pulse' && e.abilityKey === 'reactive')).toHaveLength(1);
      if (defense.kind === 'absorb') expect(out.effects_update).toContainEqual({ id: 'ward', magnitude: 40 });
    }
  });

  it('requires both shield equipment and authored block, and blocks before absorb', () => {
    rolls(); vi.spyOn(TickRandom.prototype, 'sample').mockReturnValue(0);
    const input = grazing();
    const shield = equipped({ slot: 'off_hand', weapon_tag: 'shield', inventory_id: 'shield', base_stats: { ac: 2 } });
    // Warrior base AC12 + DEX mod1 + shield1 + gear2 =16: margin -2.
    input.fighters[0].equipment = [shield];
    input.effects = [effect('block', 99, { block_chance: .95 }), absorbEffect('ward', 'ch-1', 50)];
    expect(hit(run(input))).toMatchObject({ amount: 0, meta: { blocked: 10, absorbed: 0 } });
    input.fighters[0].equipment = [];
    expect(hit(run(input)).meta).toMatchObject({ blocked: 0, absorbed: 10 });
    input.fighters[0].equipment = [shield]; input.effects.shift();
    expect(hit(run(input)).meta).toMatchObject({ blocked: 0, absorbed: 10 });
  });

  it.each(['fighter_entered', 'fighter_exit_requested'] as const)('grazes supported %s opportunities', event_type => {
    rolls(); const input = grazing();
    input.pending_events = [{ id: 'transition', event_type, actor_character_id: 'ch-1', actor_creature_id: null,
      target_character_id: null, target_creature_id: null, payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW }];
    const out = run(input);
    expect(hit(out)).toMatchObject({ hitQuality: 'glancing', amount: 10,
      meta: { opportunityKind: event_type === 'fighter_entered' ? 'entry' : 'exit' } });
    expect(out.pending_event_ids).toEqual(['transition']);
  });

  it('grazes engagement-opening contact independently of the player miss', () => {
    rolls(); const input = grazing(); input.creatures[0].engaged = false; input.creatures[0].ac = 999;
    input.intents = [abilityIntent('attack', 1, 'ch-1', 'power_strike', 'cr-1')];
    expect(run(input).events).toContainEqual(expect.objectContaining({ kind: 'creature_attack', hitQuality: 'glancing',
      meta: expect.objectContaining({ opportunityKind: 'engagement_opening' }) }));
  });

  it.each([false, true])('grazes direct ability primary and secondary targets (pending cast: %s)', windup => {
    rolls(); const input = grazing();
    input.fighters.push(fighter({ character_id: 'ch-2', ac: 24 }));
    input.boss_abilities = [bossAbility({ targeting: 'tank_plus_others', magnitude: 41, secondary_magnitude: 23,
      windup_ticks: windup ? 2 : 0 })];
    if (windup) input.creatures[0].pending_action = pending({ target_mode: 'tank_plus_others', primary_magnitude: 41, secondary_magnitude: 23 });
    const attacks = run(input).events.filter(e => e.kind === 'creature_attack');
    expect(attacks).toHaveLength(2);
    expect(attacks[0]).toMatchObject({ target: { id: 'ch-1' }, hitQuality: 'glancing', amount: 10 });
    expect(attacks[1]).toMatchObject({ target: { id: 'ch-2' }, hitQuality: 'glancing', amount: 5 });
  });

  it('persists Force Shield depletion and Holy Shield contact once per attacker, with one attributed death/reward', () => {
    rolls(); const authored = inventory as AuthoredAbilityInventory;
    const specs = buildAbilityCatalog(authored.abilities, authored.statuses).specs;
    const input = grazing(); input.fighters[0].class = 'wizard';
    input.character_stances = [{ character_id: 'ch-1', ability_key: 'force_shield', reserve_pct: .1, version: 7,
      state: { ward_remaining: 50 }, activated_at: NOW }];
    input.effects = [effect('reactive', 12, { once_per_attacker_per_tick: true })];
    input.effects[0].ability_key = 'holy_shield';
    input.pending_events = [{ id: 'entry', event_type: 'fighter_entered', actor_character_id: 'ch-1', actor_creature_id: null,
      target_character_id: null, target_creature_id: null, payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW }];
    const out = resolveNodeTick(input, { abilities: specs });
    expect(out.events.filter(e => e.kind === 'effect_pulse' && e.abilityKey === 'holy_shield')).toHaveLength(1);
    expect(out.stance_updates).toContainEqual(expect.objectContaining({ version: 7, state: { ward_remaining: 30 } }));
    expect(out.effects_update.some(e => e.id.startsWith('stance:'))).toBe(false);
    expect(resolveNodeTick(input, { abilities: specs })).toEqual(out);
    for (const remaining of [10, 5]) {
      input.character_stances[0].state = { ward_remaining: remaining };
      input.creatures[0].hp = 1;
      const killed = resolveNodeTick(input, { abilities: specs });
      expect(killed.stance_updates).toContainEqual(expect.objectContaining({ state: { ward_remaining: 0 } }));
      expect(killed.rewards).toHaveLength(1);
      expect(killed.rewards[0]).toMatchObject({ character_id: 'ch-1', is_killer: true });
      expect(killed.events.filter(e => e.kind === 'creature_died')).toHaveLength(1);
      expect(resolveNodeTick(input, { abilities: specs })).toEqual(killed);
    }
  });

  it('preserves real RNG calls and damage for a previously landed normal hit', () => {
    const input = grazing(); input.fighters[0].ac = -100;
    const d20 = vi.spyOn(TickRandom.prototype, 'd20');
    const damage = vi.spyOn(TickRandom.prototype, 'roll');
    const sample = vi.spyOn(TickRandom.prototype, 'sample');
    const out = run(input);
    const rollIndex = d20.mock.calls.findIndex(args => args[0].startsWith('creature_attack:'));
    const damageIndex = damage.mock.calls.findIndex(args => args[0].startsWith('creature_attack:') && args[0].endsWith(':dmg'));
    const roll = d20.mock.results[rollIndex].value as number;
    const base = damage.mock.results[damageIndex]?.value as number;
    expect(hit(out).amount).toBe(roll === 1 ? 0 : roll === 20 ? base + Math.floor(base * .25) : base);
    const calls = structuredClone({ d20: d20.mock.calls, damage: damage.mock.calls, sample: sample.mock.calls });
    vi.clearAllMocks();
    expect(run(input)).toEqual(out);
    expect({ d20: d20.mock.calls, damage: damage.mock.calls, sample: sample.mock.calls }).toEqual(calls);
    // The AC change only reclassifies a formerly landed hit if moved into the new band.
    if (roll > 1 && roll < 20) {
      input.fighters[0].ac = roll + 10;
      expect(hit(run(input)).amount).toBe(Math.floor(base / 4));
    }
  });
});
describe('authored incoming critical chance reduction', () => {
  it('subtracts percentage points, retains natural-20 hit, and ignores expired effects', () => {
    const rolls = vi.spyOn(TickRandom.prototype, 'd20').mockReturnValue(20);
    try {
      const mitigation = { id: 'cry', kind: 'mitigation', effect_type: 'battle_cry', ability_key: 'battle_cry',
        target_character_id: 'ch-1', target_creature_id: null, source_character_id: 'ch-1', source_creature_id: null,
        stacks: 1, magnitude: .10, config: { mitigation_mode: 'percent', crit_chance_reduction_pct: .10 },
        expires_at: null, next_due_at: null, interval_ms: null, last_pulse_tick: null, is_reservation: true } as SnapshotEffect;
      const input = snapshot({ fighters: [fighter({ character_id: 'ch-1', ac: 999 })] });
      const attack = (effects: SnapshotEffect[]) => resolveNodeTick({ ...input, effects }, { abilities }).events
        .find(e => e.kind === 'creature_attack')!;
      expect(attack([]).meta?.isCrit).toBe(true);
      const protectedHit = attack([mitigation]);
      expect(protectedHit.meta?.isCrit).toBe(false);
      expect(protectedHit.hitQuality).toBe('normal');
      expect(protectedHit.meta?.critSoftened).toBe(0);
      expect(attack([{ ...mitigation, is_reservation: false, expires_at: nowPlus(-1000) }]).meta?.isCrit).toBe(true);
    } finally { rolls.mockRestore(); }
  });
});
const nowPlus = (msOffset: number): string => new Date(Date.parse(NOW) + msOffset).toISOString();

function fighter(overrides: Partial<SnapshotFighter> & { character_id: string }): SnapshotFighter {
  return {
    id: `f-${overrides.character_id}`,
    entry_seq: 1,
    present: true,
    party_id_at_entry: null,
    party_id: null,
    name: 'Tester',
    class: 'warrior',
    race: 'human',
    level: 10,
    hp: 100,
    max_hp: 100,
    cp: 50,
    max_cp: 50,
    mp: 10,
    max_mp: 10,
    ac: 12,
    str: 14,
    dex: 12,
    con: 12,
    int: 10,
    wis: 10,
    cha: 10,
    equipment: [],
    ...overrides,
  };
}

function creature(overrides: Partial<SnapshotCreature> = {}): SnapshotCreature {
  return {
    id: 'nc-1',
    creature_id: 'cr-1',
    spawn_seq: 3,
    hp: 60,
    is_alive: true,
    engaged: true,
    pending_action: null,
    tank_fighter_id: 'f-ch-1',
    name: 'Granite Sentinel',
    level: 10,
    max_hp: 60,
    ac: 12,
    stats: { str: 12 },
    rarity: 'common',
    is_humanoid: false,
    is_aggressive: true,
    boss_crit_flavors: null,
    boss_death_cry: null,
    gold_enabled: false, gold_min: 0, gold_max: 0, gold_chance: 0,
    salvage_enabled: false, item_source: 'none', unique_item_id: null, unique_drop_chance: null,
    loot_mode: 'salvage_only', loot_table_id: null, drop_chance: null, loot_table: [],
    ...overrides,
  };
}

function snapshot(overrides: Partial<NodeSnapshot> = {}): NodeSnapshot {
  return {
    encounter: {
      id: 'enc-1',
      node_id: 'node-1',
      tick: 10,
      candidate_tick: 11,
      state_version: 4,
      now: NOW,
      test_arena_id: null,
    },
    creatures: [creature()],
    fighters: [fighter({ character_id: 'ch-1' })],
    effects: [],
    intents: [],
    boss_abilities: [],
    tank_candidates: [{ fighter_id: 'f-ch-1', character_id: 'ch-1', entry_seq: 1 }],
    reward_config: { xp_boost_multiplier: 1, drop_chance_regular: 0.5, drop_chance_rare: 0.75,
      drop_chance_boss: 1, equip_level_min_offset: -3, equip_level_max_offset: 0,
      common_pct: 80, uncommon_pct: 20, consumable_drop_chance: 0.15,
      consumable_level_min_offset: -5, consumable_level_max_offset: 0 },
    loot_items: [], loot_table_entries: [],
    ...overrides,
  };
}

function pending(overrides: Partial<NonNullable<SnapshotCreature['pending_action']>> = {}): NonNullable<SnapshotCreature['pending_action']> {
  return {
    ability_key: 'granite_slam',
    ability_label: 'Granite Slam',
    started_at_tick: 9,
    resolve_at_tick: 11,
    target_mode: 'current_tank_at_resolution', primary_magnitude: 20,
    secondary_magnitude: 0, damage_type: 'physical',
    target_fighter_id: null, target_character_id: null, target_entry_seq: null,
    ...overrides,
  };
}

function bossAbility(overrides: Partial<NodeSnapshot['boss_abilities'][number]> = {}): NodeSnapshot['boss_abilities'][number] {
  return {
    id: 'ba-1', creature_id: 'cr-1', ability_key: 'granite_slam', label: 'Granite Slam',
    weight: 1, windup_ticks: 2, targeting: 'current_tank_at_resolution', cooldown_ticks: 3,
    secondary_magnitude: 0, magnitude: 20, amount_calc: null,
    damage_type: 'physical', effect: null,
    telegraph_text: 'gathers force', resolution_text: 'slams down',
    ...overrides,
  };
}

function absorbEffect(id: string, characterId: string, magnitude: number, overrides: Partial<SnapshotEffect> = {}): SnapshotEffect {
  return {
    id, kind: 'absorb', effect_type: 'force_shield', ability_key: 'force_shield',
    target_character_id: characterId, target_creature_id: null,
    source_character_id: characterId, source_creature_id: null,
    stacks: 1, magnitude, config: {}, expires_at: null, next_due_at: null,
    interval_ms: null, last_pulse_tick: null, is_reservation: false,
    ...overrides,
  };
}

/** An intent row exactly as `node_intent` shapes it. */
function abilityIntent(
  id: string,
  seq: number,
  characterId: string,
  abilityKey: string,
  targetCreatureId: string | null,
): SnapshotIntent {
  return {
    id,
    seq,
    character_id: characterId,
    intent_kind: 'ability',
    ability_key: abilityKey,
    stance_key: null,
    target_creature_id: targetCreatureId,
  };
}

/** Built through the real adapter from an authored record, never hand-shaped. */
const built = buildAbilitySpec({
  classKey: 'warrior',
  classAbilityKey: 'power_strike',
  abilityKey: 'power_strike',
  label: 'Power Strike',
  mechanic: 'weapon_attack',
  targetType: 'enemy',
  activationMode: 'queued',
  damageType: 'physical',
  cpCost: 5,
  cpReservePct: null,
  intervalMs: null,
  amountCalc: {
    version: 2,
    base: 6,
    terms: [{ source: 'stat', stat: 'str', mult: 2, role: 'primary' }],
    rounding: 'floor',
    unit: 'hp',
  },
  durationCalc: null,
  mechanicCalcs: null,
  effectConfig: { accuracy_stat: 'dex', stat: 'str' },
});
if (!('spec' in built)) throw new Error('fixture spec rejected');
const weaponAttack: AbilitySpec = built.spec;

const abilities = new Map<string, AbilitySpec>([
  [weaponAttack.abilityKey, weaponAttack],
  [`warrior:${weaponAttack.abilityKey}`, weaponAttack],
]);

const equipped = (overrides: Record<string, unknown> = {}) => ({
  slot: 'main_hand', item_id: 'item-1', inventory_id: 'inv-1', character_id: 'ch-1',
  durability: 2, max_durability: 100, applied_gems: { garnet: 1 }, stat_override: null,
  base_stats: { str: 2 }, crafted_level: null, item_present: true, item_type: 'equipment',
  weapon_tag: 'dagger', hands: 1, item_level: 1, rarity: 'common', procs: [], ...overrides,
}) as SnapshotFighter['equipment'][number];


describe('combat2 resolver', () => {
  describe('passive CP regeneration', () => {
    const cpFor = (out: ReturnType<typeof resolveNodeTick>, id: string) =>
      out.characters.find(row => row.id === id)?.cp;

    it('uses encounter-local even candidate ticks and is deterministic on retry', () => {
      const odd = snapshot({ encounter: { ...snapshot().encounter, tick: 0, candidate_tick: 1 },
        fighters: [fighter({ character_id: 'ch-1', cp: 10, max_cp: 50 })] });
      const even = snapshot({ encounter: { ...odd.encounter, tick: 1, candidate_tick: 2 }, fighters: odd.fighters });
      const oddProposal = resolveNodeTick(odd, { abilities });
      // A grazing hit may now write the unchanged CP alongside HP.
      expect(cpFor(oddProposal, 'ch-1') ?? 10).toBe(10);
      expect(oddProposal.events.some(event => event.kind === 'passive_cp_regen')).toBe(false);
      const proposal = resolveNodeTick(even, { abilities });
      expect(cpFor(proposal, 'ch-1')).toBe(12);
      expect(resolveNodeTick(even, { abilities })).toEqual(proposal);
      const secondEncounter = snapshot({ encounter: { ...even.encounter, id: 'enc-2' }, fighters: even.fighters });
      expect(cpFor(resolveNodeTick(secondEncounter, { abilities }), 'ch-1')).toBe(12);
    });

    it('uses each fighter effective WIS, not INT, and caps at max CP', () => {
      const input = snapshot({ encounter: { ...snapshot().encounter, candidate_tick: 2 }, fighters: [
        fighter({ character_id: 'ch-int', int: 30, wis: 10, cp: 10, max_cp: 50 }),
        fighter({ character_id: 'ch-wis', int: 10, wis: 19, cp: 10, max_cp: 50 }),
        fighter({ character_id: 'ch-cap', wis: 30, cp: 49, max_cp: 50 }),
      ] });
      const out = resolveNodeTick(input, { abilities });
      expect(cpFor(out, 'ch-int')).toBe(12);
      expect(cpFor(out, 'ch-wis')).toBe(15);
      expect(cpFor(out, 'ch-cap')).toBe(50);
    });

    it('uses equipped WIS for regen and equipped INT+WIS for the authoritative cap', () => {
      const gear = equipped({ applied_gems: {}, base_stats: { int: 4, wis: 4 }, durability: 10 });
      const input = snapshot({ encounter: { ...snapshot().encounter, candidate_tick: 2 }, fighters: [
        fighter({ character_id: 'ch-1', level: 1, int: 10, wis: 10, cp: 30, max_cp: 30,
          equipment: [gear] }),
      ] });
      const out = resolveNodeTick(input, { abilities });
      expect(cpFor(out, 'ch-1')).toBe(34);
      expect(out.events).toContainEqual(expect.objectContaining({ kind: 'passive_cp_regen', amount: 4 }));
    });

    it('does not regenerate dead, departed, non-present, or departing fighters', () => {
      const input = snapshot({ encounter: { ...snapshot().encounter, candidate_tick: 2 }, fighters: [
        fighter({ character_id: 'dead', hp: 0, cp: 10 }),
        fighter({ character_id: 'gone', present: false, cp: 10 }),
        fighter({ character_id: 'departing', cp: 10 }),
      ], pending_events: [{ id: 'depart', event_type: 'fighter_depart_requested',
        actor_character_id: 'departing', actor_creature_id: null, target_character_id: null,
        target_creature_id: null, payload: {}, occurred_at: NOW }] });
      const out = resolveNodeTick(input, { abilities });
      expect(cpFor(out, 'dead')).toBeUndefined();
      expect(cpFor(out, 'gone')).toBeUndefined();
      expect(cpFor(out, 'departing')).toBeUndefined();
      expect(out.events.some(event => event.kind === 'passive_cp_regen')).toBe(false);
    });

    it('preserves reservations and never performs passive HP regeneration', () => {
      const reservation = absorbEffect('reserve', 'ch-1', 12, {
        kind: 'reservation', effect_type: 'cp_reservation', is_reservation: true,
      });
      const input = snapshot({ encounter: { ...snapshot().encounter, candidate_tick: 2 },
        fighters: [fighter({ character_id: 'ch-1', hp: 40, cp: 20, max_cp: 50 })],
        effects: [reservation] });
      const out = resolveNodeTick(input, { abilities });
      expect(cpFor(out, 'ch-1')).toBe(22);
      expect(out.characters.find(row => row.id === 'ch-1')?.hp).toBeLessThanOrEqual(40);
      expect(out.effects_delete).not.toContain('reserve');
      expect(out.effects_update).not.toContainEqual(expect.objectContaining({ id: 'reserve' }));
    });

    it('uses identical behavior in Test Arena and has no food or Inn input', () => {
      const normal = snapshot({ encounter: { ...snapshot().encounter, candidate_tick: 2 },
        fighters: [fighter({ character_id: 'ch-1', cp: 10, max_cp: 50 })] });
      const arena = snapshot({ ...normal, encounter: { ...normal.encounter, test_arena_id: 'arena-1' } });
      expect(cpFor(resolveNodeTick(arena, { abilities }), 'ch-1'))
        .toBe(cpFor(resolveNodeTick(normal, { abilities }), 'ch-1'));
      expect(JSON.stringify(arena)).not.toMatch(/food|inn/i);
    });

    it('applies passive regeneration before accepted intent costs', () => {
      const input = snapshot({ encounter: { ...snapshot().encounter, candidate_tick: 2 },
        fighters: [fighter({ character_id: 'ch-1', cp: 3, max_cp: 50 })],
        creatures: [creature({ ac: 1 })],
        intents: [abilityIntent('intent-after-regen', 1, 'ch-1', 'power_strike', 'cr-1')] });
      const out = resolveNodeTick(input, { abilities });
      expect(out.events).toContainEqual(expect.objectContaining({ kind: 'passive_cp_regen', amount: 2 }));
      expect(out.intent_ids).toContain('intent-after-regen');
      expect(out.events).toContainEqual(expect.objectContaining({ abilityKey: 'power_strike' }));
      expect(cpFor(out, 'ch-1')).toBe(0);
    });
  });

  it('derives equipped stats once and proposes one deterministic durability loss for a landed weapon hit', () => {
    const row = fighter({ character_id: 'ch-1', equipment: [equipped()] });
    const input = snapshot({ fighters: [row], creatures: [creature({ ac: 1 })],
      intents: [abilityIntent('intent-gear', 1, 'ch-1', 'power_strike', 'cr-1')] });
    const result = Array.from({ length: 20 }, (_, index) => resolveNodeTick({ ...input,
      encounter: { ...input.encounter, candidate_tick: index + 1 } }, { abilities }))
      .find(row => row.events.some(event => event.kind === 'attack' && event.actor?.id === 'ch-1' && event.hitQuality !== 'miss'))!;
    expect(result.durability).toEqual([expect.objectContaining({ inventory_id: 'inv-1', durability_before: 2, durability_after: 1, broke: false })]);
    expect(result.events.filter(event => event.kind === 'durability_lost')).toHaveLength(1);
  });

  it('excludes historical absent equipment while preserving offscreen effect attribution and rewards', () => {
    const absentGear = equipped({ base_stats: { cha: 90 }, durability: 10 });
    const input = snapshot({
      creatures: [creature({ hp: 4 })],
      fighters: [fighter({ character_id: 'ch-1', present: false, equipment: [absentGear] })],
      effects: [{
        id: 'offscreen-dot', kind: 'dot', effect_type: 'rend', ability_key: 'rend',
        target_character_id: null, target_creature_id: 'cr-1', source_character_id: 'ch-1',
        source_creature_id: null, stacks: 1, magnitude: 9, config: {},
        expires_at: nowPlus(60_000), next_due_at: nowPlus(-1), interval_ms: 2000,
        last_pulse_tick: 5, is_reservation: false,
      }],
    });
    const out = resolveNodeTick(input, { abilities });
    expect(out.equipment_fence).toEqual([]);
    expect(out.events).toContainEqual(expect.objectContaining({ kind: 'effect_pulse', amount: 4 }));
    expect(out.rewards).toEqual([expect.objectContaining({ character_id: 'ch-1', is_killer: true })]);
  });

  it('keeps equipment fenced when a claim-present fighter departs during resolution', () => {
    const input = snapshot({
      fighters: [fighter({ character_id: 'ch-1', equipment: [equipped()] })],
      creatures: [],
      pending_events: [{
        id: 'depart-equipped', event_type: 'fighter_depart_requested', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { fighter_id: 'f-ch-1', entry_seq: 1, departure_request_id: 'request-equipped',
          origin_node_id: 'node-1', destination_node_id: 'node-2', cost: 1 }, occurred_at: NOW,
      }],
    });
    const out = resolveNodeTick(input, { abilities });
    expect(out.equipment_fence).toEqual([expect.objectContaining({ inventory_id: 'inv-1', fighter_id: 'f-ch-1', entry_seq: 1 })]);
    expect(out.fighters).toContainEqual({ id: 'f-ch-1', present: false });
  });

  it('supports only deterministic authored lifesteal/burst procs without recursion and broken gear grants nothing', () => {
    const proc = { type: 'burst_damage' as const, chance: 1, value: 7, weight: 1, damage_type: 'fire', text: null, trigger: 'on_hit' as const };
    const live = snapshot({ fighters: [fighter({ character_id: 'ch-1', equipment: [equipped({ procs: [proc] })] })],
      creatures: [creature({ ac: 1, hp: 100, max_hp: 100 })], intents: [abilityIntent('intent-proc', 1, 'ch-1', 'power_strike', 'cr-1')] });
    const result = Array.from({ length: 20 }, (_, index) => resolveNodeTick({ ...live,
      encounter: { ...live.encounter, candidate_tick: index + 1 } }, { abilities }))
      .find(row => row.events.some(event => event.kind === 'item_proc_damage'))!;
    expect(result.events.filter(event => event.kind === 'item_proc_damage')).toHaveLength(1);
    const broken = resolveNodeTick({ ...live, fighters: [fighter({ character_id: 'ch-1', equipment: [equipped({ durability: 0 })] })] }, { abilities });
    expect(broken.events.some(event => event.kind.startsWith('item_proc'))).toBe(false);
    expect(broken.durability).toHaveLength(0);
  });
  it('is deterministic for an identical snapshot and candidate tick', () => {
    const a = resolveNodeTick(snapshot(), { abilities });
    const b = resolveNodeTick(snapshot(), { abilities });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('proposes the candidate tick, never the last committed tick', () => {
    const out = resolveNodeTick(snapshot(), { abilities });
    expect(out.tick).toBe(11);
  });

  it('consumes only the intents present in the snapshot', () => {
    const out = resolveNodeTick(
      snapshot({
        intents: [
          abilityIntent('i-1', 7, 'ch-1', 'power_strike', 'cr-1'),
        ],
      }),
      { abilities },
    );
    expect(out.intent_ids).toEqual(['i-1']);
  });

  it('rejects an ability outside the closed catalogue without writing state', () => {
    const out = resolveNodeTick(
      snapshot({
        intents: [
          abilityIntent('i-9', 8, 'ch-1', 'not_a_real_ability', 'cr-1'),
        ],
      }),
      { abilities },
    );
    expect(out.events.some((e) => e.kind === 'action_rejected' && e.outcomeReason === 'unknown_ability')).toBe(true);
    expect(out.rewards).toEqual([]);
  });

  it('spends CP and damages the creature on a landed player action', () => {
    const out = resolveNodeTick(
      snapshot({
        intents: [
          abilityIntent('i-2', 9, 'ch-1', 'power_strike', 'cr-1'),
        ],
      }),
      { abilities },
    );
    const actor = out.characters.find((c) => c.id === 'ch-1');
    expect(actor?.cp).toBe(45);
  });

  it('removes an effect whose wall-clock lifetime lapsed without pulsing it', () => {
    const out = resolveNodeTick(
      snapshot({
        effects: [
          {
            id: 'e-1',
            kind: 'dot',
            effect_type: 'rend',
            ability_key: 'rend',
            target_character_id: null,
            target_creature_id: 'cr-1',
            source_character_id: 'ch-1',
            source_creature_id: null,
            stacks: 1,
            magnitude: 5,
            config: {},
            expires_at: nowPlus(-1000),
            next_due_at: nowPlus(-500),
            interval_ms: 2000,
            last_pulse_tick: 5,
            is_reservation: false,
          },
        ],
      }),
      { abilities },
    );
    expect(out.effects_delete).toContain('e-1');
    expect(out.events.some((e) => e.kind === 'effect_pulse')).toBe(false);
  });

  it('pulses a periodic effect at most once per tick and skips missed pulses', () => {
    const base = snapshot({
      effects: [
        {
          id: 'e-2',
          kind: 'dot',
          effect_type: 'rend',
          ability_key: 'rend',
          target_character_id: null,
          target_creature_id: 'cr-1',
          source_character_id: 'ch-1',
          source_creature_id: null,
          stacks: 1,
          magnitude: 5,
          config: { activated_at_tick: 0, expires_after_tick: 30, interval_ticks: 1, next_pulse_tick: 1 },
          expires_at: nowPlus(60_000),
          next_due_at: nowPlus(-30_000),
          interval_ms: 2000,
          last_pulse_tick: 5,
          is_reservation: false,
        },
      ],
    });
    const out = resolveNodeTick(base, { abilities });
    const pulses = out.events.filter((e) => e.kind === 'effect_pulse');
    expect(pulses).toHaveLength(1);
    expect(pulses[0].amount).toBe(5);
    const update = out.effects_update.find((u) => u.id === 'e-2');
    expect(update?.last_pulse_tick).toBe(11);
    // Compatibility timestamps advance one cadence only; overdue wall time can
    // never create a catch-up burst inside this committed encounter tick.
    expect(Date.parse(update!.next_due_at!)).toBe(Date.parse(NOW) - 28_000);
  });

  it('never pulses the same effect twice for the same tick', () => {
    const out = resolveNodeTick(
      snapshot({
        effects: [
          {
            id: 'e-3', kind: 'dot', effect_type: 'rend', ability_key: 'rend',
            target_character_id: null, target_creature_id: 'cr-1',
            source_character_id: 'ch-1', source_creature_id: null,
            stacks: 1, magnitude: 5, config: {},
            expires_at: nowPlus(60_000), next_due_at: nowPlus(-1),
            interval_ms: 2000, last_pulse_tick: 11, is_reservation: false,
          },
        ],
      }),
      { abilities },
    );
    expect(out.events.some((e) => e.kind === 'effect_pulse')).toBe(false);
  });

  it('attributes an offscreen damage-over-time kill to the effect source', () => {
    const out = resolveNodeTick(
      snapshot({
        creatures: [creature({ hp: 4 })],
        fighters: [fighter({ character_id: 'ch-1', present: false })],
        effects: [
          {
            id: 'e-4', kind: 'dot', effect_type: 'rend', ability_key: 'rend',
            target_character_id: null, target_creature_id: 'cr-1',
            source_character_id: 'ch-1', source_creature_id: null,
            stacks: 1, magnitude: 9, config: {},
            expires_at: nowPlus(60_000), next_due_at: nowPlus(-1),
            interval_ms: 2000, last_pulse_tick: 5, is_reservation: false,
          },
        ],
      }),
      { abilities },
    );
    const death = out.events.find((e) => e.kind === 'creature_died');
    expect(death?.meta?.killedBy).toBe('ch-1');
    expect(out.rewards).toHaveLength(1);
    expect(out.rewards[0]).toMatchObject({ creature_id: 'cr-1', spawn_seq: 3, character_id: 'ch-1', is_killer: true });
  });

  it('writes a pending action for a telegraphed boss ability and skips the autoattack', () => {
    const out = resolveNodeTick(
      snapshot({
        boss_abilities: [bossAbility()],
      }),
      { abilities },
    );
    expect(out.events.some((e) => e.kind === 'boss_telegraph')).toBe(true);
    expect(out.events.some((e) => e.kind === 'creature_attack')).toBe(false);
    expect(out.creatures[0].pending_action).toEqual({
      ability_key: 'granite_slam', ability_label: 'Granite Slam',
      started_at_tick: 11, resolve_at_tick: 13,
      target_mode: 'current_tank_at_resolution', primary_magnitude: 20,
      secondary_magnitude: 0, damage_type: 'physical',
      target_fighter_id: null, target_character_id: null, target_entry_seq: null,
    });
    expect(out.events.find((event) => event.kind === 'boss_telegraph')?.target).toBeUndefined();
  });

  it('retains combat/death events but suppresses rewards for an authoritative test encounter', () => {
    const base = snapshot({
      encounter: { ...snapshot().encounter, test_arena_id: '22222222-2222-4222-8222-222222222222' },
      creatures: [creature({ hp: 4 })],
      fighters: [fighter({ character_id: 'ch-1', present: false })],
      effects: [{
        id: 'test-dot', kind: 'dot', effect_type: 'rend', ability_key: 'rend',
        target_character_id: null, target_creature_id: 'cr-1', source_character_id: 'ch-1', source_creature_id: null,
        stacks: 1, magnitude: 9, config: {}, expires_at: nowPlus(60_000), next_due_at: nowPlus(-1),
        interval_ms: 2000, last_pulse_tick: 5, is_reservation: false,
      }],
    });
    const out = resolveNodeTick(base, { abilities });
    expect(out.events.some((event) => event.kind === 'creature_died')).toBe(true);
    expect(out.creatures).toContainEqual(expect.objectContaining({ id: 'nc-1', hp: 0, is_alive: false }));
    expect(out.rewards).toEqual([]);
  });

  it('hits the current tank exactly once at resolution', () => {
    const input = snapshot({
        creatures: [creature({ pending_action: pending({ damage_type: 'fire' }) })],
        boss_abilities: [bossAbility({ damage_type: 'fire' })],
      });
    const out = resolveNodeTick(input, { abilities });
    expect(resolveNodeTick(input, { abilities })).toEqual(out);
    expect(out.creatures[0].pending_action).toBeNull();
    expect(out.events.filter((e) => e.kind === 'creature_attack' && e.abilityKey === 'granite_slam')).toHaveLength(1);
    expect(out.events.find((e) => e.kind === 'creature_attack' && e.abilityKey === 'granite_slam')?.meta)
      .toMatchObject({ damageType: 'fire' });
    expect(out.events.filter((e) => e.kind === 'boss_cast_evaded')).toHaveLength(0);
  });

  it('gives the empty-ground result when nobody is present at resolution', () => {
    const out = resolveNodeTick(
      snapshot({
        creatures: [creature({ pending_action: pending() })],
        fighters: [fighter({ character_id: 'ch-1', present: false })],
        boss_abilities: [bossAbility()],
      }),
      { abilities },
    );
    expect(out.events.filter((e) => e.kind === 'boss_cast_evaded')).toHaveLength(1);
    expect(out.characters.find((c) => c.id === 'ch-1')?.hp ?? 100).toBe(100);
    expect(out.boss_cooldowns).toEqual([expect.objectContaining({ ability_key: 'granite_slam', next_available_tick: 14 })]);
  });

  it('uses one action category at cast start, windup, resolution, and cooldown boundaries', () => {
    const start = resolveNodeTick(snapshot({ boss_abilities: [bossAbility()] }), { abilities });
    expect(start.events.filter(event => event.actor?.type === 'creature').map(event => event.kind)).toEqual(['boss_telegraph']);

    const windup = resolveNodeTick(snapshot({
      encounter: { ...snapshot().encounter, candidate_tick: 12 },
      creatures: [creature({ pending_action: pending({ started_at_tick: 11, resolve_at_tick: 13 }) })],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(windup.events.filter(event => event.actor?.type === 'creature')).toEqual([]);
    expect(windup.creatures[0].pending_action).not.toBeNull();

    const resolution = resolveNodeTick(snapshot({
      encounter: { ...snapshot().encounter, candidate_tick: 13 },
      creatures: [creature({ pending_action: pending({ started_at_tick: 11, resolve_at_tick: 13 }) })],
      fighters: [fighter({ character_id: 'ch-1', ac: -100 })], boss_abilities: [bossAbility()],
    }), { abilities });
    expect(resolution.events.filter(event => event.kind === 'creature_attack')).toHaveLength(1);
    expect(resolution.events.find(event => event.kind === 'creature_attack')?.abilityKey).toBe('granite_slam');
    expect(resolution.boss_cooldowns).toEqual([expect.objectContaining({ next_available_tick: 16 })]);

    const cooldown = resolveNodeTick(snapshot({
      encounter: { ...snapshot().encounter, candidate_tick: 15 },
      fighters: [fighter({ character_id: 'ch-1', ac: -100 })], boss_abilities: [bossAbility()],
      boss_cooldowns: [{ encounter_id: 'enc-1', node_creature_id: 'nc-1', creature_id: 'cr-1', spawn_seq: 3,
        ability_key: 'granite_slam', next_available_tick: 16 }],
    }), { abilities });
    expect(cooldown.events.filter(event => event.kind === 'creature_attack')).toHaveLength(1);
    expect(cooldown.events[0].abilityKey).toBeUndefined();

    const eligible = resolveNodeTick(snapshot({
      encounter: { ...snapshot().encounter, candidate_tick: 16 }, boss_abilities: [bossAbility()],
      boss_cooldowns: [{ encounter_id: 'enc-1', node_creature_id: 'nc-1', creature_id: 'cr-1', spawn_seq: 3,
        ability_key: 'granite_slam', next_available_tick: 16 }],
    }), { abilities });
    expect(eligible.events.filter(event => event.actor?.type === 'creature').map(event => event.kind))
      .toEqual(['boss_telegraph']);
  });

  it('hits all and only living present fighters for AoE in deterministic order', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ pending_action: pending({ target_mode: 'all_present_at_resolution' }) })],
      fighters: [fighter({ character_id: 'ch-b', entry_seq: 2, ac: -100 }),
        fighter({ character_id: 'ch-a', entry_seq: 1, ac: -100 }),
        fighter({ character_id: 'ch-away', entry_seq: 3, present: false, ac: -100 }),
        fighter({ character_id: 'ch-dead', entry_seq: 4, hp: 0, ac: -100 })],
      boss_abilities: [bossAbility({ targeting: 'all_present_at_resolution' })],
    }), { abilities });
    expect(out.events.filter(event => event.abilityKey === 'granite_slam').map(event => event.target?.id))
      .toEqual(['ch-a', 'ch-b']);
  });

  it('applies hybrid primary damage to the tank and secondary damage to every other present fighter', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ pending_action: pending({ target_mode: 'tank_plus_others', primary_magnitude: 24,
        secondary_magnitude: 10 }) })],
      fighters: [fighter({ character_id: 'ch-tank', id: 'f-tank', entry_seq: 2, ac: -100 }),
        fighter({ character_id: 'ch-other', id: 'f-other', entry_seq: 1, ac: -100 })],
      tank_candidates: [{ fighter_id: 'f-tank', character_id: 'ch-tank', entry_seq: 2 }],
      boss_abilities: [bossAbility({ targeting: 'tank_plus_others', magnitude: 24, secondary_magnitude: 10 })],
    }), { abilities });
    const hits = out.events.filter(event => event.abilityKey === 'granite_slam');
    expect(hits.map(event => event.target?.id)).toEqual(['ch-tank', 'ch-other']);
    expect(hits.filter(event => event.target?.id === 'ch-tank')).toHaveLength(1);
    expect(hits.filter(event => event.target?.id === 'ch-other')).toHaveLength(1);
  });

  it('targets a new current tank when the earlier fighter leaves', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ pending_action: pending() })],
      fighters: [
        fighter({ character_id: 'ch-1', present: false }),
        fighter({ character_id: 'ch-2', entry_seq: 2 }),
      ],
      tank_candidates: [{ fighter_id: 'f-ch-2', character_id: 'ch-2', entry_seq: 2 }],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(out.events.filter((event) => event.kind === 'boss_cast_evaded')).toHaveLength(0);
    expect(out.events.find((event) => event.abilityKey === 'granite_slam')?.target?.id).toBe('ch-2');
    expect(out.characters.find((character) => character.id === 'ch-2')?.hp).toBeLessThan(100);
  });

  it('can target the original character after re-entry changes entry_seq', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ pending_action: pending() })],
      fighters: [fighter({ character_id: 'ch-1', entry_seq: 2 })],
      tank_candidates: [{ fighter_id: 'f-ch-1', character_id: 'ch-1', entry_seq: 2 }],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(out.events.filter((event) => event.kind === 'boss_cast_evaded')).toHaveLength(0);
    expect(out.events.find((event) => event.abilityKey === 'granite_slam')?.target?.id).toBe('ch-1');
  });

  it('lets a newly entered fighter become the resolution-time tank', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ pending_action: pending() })],
      fighters: [fighter({ character_id: 'ch-2', entry_seq: 7 })],
      tank_candidates: [{ fighter_id: 'f-ch-2', character_id: 'ch-2', entry_seq: 7 }],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(out.events.filter((event) => event.kind === 'boss_cast_evaded')).toHaveLength(0);
    expect(out.events.find((event) => event.abilityKey === 'granite_slam')?.target?.id).toBe('ch-2');
  });

  it('starts a later new cast without freezing the newly authoritative tank', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ tank_fighter_id: 'f-ch-2' })],
      fighters: [
        fighter({ character_id: 'ch-1', entry_seq: 1 }),
        fighter({ character_id: 'ch-2', entry_seq: 7 }),
      ],
      tank_candidates: [{ fighter_id: 'f-ch-2', character_id: 'ch-2', entry_seq: 7 }],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(out.creatures[0].pending_action).toMatchObject({
      target_mode: 'current_tank_at_resolution',
      target_fighter_id: null, target_character_id: null, target_entry_seq: null,
    });
  });

  it('does not create a future-acquiring cast without a valid start target', () => {
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', present: false })],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(out.creatures.find((state) => state.id === 'nc-1')?.pending_action).toBeNull();
    expect(out.events.filter((event) => event.kind === 'boss_cast_evaded')).toHaveLength(1);
    expect(out.events.some((event) => event.kind === 'boss_telegraph')).toBe(false);
  });

  it('fences a pending cast from a different creature spawn', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ spawn_seq: 4, pending_action: pending() })],
      boss_abilities: [bossAbility({ spawn_seq: 3 })],
    }), { abilities });
    expect(out.events).toContainEqual(expect.objectContaining({ kind: 'boss_cast_evaded', outcomeReason: 'ability_missing' }));
    expect(out.creatures[0].pending_action).toBeNull();
  });

  it('clears a dead boss pending cast without resolving damage', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ hp: 0, is_alive: false, pending_action: pending() })],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(out.creatures[0].pending_action).toBeNull();
    expect(out.events.some((event) => event.kind === 'creature_attack')).toBe(false);
  });

  it('clears a wind-up when the boss dies earlier in the same tick', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ hp: 1, pending_action: pending({ resolve_at_tick: 12 }) })],
      intents: [abilityIntent('kill-boss', 1, 'ch-1', 'power_strike', 'cr-1')],
      boss_abilities: [bossAbility()],
    }), { abilities });
    expect(out.creatures[0]).toMatchObject({ hp: 0, is_alive: false, pending_action: null });
    expect(out.events.filter((event) => event.kind === 'creature_died')).toHaveLength(1);
    expect(out.rewards).toHaveLength(1);
    expect(out.events.some((event) => event.kind === 'creature_attack')).toBe(false);
  });

  it('does not invent XP for a qualified recipient whose level is absent from the snapshot', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ hp: 1 })],
      participation: [{ creature_id: 'cr-1', spawn_seq: 3, character_id: 'unknown-recipient',
        qualification: 'qualified', qualified_by: 'damage', party_id_at_qualification: null }],
      effects: [{ id: 'unknown-level-dot', kind: 'dot', effect_type: 'rend', ability_key: 'rend',
        target_character_id: null, target_creature_id: 'cr-1', source_character_id: 'unknown-recipient',
        source_creature_id: null, stacks: 1, magnitude: 9, config: {}, expires_at: nowPlus(60_000),
        next_due_at: nowPlus(-1), interval_ms: 2000, last_pulse_tick: 5, is_reservation: false }],
    }), { abilities });
    expect(out.events.some(event => event.kind === 'creature_died')).toBe(true);
    expect(out.rewards.some(reward => reward.character_id === 'unknown-recipient')).toBe(false);
    expect(out.events.some(event => event.kind === 'xp_reward' && event.actor?.id === 'unknown-recipient')).toBe(false);
  });

  it('pays only characters durably qualified for this spawn, exactly once each', () => {
    const out = resolveNodeTick(
      snapshot({
        creatures: [creature({ hp: 1 })],
        fighters: [
          fighter({ character_id: 'ch-1', party_id: 'p-1', entry_seq: 1 }),
          fighter({ character_id: 'ch-2', party_id: 'p-1', entry_seq: 2 }),
          fighter({ character_id: 'ch-3', party_id: 'p-2', entry_seq: 3 }),
        ],
        effects: [
          {
            id: 'e-5', kind: 'dot', effect_type: 'rend', ability_key: 'rend',
            target_character_id: null, target_creature_id: 'cr-1',
            source_character_id: 'ch-1', source_creature_id: null,
            stacks: 1, magnitude: 9, config: {},
            expires_at: nowPlus(60_000), next_due_at: nowPlus(-1),
            interval_ms: 2000, last_pulse_tick: 5, is_reservation: false,
          },
        ],
      }),
      { abilities },
    );
    // ch-2 and ch-3 never interacted with this spawn: party membership alone is
    // not qualification, so only the damage-over-time source is paid.
    const ids = out.rewards.map((r) => r.character_id).sort();
    expect(ids).toEqual(['ch-1']);
  });

  it('preserves party-size XP, humanoid CHA gold splitting, and final-hit attribution', () => {
    const participants = [
      { creature_id: 'cr-1', spawn_seq: 3, character_id: 'ch-1', qualification: 'qualified' as const, qualified_by: 'damage', party_id_at_qualification: 'p-1' },
      { creature_id: 'cr-1', spawn_seq: 3, character_id: 'ch-2', qualification: 'qualified' as const, qualified_by: 'damage', party_id_at_qualification: 'p-1' },
    ];
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ hp: 1, is_humanoid: true, gold_enabled: true, gold_min: 20, gold_max: 20, gold_chance: 1 })],
      fighters: [fighter({ character_id: 'ch-1', party_id: 'p-1', cha: 10 }), fighter({ character_id: 'ch-2', party_id: 'p-1', cha: 20 })],
      participation: participants,
      effects: [{ id: 'gold-dot', kind: 'dot', effect_type: 'rend', ability_key: 'rend', target_character_id: null,
        target_creature_id: 'cr-1', source_character_id: 'ch-1', source_creature_id: null, stacks: 1, magnitude: 9,
        config: {}, expires_at: nowPlus(60_000), next_due_at: nowPlus(-1), interval_ms: 2000, last_pulse_tick: 5, is_reservation: false }],
    }), { abilities });
    expect(out.rewards).toHaveLength(2);
    expect(out.rewards.every((reward) => reward.xp_awarded === 57)).toBe(true);
    expect(out.rewards.every((reward) => reward.gold_awarded === 11)).toBe(true);
    expect(out.rewards.find((reward) => reward.character_id === 'ch-1')?.is_killer).toBe(true);
    expect(out.rewards.find((reward) => reward.character_id === 'ch-2')?.is_killer).toBe(false);
  });

  it('resolves item-pool loot deterministically and fences it to the creature life', () => {
    const base = snapshot({
      creatures: [creature({ hp: 1, loot_mode: 'item_pool', item_source: 'world_pool', drop_chance: 1 })],
      loot_items: [{ id: 'item-1', name: 'Iron Blade', level: 10, rarity: 'common', item_type: 'equipment', world_drop: true, is_soulbound: false, drop_weight: 10 }],
      effects: [{ id: 'loot-dot', kind: 'dot', effect_type: 'rend', ability_key: 'rend', target_character_id: null,
        target_creature_id: 'cr-1', source_character_id: 'ch-1', source_creature_id: null, stacks: 1, magnitude: 9,
        config: {}, expires_at: nowPlus(60_000), next_due_at: nowPlus(-1), interval_ms: 2000, last_pulse_tick: 5, is_reservation: false }],
    });
    const a = resolveNodeTick(base, { abilities });
    const b = resolveNodeTick(base, { abilities });
    expect(a.loot).toEqual(b.loot);
    expect(a.loot).toContainEqual(expect.objectContaining({ node_creature_id: 'nc-1', creature_id: 'cr-1', spawn_seq: 3, item_id: 'item-1', outcome: 'dropped' }));
  });

  it('records no-drop and fails closed for unique table loot', () => {
    const kill = (c: SnapshotCreature, items: NodeSnapshot['loot_items'] = [], entries: NodeSnapshot['loot_table_entries'] = []) => resolveNodeTick(snapshot({
      creatures: [c], loot_items: items, loot_table_entries: entries,
      effects: [{ id: 'table-dot', kind: 'dot', effect_type: 'rend', ability_key: 'rend', target_character_id: null,
        target_creature_id: 'cr-1', source_character_id: 'ch-1', source_creature_id: null, stacks: 1, magnitude: 9,
        config: {}, expires_at: nowPlus(60_000), next_due_at: nowPlus(-1), interval_ms: 2000, last_pulse_tick: 5, is_reservation: false }],
    }), { abilities });
    expect(kill(creature({ hp: 1, loot_mode: 'item_pool', item_source: 'world_pool', drop_chance: 0 })).loot).toContainEqual(expect.objectContaining({ outcome: 'no_drop' }));
    const unique = { id: 'unique-1', name: 'Crown', level: 10, rarity: 'unique', item_type: 'equipment', world_drop: false, is_soulbound: false, drop_weight: 10 };
    expect(kill(creature({ hp: 1, loot_mode: 'legacy_table', item_source: 'assigned_table', loot_table_id: 'table-1', drop_chance: 1 }), [unique],
      [{ loot_table_id: 'table-1', item_id: 'unique-1', weight: 10 }]).loot).toContainEqual(expect.objectContaining({ outcome: 'unique_rejected', item_id: null }));
  });

  it.each([['regular',1],['rare',2],['boss',4]] as const)('awards %s salvage in full to every qualified recipient', (rarity,amount) => {
    const out=resolveNodeTick(snapshot({creatures:[creature({hp:1,rarity,salvage_enabled:true})],participation:[
      {creature_id:'cr-1',spawn_seq:3,character_id:'ch-1',qualification:'qualified',qualified_by:'damage',party_id_at_qualification:null},
      {creature_id:'cr-1',spawn_seq:3,character_id:'ch-2',qualification:'qualified',qualified_by:'damage',party_id_at_qualification:null}],
      fighters:[fighter({character_id:'ch-1'}),fighter({character_id:'ch-2'})],effects:[{id:'kill',kind:'dot',effect_type:'rend',ability_key:'rend',target_character_id:null,target_creature_id:'cr-1',source_character_id:'ch-1',source_creature_id:null,stacks:1,magnitude:9,config:{},expires_at:nowPlus(60000),next_due_at:nowPlus(-1),interval_ms:2000,last_pulse_tick:5,is_reservation:false}]}),{abilities});
    expect(out.rewards.map(r=>r.salvage_awarded)).toEqual([amount,amount]);
  });

  it('uses the unique source exclusively and proposes a successful roll without materializing it',()=>{
    const item={id:'unique-1',name:'Crown',level:10,rarity:'unique',item_type:'equipment',world_drop:false,is_soulbound:false,drop_weight:1};
    const out=resolveNodeTick(snapshot({creatures:[creature({hp:1,item_source:'unique_boss_drop',unique_item_id:item.id,unique_drop_chance:1})],loot_items:[item],effects:[{id:'kill',kind:'dot',effect_type:'rend',ability_key:'rend',target_character_id:null,target_creature_id:'cr-1',source_character_id:'ch-1',source_creature_id:null,stacks:1,magnitude:9,config:{},expires_at:nowPlus(60000),next_due_at:nowPlus(-1),interval_ms:2000,last_pulse_tick:5,is_reservation:false}]}),{abilities});
    expect(out.loot).toEqual([expect.objectContaining({mode:'unique_boss_drop',outcome:'unique_candidate',item_id:'unique-1'})]);
  });

  it('never falls through from none or a failed unique roll', () => {
    const unique={id:'unique-1',name:'Crown',level:10,rarity:'unique',item_type:'equipment',world_drop:false,is_soulbound:false,drop_weight:1};
    const ordinary={id:'item-1',name:'Blade',level:10,rarity:'common',item_type:'equipment',world_drop:true,is_soulbound:false,drop_weight:1};
    const killed=(over:Partial<SnapshotCreature>)=>resolveNodeTick(snapshot({creatures:[creature({hp:1,...over})],loot_items:[unique,ordinary],loot_table_entries:[{loot_table_id:'table-1',item_id:ordinary.id,weight:1}],effects:[{id:'kill',kind:'dot',effect_type:'rend',ability_key:'rend',target_character_id:null,target_creature_id:'cr-1',source_character_id:'ch-1',source_creature_id:null,stacks:1,magnitude:9,config:{},expires_at:nowPlus(60000),next_due_at:nowPlus(-1),interval_ms:2000,last_pulse_tick:5,is_reservation:false}]}),{abilities});
    expect(killed({item_source:'none',loot_table_id:'table-1',loot_table:[{type:'item',item_id:ordinary.id,chance:1,min:null,max:null}]}).loot).toEqual([]);
    expect(killed({item_source:'unique_boss_drop',unique_item_id:unique.id,unique_drop_chance:0}).loot).toEqual([
      expect.objectContaining({mode:'unique_boss_drop',outcome:'no_drop',item_id:null}),
    ]);
  });

  it('keeps assigned-table and world-pool selection mutually exclusive', () => {
    const world={id:'world',name:'World Blade',level:10,rarity:'common',item_type:'equipment',world_drop:true,is_soulbound:false,drop_weight:1};
    const table={id:'table',name:'Table Blade',level:10,rarity:'common',item_type:'equipment',world_drop:false,is_soulbound:false,drop_weight:1};
    const base={loot_items:[world,table],loot_table_entries:[{loot_table_id:'table-1',item_id:table.id,weight:1}],effects:[{id:'kill',kind:'dot',effect_type:'rend',ability_key:'rend',target_character_id:null,target_creature_id:'cr-1',source_character_id:'ch-1',source_creature_id:null,stacks:1,magnitude:9,config:{},expires_at:nowPlus(60000),next_due_at:nowPlus(-1),interval_ms:2000,last_pulse_tick:5,is_reservation:false}]};
    const assigned=resolveNodeTick(snapshot({...base,creatures:[creature({hp:1,item_source:'assigned_table',loot_table_id:'table-1',drop_chance:1})]}),{abilities});
    expect(assigned.loot).toEqual([expect.objectContaining({mode:'legacy_table',item_id:'table'})]);
    const pooled=resolveNodeTick(snapshot({...base,creatures:[creature({hp:1,item_source:'world_pool',drop_chance:1})]}),{abilities});
    expect(pooled.loot.some(entry=>entry.mode==='legacy_table'||entry.item_id==='table')).toBe(false);
  });

  it('keeps an unengaged non-aggressive creature idle on entry', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ engaged: false, is_aggressive: false })],
      pending_events: [{
        id: 'enter-1', event_type: 'fighter_entered', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW,
      }],
    }), { abilities });
    expect(out.events.filter((event) => event.kind === 'creature_attack')).toEqual([]);
  });

  it('resolves one entry opportunity per engaged creature through the attack pipeline', () => {
    const out = resolveNodeTick(snapshot({
      pending_events: [{
        id: 'enter-1', event_type: 'fighter_entered', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW,
      }],
    }), { abilities });
    const attacks = out.events.filter((event) => event.kind === 'creature_attack');
    expect(attacks).toHaveLength(2); // entry opportunity, then the ordinary tank action
    expect(attacks[0].meta).toMatchObject({ opportunityKind: 'entry', transitionEventId: 'enter-1', spawnSeq: 3 });
    expect(out.pending_event_ids).toEqual(['enter-1']);
  });

  it('first hostile intent engages once, opens against every present fighter, and skips the normal attack', () => {
    const out = resolveNodeTick(snapshot({
      creatures: [creature({ engaged: false, is_aggressive: false })],
      fighters: [fighter({ character_id: 'ch-1' }), fighter({ character_id: 'ch-2' })],
      intents: [abilityIntent('intent-1', 1, 'ch-1', 'power_strike', 'cr-1')],
    }), { abilities });
    expect(out.events.filter((event) => event.kind === 'creature_engaged')).toHaveLength(1);
    const openings = out.events.filter((event) => event.meta?.opportunityKind === 'engagement_opening');
    expect(openings).toHaveLength(2);
    expect(out.participation).toContainEqual(expect.objectContaining({ creature_id: 'cr-1', spawn_seq: 3, character_id: 'ch-1' }));
  });

  it('persists progressive absorb consumption across opportunity and ordinary attacks', () => {
    const shield = absorbEffect('absorb-1', 'ch-1', 100);
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', ac: -100 })],
      creatures: [creature({ id: 'nc-1', creature_id: 'cr-1' }), creature({ id: 'nc-2', creature_id: 'cr-2' })],
      effects: [shield],
      pending_events: [{
        id: 'enter-1', event_type: 'fighter_entered', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW,
      }],
    }), { abilities });
    const absorbed = out.events
      .filter((event) => event.kind === 'creature_attack')
      .map((event) => Number(event.meta?.absorbed ?? 0));
    const totalAbsorbed = absorbed.reduce((sum, value) => sum + value, 0);
    expect(absorbed.length).toBe(4);
    expect(totalAbsorbed).toBeGreaterThan(0);
    expect(out.effects_update).toEqual([{ id: shield.id, magnitude: shield.magnitude! - totalAbsorbed }]);
    expect(out.effects_delete).not.toContain(shield.id);
  });

  it('consumes multiple absorb effects in captured order and deletes only exhausted pools', () => {
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', ac: -100 })],
      effects: [absorbEffect('first', 'ch-1', 2), absorbEffect('second', 'ch-1', 100)],
    }), { abilities });
    const absorbed = Number(out.events.find((event) => event.kind === 'creature_attack')?.meta?.absorbed ?? 0);
    expect(absorbed).toBeGreaterThan(2);
    expect(out.effects_delete).toContain('first');
    expect(out.effects_update).toEqual([{ id: 'second', magnitude: 102 - absorbed }]);
  });

  it('does not consume absorb after a fully blocking effect', () => {
    const input = snapshot({
      fighters: [fighter({ character_id: 'ch-1', ac: -100, equipment: [
        equipped({ slot: 'off_hand', weapon_tag: 'shield', inventory_id: 'shield-inv', item_id: 'shield-item', hands: null }),
      ] })],
      effects: [
        absorbEffect('shield', 'ch-1', 20),
        { ...absorbEffect('block', 'ch-1', 999), kind: 'block', effect_type: 'block',
          ability_key: 'shield_wall', config: { block_chance: 0.95 } },
      ],
    });
    let out = resolveNodeTick(input, { abilities });
    for (let seed = 2; Number(out.events.find(event => event.kind === 'creature_attack')?.meta?.blocked ?? 0) === 0; seed++) {
      input.encounter.id = `enc-${seed}`;
      out = resolveNodeTick(input, { abilities });
    }
    expect(out.events.find((event) => event.kind === 'creature_attack')?.meta?.absorbed).toBe(0);
    expect(out.effects_update).toEqual([]);
    expect(out.effects_delete).toEqual([]);
  });

  it('does not consume absorb on a missed attack', () => {
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', equipment: [equipped({ slot: 'head', inventory_id: 'helm-inv', item_id: 'helm-item',
        weapon_tag: null, hands: null, base_stats: { ac: 10_000 }, applied_gems: {} })] })],
      effects: [absorbEffect('shield', 'ch-1', 20)],
    }), { abilities });
    expect(out.events.find((event) => event.kind === 'creature_attack')?.hitQuality).toBe('miss');
    expect(out.effects_update).toEqual([]);
    expect(out.effects_delete).toEqual([]);
  });

  it('keeps absorb pools isolated by character and uses the reduced pool next tick', () => {
    const first = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', ac: -100 }), fighter({ character_id: 'ch-2' })],
      effects: [absorbEffect('shield-1', 'ch-1', 100), absorbEffect('shield-2', 'ch-2', 100)],
    }), { abilities });
    expect(first.effects_update).toHaveLength(1);
    expect(first.effects_update[0].id).toBe('shield-1');
    expect(first.effects_update[0].magnitude).toBeLessThan(100);

    const second = resolveNodeTick(snapshot({
      encounter: { ...snapshot().encounter, tick: 11, candidate_tick: 12 },
      fighters: [fighter({ character_id: 'ch-1', ac: -100 })],
      effects: [absorbEffect('shield-1', 'ch-1', first.effects_update[0].magnitude!)],
    }), { abilities });
    const secondAbsorbed = Number(second.events.find((event) => event.kind === 'creature_attack')?.meta?.absorbed ?? 0);
    expect(second.effects_update[0]?.magnitude ?? 0).toBe(first.effects_update[0].magnitude! - secondAbsorbed);
  });

  it('keeps a Force Shield reservation when its absorb pool is depleted', () => {
    const reservation = {
      ...absorbEffect('reservation', 'ch-1', 5),
      kind: 'reservation', effect_type: 'cp_reservation', is_reservation: true,
    };
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', ac: -100 })],
      effects: [absorbEffect('shield', 'ch-1', 1), reservation],
    }), { abilities });
    expect(out.effects_delete).toContain('shield');
    expect(out.effects_delete).not.toContain('reservation');
  });

  it('retargets ordinary attacks after a surviving flee using captured fallback order', () => {
    const fighters = [
      fighter({ character_id: 'ch-solo', id: 'f-solo', entry_seq: 3, hp: 500, max_hp: 500, ac: -100 }),
      fighter({ character_id: 'ch-tank', id: 'f-tank', entry_seq: 2, hp: 500, max_hp: 500 }),
      fighter({ character_id: 'ch-leader', id: 'f-leader', entry_seq: 1, hp: 500, max_hp: 500 }),
    ];
    const out = resolveNodeTick(snapshot({
      fighters,
      creatures: [creature({ tank_fighter_id: 'f-solo' })],
      tank_candidates: [
        { fighter_id: 'f-solo', character_id: 'ch-solo', entry_seq: 3 },
        { fighter_id: 'f-tank', character_id: 'ch-tank', entry_seq: 2 },
        { fighter_id: 'f-leader', character_id: 'ch-leader', entry_seq: 1 },
      ],
      pending_events: [{
        id: 'exit-1', event_type: 'fighter_exit_requested', actor_character_id: 'ch-solo',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { fighter_id: 'f-solo', entry_seq: 3 }, occurred_at: NOW,
      }],
    }), { abilities });
    const attacks = out.events.filter((event) => event.kind === 'creature_attack');
    expect(attacks[0].target?.id).toBe('ch-solo');
    expect(attacks.at(-1)?.target?.id).toBe('ch-tank');
    expect(out.events.filter((event) => event.kind === 'fighter_fled')).toHaveLength(1);
    expect(out.creatures).toContainEqual(expect.objectContaining({ id: 'nc-1', tank_fighter_id: 'f-tank' }));
  });

  it('uses the party leader only after the designated candidate becomes ineligible', () => {
    const out = resolveNodeTick(snapshot({
      fighters: [
        fighter({ character_id: 'ch-tank', id: 'f-tank', hp: 0 }),
        fighter({ character_id: 'ch-leader', id: 'f-leader' }),
      ],
      tank_candidates: [
        { fighter_id: 'f-tank', character_id: 'ch-tank', entry_seq: 1 },
        { fighter_id: 'f-leader', character_id: 'ch-leader', entry_seq: 1 },
      ],
    }), { abilities });
    expect(out.events.find((event) => event.kind === 'creature_attack')?.target?.id).toBe('ch-leader');
  });

  it('emits no ordinary attack when no captured candidate remains eligible', () => {
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', present: false })],
      tank_candidates: [{ fighter_id: 'f-ch-1', character_id: 'ch-1', entry_seq: 1 }],
    }), { abilities });
    expect(out.events.some((event) => event.kind === 'creature_attack')).toBe(false);
    expect(out.creatures).toContainEqual(expect.objectContaining({ tank_fighter_id: null }));
  });

  it('resolves a dynamic telegraph against the remaining current tank after a flee', () => {
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1' }), fighter({ character_id: 'ch-2' })],
      tank_candidates: [
        { fighter_id: 'f-ch-1', character_id: 'ch-1', entry_seq: 1 },
        { fighter_id: 'f-ch-2', character_id: 'ch-2', entry_seq: 1 },
      ],
      creatures: [creature({ pending_action: pending() })],
      boss_abilities: [bossAbility()],
      pending_events: [{
        id: 'exit-1', event_type: 'fighter_exit_requested', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW,
      }],
    }), { abilities });
    expect(out.events.some((event) => event.kind === 'boss_cast_evaded')).toBe(false);
    expect(out.events.some((event) => event.abilityKey === 'granite_slam' && event.target?.id === 'ch-2')).toBe(true);
  });

  it('fails a flee when exit opportunities kill the fighter and never attacks them afterward', () => {
    const out = resolveNodeTick(snapshot({
      fighters: [fighter({ character_id: 'ch-1', hp: 1, max_hp: 100, ac: -100 })],
      pending_events: [{
        id: 'exit-killed', event_type: 'fighter_exit_requested', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW,
      }],
    }), { abilities });
    expect(out.events.filter((event) => event.kind === 'fighter_exit_failed')).toHaveLength(1);
    expect(out.events.some((event) => event.kind === 'fighter_fled')).toBe(false);
    expect(out.events.filter((event) => event.kind === 'creature_attack')).toHaveLength(1);
    expect(out.creatures).toContainEqual(expect.objectContaining({ tank_fighter_id: null }));
  });

  it('proposes one fenced movement after one opportunity when the departing fighter survives', () => {
    const out = resolveNodeTick(snapshot({ pending_events: [{
      id: 'depart-1', event_type: 'fighter_depart_requested', actor_character_id: 'ch-1',
      actor_creature_id: null, target_character_id: null, target_creature_id: null,
      payload: { departure_request_id: 'request-1', fighter_id: 'f-ch-1', entry_seq: 1,
        origin_node_id: 'node-a', destination_node_id: 'node-b', cost: 5 }, occurred_at: NOW,
    }] }), { abilities });
    expect(out.events.filter(event => event.meta?.opportunityKind === 'exit')).toHaveLength(1);
    expect(out.departures).toEqual([{ request_id: 'request-1', origin_node_id: 'node-a', destination_node_id: 'node-b',
      fighter_id: 'f-ch-1', fighter_entry_seq: 1, cost: 5, outcome: 'moved' }]);
    expect(out.events).toContainEqual(expect.objectContaining({ kind: 'fighter_moved' }));
    expect(out.fighters).toContainEqual({ id: 'f-ch-1', present: false });
  });

  it('three engaged creatures make exactly three exit opportunities', () => {
    const creatures = [creature({ id: 'n1', creature_id: 'c1' }), creature({ id: 'n2', creature_id: 'c2' }), creature({ id: 'n3', creature_id: 'c3' })];
    const out = resolveNodeTick(snapshot({ fighters: [fighter({ character_id: 'ch-1', hp: 100000, max_hp: 100000 })], creatures,
      pending_events: [{ id: 'depart-dead', event_type: 'fighter_depart_requested', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { departure_request_id: 'request-dead', fighter_id: 'f-ch-1', entry_seq: 1,
          origin_node_id: 'node-a', destination_node_id: 'node-b', cost: 5 }, occurred_at: NOW }] }), { abilities });
    expect(out.events.filter(event => event.meta?.opportunityKind === 'exit')).toHaveLength(3);
    expect(out.departures).toContainEqual(expect.objectContaining({ request_id: 'request-dead', outcome: 'moved' }));
  });

  it('records a dead departure outcome without proposing movement success', () => {
    const out = resolveNodeTick(snapshot({ fighters: [fighter({ character_id: 'ch-1', hp: 1, ac: -100 })],
      pending_events: [{ id: 'depart-lethal', event_type: 'fighter_depart_requested', actor_character_id: 'ch-1',
        actor_creature_id: null, target_character_id: null, target_creature_id: null,
        payload: { departure_request_id: 'request-lethal', fighter_id: 'f-ch-1', entry_seq: 1,
          origin_node_id: 'node-a', destination_node_id: 'node-b', cost: 5 }, occurred_at: NOW }] }), { abilities });
    expect(out.departures).toEqual([expect.objectContaining({ request_id: 'request-lethal', outcome: 'dead' })]);
    expect(out.events).toContainEqual(expect.objectContaining({ kind: 'fighter_exit_failed', outcomeReason: 'dead' }));
    expect(out.events.some(event => event.kind === 'fighter_moved')).toBe(false);
  });

  const autoattack = (characterId = 'ch-1', target = creature()): SnapshotEffect => ({
    id: `auto-${characterId}`, kind: 'autoattack', effect_type: 'basic_attack', ability_key: null,
    target_character_id: characterId, target_creature_id: target.creature_id,
    source_character_id: characterId, source_creature_id: null, stacks: 1, magnitude: 0,
    config: { node_creature_id: target.id, spawn_seq: target.spawn_seq }, expires_at: null,
    next_due_at: null, interval_ms: null, last_pulse_tick: null, is_reservation: false,
  });

  it('resolves one persisted basic swing per eligible tick with zero CP cost', () => {
    const input = snapshot({ effects: [autoattack()] });
    const out = resolveNodeTick(input, { abilities });
    expect(out.events.filter(e => e.kind === 'attack' && e.meta?.basicAttack === true)).toHaveLength(1);
    expect(out.characters.find(c => c.id === 'ch-1')?.cp).toBe(50);
  });

  it('automatically selects an engaged spawn and attacks without a basic intent', () => {
    const out = resolveNodeTick(snapshot({ effects: [], intents: [] }), { abilities });
    expect(out.events.filter(e => e.meta?.basicAttack === true)).toHaveLength(1);
    expect(out.effects_insert).toContainEqual(expect.objectContaining({
      kind: 'autoattack', target_character_id: 'ch-1', target_creature_id: 'cr-1',
      config: { node_creature_id: 'nc-1', spawn_seq: 3 },
    }));
  });

  it('does not automatically engage or attack an idle creature', () => {
    const out = resolveNodeTick(snapshot({ creatures: [creature({ engaged: false })], effects: [], intents: [] }), { abilities });
    expect(out.events.some(e => e.meta?.basicAttack === true)).toBe(false);
    expect(out.effects_insert.some(e => e.kind === 'autoattack')).toBe(false);
  });

  it('hostile ability engages an idle target, owns that tick, and arms the following automatic attack', () => {
    const idle = creature({ engaged: false });
    const first = resolveNodeTick(snapshot({ creatures: [idle], effects: [],
      intents: [abilityIntent('power', 1, 'ch-1', 'power_strike', idle.creature_id)] }), { abilities });
    expect(first.events.some(e => e.kind === 'creature_engaged')).toBe(true);
    expect(first.events.some(e => e.meta?.basicAttack === true)).toBe(false);
    const armed = first.effects_insert.find(e => e.kind === 'autoattack')!;
    expect(armed).toMatchObject({ target_creature_id: idle.creature_id });
    const next = resolveNodeTick(snapshot({ creatures: [{ ...idle, engaged: true }], effects: [{
      id: 'armed', ...armed, source_creature_id: null, expires_at: null, next_due_at: null,
      interval_ms: null, last_pulse_tick: null,
    } as SnapshotEffect], intents: [] }), { abilities });
    expect(next.events.filter(e => e.meta?.basicAttack === true)).toHaveLength(1);
  });

  it('advances from a dead persisted target using stable runtime-row ordering', () => {
    const dead = creature({ id: 'nc-a', creature_id: 'cr-a', hp: 0, is_alive: false });
    const later = creature({ id: 'nc-c', creature_id: 'cr-c' });
    const first = creature({ id: 'nc-b', creature_id: 'cr-b' });
    const stale = autoattack('ch-1', dead);
    const out = resolveNodeTick(snapshot({ creatures: [later, dead, first], effects: [stale] }), { abilities });
    expect(out.effects_delete).toContain(stale.id);
    expect(out.effects_insert).toContainEqual(expect.objectContaining({
      kind: 'autoattack', target_creature_id: 'cr-b', config: { node_creature_id: 'nc-b', spawn_seq: 3 },
    }));
    expect(out.events.find(e => e.meta?.basicAttack === true)?.target?.id).toBe('cr-b');
  });

  it('re-evaluates working HP so a later fighter never attacks a target killed earlier that tick', () => {
    const firstTarget = creature({ id: 'nc-a', creature_id: 'cr-a', hp: 1, max_hp: 1, ac: -100 });
    const nextTarget = creature({ id: 'nc-b', creature_id: 'cr-b', ac: -100 });
    const second = fighter({ id: 'f-ch-2', character_id: 'ch-2', name: 'Second' });
    const out = resolveNodeTick(snapshot({ creatures: [firstTarget, nextTarget],
      fighters: [fighter({ character_id: 'ch-1' }), second], effects: [autoattack('ch-1', firstTarget), autoattack('ch-2', firstTarget)] }), { abilities });
    const attacks = out.events.filter(e => e.meta?.basicAttack === true);
    expect(attacks.map(e => e.target?.id)).toEqual(['cr-a', 'cr-b']);
  });

  it('a queued ability, heal, or stance owns the slot and basic attack resumes without browser input', () => {
    for (const intent of [abilityIntent('power', 1, 'ch-1', 'power_strike', 'cr-1'),
      { ...abilityIntent('invalid', 1, 'ch-1', 'missing', 'cr-1') }]) {
      const occupied = resolveNodeTick(snapshot({ effects: [autoattack()], intents: [intent] }), { abilities });
      expect(occupied.events.filter(e => e.meta?.basicAttack === true)).toHaveLength(0);
    }
    const resumed = resolveNodeTick(snapshot({ effects: [autoattack()], intents: [] }), { abilities });
    expect(resumed.events.filter(e => e.meta?.basicAttack === true)).toHaveLength(1);
  });

  it('a basic start engages an idle spawn and swings once, while old spawn binding is deleted', () => {
    const idle = creature({ engaged: false });
    const start: SnapshotIntent = { id: 'basic', seq: 1, character_id: 'ch-1', intent_kind: 'basic_attack',
      ability_key: null, stance_key: null, target_creature_id: idle.creature_id };
    const out = resolveNodeTick(snapshot({ creatures: [idle], effects: [autoattack('ch-1', idle)], intents: [start] }), { abilities });
    expect(out.events.some(e => e.kind === 'creature_engaged')).toBe(true);
    expect(out.events.filter(e => e.meta?.basicAttack === true)).toHaveLength(1);
    const stale = autoattack('ch-1', idle); stale.config.spawn_seq = idle.spawn_seq - 1;
    const refused = resolveNodeTick(snapshot({ creatures: [idle], effects: [stale] }), { abilities });
    expect(refused.effects_delete).toContain(stale.id);
    expect(refused.events.some(e => e.meta?.basicAttack === true)).toBe(false);
  });

  it('two fighters swing independently in stable order and absent/dead fighters do not swing', () => {
    const second = fighter({ id: 'f-ch-2', character_id: 'ch-2', name: 'Second' });
    const out = resolveNodeTick(snapshot({ fighters: [second, fighter({ character_id: 'ch-1' })],
      effects: [autoattack('ch-2'), autoattack('ch-1')],
      tank_candidates: [{ fighter_id: 'f-ch-1', character_id: 'ch-1', entry_seq: 1 }] }), { abilities });
    expect(out.events.filter(e => e.meta?.basicAttack === true).map(e => e.actor?.id)).toEqual(['ch-1', 'ch-2']);
    const blocked = resolveNodeTick(snapshot({ fighters: [fighter({ character_id: 'ch-1', present: false })], effects: [autoattack()] }), { abilities });
    expect(blocked.events.some(e => e.meta?.basicAttack === true)).toBe(false);
  });

  it('death, absence, and a claimed exit request stop attacks and clear persisted targeting', () => {
    const state = autoattack();
    for (const row of [fighter({ character_id: 'ch-1', hp: 0 }), fighter({ character_id: 'ch-1', present: false })]) {
      const out = resolveNodeTick(snapshot({ fighters: [row], effects: [state] }), { abilities });
      expect(out.events.some(e => e.meta?.basicAttack === true)).toBe(false);
      expect(out.effects_delete).toContain(state.id);
    }
    const exiting = resolveNodeTick(snapshot({ effects: [state], pending_events: [{
      id: 'exit', event_type: 'fighter_exit_requested', actor_character_id: 'ch-1', actor_creature_id: null,
      target_character_id: null, target_creature_id: null,
      payload: { fighter_id: 'f-ch-1', entry_seq: 1 }, occurred_at: NOW,
    }] }), { abilities });
    expect(exiting.events.some(e => e.meta?.basicAttack === true)).toBe(false);
    expect(exiting.effects_delete).toContain(state.id);
  });

  it('a basic swing participates, kills, and proposes its exactly-once spawn reward', () => {
    let out: ReturnType<typeof resolveNodeTick> | null = null;
    for (let seed = 0; seed < 100 && !out?.rewards.length; seed++) {
      const input = snapshot({ creatures: [creature({ hp: 1, max_hp: 1, ac: -100 })], effects: [autoattack()] });
      input.encounter.id = `basic-kill-${seed}`;
      const candidate = resolveNodeTick(input, { abilities });
      if (candidate.rewards.length) out = candidate;
    }
    expect(out).not.toBeNull();
    expect(out!.events.filter(e => e.kind === 'creature_died')).toHaveLength(1);
    expect(out!.participation).toContainEqual(expect.objectContaining({ character_id: 'ch-1', spawn_seq: 3 }));
    expect(out!.rewards).toHaveLength(1);
    expect(out!.rewards[0]).toMatchObject({ character_id: 'ch-1', spawn_seq: 3, is_killer: true });
    expect(out!.effects_delete).toContain('auto-ch-1');
  });
});


describe('committed hostile-attempt proposals', () => {
  const attempted = (out: ReturnType<typeof resolveNodeTick>) => out.creatures.filter(c => c.hostile_attempt).map(c => c.creature_id);
  const passive = () => creature({ engaged: false, is_aggressive: false });
  const basic = (): SnapshotIntent => ({ id: 'basic-start', seq: 1, character_id: 'ch-1', intent_kind: 'basic_attack',
    ability_key: null, stance_key: null, target_creature_id: 'cr-1' });
  const attackState = (): SnapshotEffect => ({ id: 'auto', kind: 'autoattack', effect_type: 'basic_attack', ability_key: null,
    target_character_id: 'ch-1', target_creature_id: 'cr-1', source_character_id: 'ch-1', source_creature_id: null,
    stacks: 1, magnitude: 0, config: { node_creature_id: 'nc-1', spawn_seq: 3 }, expires_at: null,
    next_due_at: null, interval_ms: null, last_pulse_tick: null, is_reservation: false });
  it.each([1, 20])('Basic Attack roll %s emits a validated attempt without altering heartbeat order', roll => {
    const rolls = vi.spyOn(TickRandom.prototype, 'd20').mockReturnValue(roll);
    try {
      const out = resolveNodeTick(snapshot({ creatures: [passive()], effects: [attackState()], intents: [basic()] }), { abilities });
      expect(out.events.find(e => e.meta?.basicAttack)?.hitQuality === 'miss').toBe(roll === 1);
      expect(attempted(out)).toEqual(['cr-1']);
      // Marker is a proposal field, not another attack/event or instant retaliation.
      expect(out.events.filter(e => e.meta?.basicAttack)).toHaveLength(1);
      expect(out.events.some(e => e.kind === 'hostile_attempt')).toBe(false);
    } finally { rolls.mockRestore(); }
  });
  it('an accepted enemy ability miss marks only the validated target, not passive neighbors', () => {
    const rolls = vi.spyOn(TickRandom.prototype, 'd20').mockReturnValue(1);
    try {
      const out = resolveNodeTick(snapshot({ creatures: [passive(), creature({ id: 'nc-2', creature_id: 'cr-2', engaged: false })],
        intents: [abilityIntent('ability', 1, 'ch-1', 'power_strike', 'cr-1')], effects: [] }), { abilities });
      expect(out.events).toContainEqual(expect.objectContaining({ kind: 'attack', hitQuality: 'miss', amount: 0 }));
      expect(attempted(out)).toEqual(['cr-1']);
    } finally { rolls.mockRestore(); }
  });
  it.each(['unknown', 'insufficient_cp', 'dead_actor', 'stale_basic'])('%s refusal emits no provocation', reason => {
    const input = snapshot({ creatures: [passive()], effects: [], intents: [abilityIntent('ability', 1, 'ch-1', 'power_strike', 'cr-1')] });
    if (reason === 'unknown') input.intents[0].ability_key = 'unknown';
    if (reason === 'insufficient_cp') input.fighters[0].cp = 0;
    if (reason === 'dead_actor') input.fighters[0].hp = 0;
    if (reason === 'stale_basic') { input.intents = [basic()]; const effect = attackState(); effect.config.spawn_seq = 2; input.effects = [effect]; }
    const out = resolveNodeTick(input, { abilities });
    expect(out.events.some(e => e.kind === 'action_rejected')).toBe(true);
    expect(attempted(out)).toEqual([]);
  });
  it('no intent/selection against an idle creature is not an attack', () => {
    expect(attempted(resolveNodeTick(snapshot({ creatures: [passive()], intents: [], effects: [] }), { abilities }))).toEqual([]);
  });
});
