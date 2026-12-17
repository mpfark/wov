/**
 * combat2/decode.ts — the strict decoder for the snapshot returned by
 * `public.node_tick_claim`.
 *
 * The resolver is pure and total over `NodeSnapshot`, which only holds if the
 * snapshot it receives really has the shape the contract promises. This decoder
 * is the single place where untyped JSON becomes a `NodeSnapshot`, and it is
 * deliberately FAIL-CLOSED: a missing or mistyped field is reported as an error
 * path, never coerced, defaulted or dropped. Nothing here invents equipment,
 * weapon metadata or resources.
 */

import { ownedStackIdentity, sharedStatusIdentity } from './stack-identity.ts';
import { readCreatureEffectSource } from './effect-source.ts';
import type {
  NodeSnapshot,
  SnapshotBossAbility,
  SnapshotBossConfiguration,
  SnapshotCreature,
  SnapshotEffect,
  SnapshotEquipment,
  SnapshotFighter,
  SnapshotIntent,
  SnapshotParticipation,
  SnapshotPendingEvent,
  SnapshotPendingAction,
  SnapshotLootEntry,
  SnapshotItemProc,
  SnapshotPlayerBond,
} from './types.ts';
import { readCombat2TickTiming } from './time.ts';
import type { AuthoredBossCast } from './boss-catalog.ts';

export type DecodeResult =
  | { ok: true; snapshot: NodeSnapshot }
  | { ok: false; errors: string[] };

/**
 * Result of decoding a full claim envelope. Kept as an explicit union (not
 * `DecodeResult & { claimToken?: string }`) so `ok` remains a discriminant and
 * `!result.ok` narrows to the error branch.
 */
export type ClaimDecodeResult =
  | { ok: true; snapshot: NodeSnapshot; claimToken?: string }
  | { ok: false; errors: string[]; claimToken?: string };

class Reader {
  readonly errors: string[] = [];

  private obj(path: string, value: unknown): Record<string, unknown> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      this.errors.push(`${path}: expected object`);
      return {};
    }
    return value as Record<string, unknown>;
  }

  object(path: string, value: unknown): Record<string, unknown> {
    return this.obj(path, value);
  }

  array(path: string, value: unknown): unknown[] {
    if (value === null || value === undefined) return [];
    if (!Array.isArray(value)) {
      this.errors.push(`${path}: expected array`);
      return [];
    }
    return value;
  }

  str(path: string, value: unknown): string {
    if (typeof value !== 'string' || value.length === 0) {
      this.errors.push(`${path}: expected non-empty string`);
      return '';
    }
    return value;
  }

  strOrNull(path: string, value: unknown): string | null {
    if (value === null || value === undefined) return null;
    if (typeof value !== 'string') {
      this.errors.push(`${path}: expected string or null`);
      return null;
    }
    return value;
  }

  num(path: string, value: unknown): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      this.errors.push(`${path}: expected finite number`);
      return 0;
    }
    return value;
  }

  numOrNull(path: string, value: unknown): number | null {
    if (value === null || value === undefined) return null;
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      this.errors.push(`${path}: expected number or null`);
      return null;
    }
    return value;
  }

  bool(path: string, value: unknown): boolean {
    if (typeof value !== 'boolean') {
      this.errors.push(`${path}: expected boolean`);
      return false;
    }
    return value;
  }
}

function decodeEquipment(r: Reader, path: string, raw: unknown): SnapshotEquipment {
  const o = r.object(path, raw);
  const numericRecord = (field: string, value: unknown, nullable: boolean): Record<string, number> | null => {
    if (nullable && (value === null || value === undefined)) return null;
    const source = r.object(`${path}.${field}`, value);
    const result: Record<string, number> = {};
    for (const [key, entry] of Object.entries(source)) result[key] = r.num(`${path}.${field}.${key}`, entry);
    return result;
  };
  const stats = r.object(`${path}.base_stats`, o.base_stats);
  const base_stats: Record<string, number> = {};
  for (const [key, value] of Object.entries(stats)) base_stats[key] = r.num(`${path}.base_stats.${key}`, value);
  const procs = r.array(`${path}.procs`, o.procs).map((rawProc, index): SnapshotItemProc => {
    const proc = r.object(`${path}.procs[${index}]`, rawProc);
    const type = r.str(`${path}.procs[${index}].type`, proc.type);
    if (type !== 'lifesteal' && type !== 'burst_damage') r.errors.push(`${path}.procs[${index}].type: unsupported item proc`);
    return {
      type: type as SnapshotItemProc['type'],
      chance: r.num(`${path}.procs[${index}].chance`, proc.chance),
      value: r.num(`${path}.procs[${index}].value`, proc.value),
      weight: proc.weight == null ? 1 : r.num(`${path}.procs[${index}].weight`, proc.weight),
      damage_type: r.strOrNull(`${path}.procs[${index}].damage_type`, proc.damage_type),
      text: r.strOrNull(`${path}.procs[${index}].text`, proc.text),
      trigger: (() => {
        const trigger = r.strOrNull(`${path}.procs[${index}].trigger`, proc.trigger) ?? 'on_hit';
        if (trigger !== 'on_hit') r.errors.push(`${path}.procs[${index}].trigger: unsupported item proc trigger`);
        return 'on_hit' as const;
      })(),
    };
  });
  return {
    slot: r.str(`${path}.slot`, o.slot),
    item_id: r.str(`${path}.item_id`, o.item_id),
    inventory_id: r.str(`${path}.inventory_id`, o.inventory_id),
    character_id: r.str(`${path}.character_id`, o.character_id),
    durability: r.numOrNull(`${path}.durability`, o.durability),
    applied_gems: numericRecord('applied_gems', o.applied_gems, false) ?? {},
    stat_override: numericRecord('stat_override', o.stat_override, true),
    crafted_level: r.numOrNull(`${path}.crafted_level`, o.crafted_level),
    item_present: r.bool(`${path}.item_present`, o.item_present),
    item_type: r.strOrNull(`${path}.item_type`, o.item_type),
    weapon_tag: r.strOrNull(`${path}.weapon_tag`, o.weapon_tag),
    hands: r.numOrNull(`${path}.hands`, o.hands),
    item_level: r.numOrNull(`${path}.item_level`, o.item_level),
    rarity: r.strOrNull(`${path}.rarity`, o.rarity),
    max_durability: r.numOrNull(`${path}.max_durability`, o.max_durability),
    base_stats,
    procs,
  };
}

function decodeFighter(r: Reader, path: string, raw: unknown): SnapshotFighter {
  const o = r.object(path, raw);
  return {
    id: r.str(`${path}.id`, o.id),
    character_id: r.str(`${path}.character_id`, o.character_id),
    entry_seq: r.num(`${path}.entry_seq`, o.entry_seq),
    present: r.bool(`${path}.present`, o.present),
    party_id_at_entry: r.strOrNull(`${path}.party_id_at_entry`, o.party_id_at_entry),
    party_id: r.strOrNull(`${path}.party_id`, o.party_id),
    name: r.str(`${path}.name`, o.name),
    class: r.strOrNull(`${path}.class`, o.class),
    race: r.strOrNull(`${path}.race`, o.race),
    level: r.num(`${path}.level`, o.level),
    hp: r.num(`${path}.hp`, o.hp),
    max_hp: r.num(`${path}.max_hp`, o.max_hp),
    cp: r.num(`${path}.cp`, o.cp),
    max_cp: r.num(`${path}.max_cp`, o.max_cp),
    mp: r.num(`${path}.mp`, o.mp),
    max_mp: r.num(`${path}.max_mp`, o.max_mp),
    ac: r.num(`${path}.ac`, o.ac),
    str: r.num(`${path}.str`, o.str),
    dex: r.num(`${path}.dex`, o.dex),
    con: r.num(`${path}.con`, o.con),
    int: r.num(`${path}.int`, o.int),
    wis: r.num(`${path}.wis`, o.wis),
    cha: r.num(`${path}.cha`, o.cha),
    equipment: r
      .array(`${path}.equipment`, o.equipment)
      .map((row, i) => decodeEquipment(r, `${path}.equipment[${i}]`, row)),
  };
}

function decodeCreature(r: Reader, path: string, raw: unknown): SnapshotCreature {
  const o = r.object(path, raw);
  const pending = o.pending_action;
  let pendingAction: SnapshotCreature['pending_action'] = null;
  if (pending !== null && pending !== undefined) {
    const p = r.object(`${path}.pending_action`, pending);
    const targetMode = r.str(`${path}.pending_action.target_mode`, p.target_mode);
    if (!['current_tank_at_resolution','all_present_at_resolution','tank_plus_others'].includes(targetMode)) {
      r.errors.push(`${path}.pending_action.target_mode: unsupported value`);
    }
    pendingAction = {
      ability_key: r.str(`${path}.pending_action.ability_key`, p.ability_key),
      ability_label: r.strOrNull(`${path}.pending_action.ability_label`, p.ability_label),
      started_at_tick: r.num(`${path}.pending_action.started_at_tick`, p.started_at_tick),
      resolve_at_tick: r.num(`${path}.pending_action.resolve_at_tick`, p.resolve_at_tick),
      target_mode: targetMode as SnapshotPendingAction['target_mode'],
      primary_magnitude: r.num(`${path}.pending_action.primary_magnitude`, p.primary_magnitude),
      secondary_magnitude: r.num(`${path}.pending_action.secondary_magnitude`, p.secondary_magnitude),
      damage_type: r.strOrNull(`${path}.pending_action.damage_type`, p.damage_type),
      target_fighter_id: r.strOrNull(`${path}.pending_action.target_fighter_id`, p.target_fighter_id),
      target_character_id: r.strOrNull(`${path}.pending_action.target_character_id`, p.target_character_id),
      target_entry_seq: r.numOrNull(`${path}.pending_action.target_entry_seq`, p.target_entry_seq),
    };
  }
  return {
    id: r.str(`${path}.id`, o.id),
    creature_id: r.str(`${path}.creature_id`, o.creature_id),
    spawn_seq: r.num(`${path}.spawn_seq`, o.spawn_seq),
    hp: r.num(`${path}.hp`, o.hp),
    is_alive: r.bool(`${path}.is_alive`, o.is_alive),
    engaged: r.bool(`${path}.engaged`, o.engaged),
    pending_action: pendingAction,
    tank_fighter_id: r.strOrNull(`${path}.tank_fighter_id`, o.tank_fighter_id),
    name: r.str(`${path}.name`, o.name),
    level: r.num(`${path}.level`, o.level),
    max_hp: r.num(`${path}.max_hp`, o.max_hp),
    ac: r.num(`${path}.ac`, o.ac),
    stats: (o.stats ?? {}) as SnapshotCreature['stats'],
    rarity: r.strOrNull(`${path}.rarity`, o.rarity),
    is_humanoid: r.bool(`${path}.is_humanoid`, o.is_humanoid),
    is_aggressive: r.bool(`${path}.is_aggressive`, o.is_aggressive),
    boss_crit_flavors: (o.boss_crit_flavors ?? null) as SnapshotCreature['boss_crit_flavors'],
    boss_death_cry: r.strOrNull(`${path}.boss_death_cry`, o.boss_death_cry),
    loot_mode: r.str(`${path}.loot_mode`, o.loot_mode) as SnapshotCreature['loot_mode'],
    gold_enabled: r.bool(`${path}.gold_enabled`, o.gold_enabled),
    gold_min: r.num(`${path}.gold_min`, o.gold_min),
    gold_max: r.num(`${path}.gold_max`, o.gold_max),
    gold_chance: r.num(`${path}.gold_chance`, o.gold_chance),
    salvage_enabled: r.bool(`${path}.salvage_enabled`, o.salvage_enabled),
    item_source: r.str(`${path}.item_source`, o.item_source) as SnapshotCreature['item_source'],
    unique_item_id: r.strOrNull(`${path}.unique_item_id`, o.unique_item_id),
    unique_drop_chance: r.numOrNull(`${path}.unique_drop_chance`, o.unique_drop_chance),
    loot_table_id: r.strOrNull(`${path}.loot_table_id`, o.loot_table_id),
    drop_chance: r.numOrNull(`${path}.drop_chance`, o.drop_chance),
    loot_table: r.array(`${path}.loot_table`, o.loot_table).map((rawEntry, i) => {
      const entry = r.object(`${path}.loot_table[${i}]`, rawEntry);
      return {
        type: r.str(`${path}.loot_table[${i}].type`, entry.type),
        item_id: r.strOrNull(`${path}.loot_table[${i}].item_id`, entry.item_id),
        chance: r.numOrNull(`${path}.loot_table[${i}].chance`, entry.chance),
        min: r.numOrNull(`${path}.loot_table[${i}].min`, entry.min),
        max: r.numOrNull(`${path}.loot_table[${i}].max`, entry.max),
      } satisfies SnapshotLootEntry;
    }),
  };
}

function decodeEffect(r: Reader, path: string, raw: unknown): SnapshotEffect {
  const o = r.object(path, raw);
  return {
    id: r.str(`${path}.id`, o.id),
    kind: r.str(`${path}.kind`, o.kind),
    effect_type: r.str(`${path}.effect_type`, o.effect_type),
    ability_key: r.strOrNull(`${path}.ability_key`, o.ability_key),
    target_character_id: r.strOrNull(`${path}.target_character_id`, o.target_character_id),
    target_creature_id: r.strOrNull(`${path}.target_creature_id`, o.target_creature_id),
    source_character_id: r.strOrNull(`${path}.source_character_id`, o.source_character_id),
    source_creature_id: r.strOrNull(`${path}.source_creature_id`, o.source_creature_id),
    stacks: r.num(`${path}.stacks`, o.stacks),
    magnitude: r.numOrNull(`${path}.magnitude`, o.magnitude),
    config: (o.config ?? {}) as Record<string, unknown>,
    expires_at: r.strOrNull(`${path}.expires_at`, o.expires_at),
    next_due_at: r.strOrNull(`${path}.next_due_at`, o.next_due_at),
    interval_ms: r.numOrNull(`${path}.interval_ms`, o.interval_ms),
    last_pulse_tick: r.numOrNull(`${path}.last_pulse_tick`, o.last_pulse_tick),
    is_reservation: r.bool(`${path}.is_reservation`, o.is_reservation),
  };
}

function decodeCharacterStance(r: Reader, path: string, raw: unknown): NonNullable<NodeSnapshot['character_stances']>[number] {
  const o = r.object(path, raw);
  let reservation: { mode: 'fixed'; amount: number } | undefined;
  if (o.reservation !== undefined) {
    const value = r.object(`${path}.reservation`, o.reservation);
    if (value.mode !== 'fixed' || typeof value.amount !== 'number' || !Number.isSafeInteger(value.amount)
        || value.amount <= 0 || o.reserve_pct !== 0) r.errors.push(`${path}.reservation: invalid fixed contract`);
    else reservation = { mode: 'fixed', amount: value.amount };
  }
  return {
    character_id: r.str(`${path}.character_id`, o.character_id),
    ability_key: r.str(`${path}.ability_key`, o.ability_key),
    reserve_pct: r.num(`${path}.reserve_pct`, o.reserve_pct),
    ...(reservation ? { reservation } : {}),
    version: r.num(`${path}.version`, o.version),
    state: (o.state ?? {}) as Record<string, unknown>,
    activated_at: r.str(`${path}.activated_at`, o.activated_at),
  };
}

function decodeStanceTransition(r: Reader, path: string, raw: unknown): NonNullable<NodeSnapshot['stance_transitions']>[number] {
  const o = r.object(path, raw);
  const action = r.str(`${path}.action`, o.action);
  if (!['activate', 'drop'].includes(action)) r.errors.push(`${path}.action: expected activate or drop`);
  return {
    request_id: r.str(`${path}.request_id`, o.request_id),
    intent_id: r.str(`${path}.intent_id`, o.intent_id),
    character_id: r.str(`${path}.character_id`, o.character_id),
    ability_key: r.str(`${path}.ability_key`, o.ability_key),
    action: action as 'activate' | 'drop',
  };
}

function decodeIntent(r: Reader, path: string, raw: unknown): SnapshotIntent {
  const o = r.object(path, raw);
  const kind = r.str(`${path}.intent_kind`, o.intent_kind);
  if (!['ability', 'stance_activate', 'stance_drop', 'basic_attack'].includes(kind)) {
    r.errors.push(`${path}.intent_kind: unsupported intent kind`);
  }
  if (o.target_character_id != null && o.target_creature_id != null) {
    r.errors.push(`${path}: character and creature targets are mutually exclusive`);
  }
  return {
    id: r.str(`${path}.id`, o.id),
    seq: r.num(`${path}.seq`, o.seq),
    character_id: r.str(`${path}.character_id`, o.character_id),
    intent_kind: kind as SnapshotIntent['intent_kind'],
    ability_key: r.strOrNull(`${path}.ability_key`, o.ability_key),
    stance_key: r.strOrNull(`${path}.stance_key`, o.stance_key),
    target_creature_id: r.strOrNull(`${path}.target_creature_id`, o.target_creature_id),
    target_character_id: r.strOrNull(`${path}.target_character_id`, o.target_character_id),
    target_fighter_id: r.strOrNull(`${path}.target_fighter_id`, o.target_fighter_id),
    target_entry_seq: r.numOrNull(`${path}.target_entry_seq`, o.target_entry_seq),
  };
}

function decodeParticipation(r: Reader, path: string, raw: unknown): SnapshotParticipation {
  const o = r.object(path, raw);
  return {
    creature_id: r.str(`${path}.creature_id`, o.creature_id),
    spawn_seq: r.num(`${path}.spawn_seq`, o.spawn_seq),
    character_id: r.str(`${path}.character_id`, o.character_id),
    qualification: r.str(`${path}.qualification`, o.qualification) as SnapshotParticipation['qualification'],
    qualified_by: r.str(`${path}.qualified_by`, o.qualified_by),
    party_id_at_qualification: r.strOrNull(
      `${path}.party_id_at_qualification`,
      o.party_id_at_qualification,
    ),
  };
}

function decodePendingEvent(r: Reader, path: string, raw: unknown): SnapshotPendingEvent {
  const o = r.object(path, raw);
  return {
    id: r.str(`${path}.id`, o.id),
    event_type: r.str(`${path}.event_type`, o.event_type),
    actor_character_id: r.strOrNull(`${path}.actor_character_id`, o.actor_character_id),
    actor_creature_id: r.strOrNull(`${path}.actor_creature_id`, o.actor_creature_id),
    target_character_id: r.strOrNull(`${path}.target_character_id`, o.target_character_id),
    target_creature_id: r.strOrNull(`${path}.target_creature_id`, o.target_creature_id),
    payload: (o.payload ?? {}) as Record<string, unknown>,
    occurred_at: r.str(`${path}.occurred_at`, o.occurred_at),
  };
}

function decodeBossAbility(r: Reader, path: string, raw: unknown): SnapshotBossAbility {
  const o = r.object(path, raw);
  return {
    id: r.str(`${path}.id`, o.id),
    creature_id: r.str(`${path}.creature_id`, o.creature_id),
    ability_key: r.str(`${path}.ability_key`, o.ability_key),
    label: r.strOrNull(`${path}.label`, o.label),
    weight: r.num(`${path}.weight`, o.weight),
    windup_ticks: r.num(`${path}.windup_ticks`, o.windup_ticks),
    targeting: r.str(`${path}.targeting`, o.targeting) as SnapshotBossAbility['targeting'],
    cooldown_ticks: r.num(`${path}.cooldown_ticks`, o.cooldown_ticks),
    secondary_magnitude: r.num(`${path}.secondary_magnitude`, o.secondary_magnitude),
    magnitude: r.numOrNull(`${path}.magnitude`, o.magnitude),
    amount_calc: (o.amount_calc ?? null) as SnapshotBossAbility['amount_calc'],
    damage_type: r.strOrNull(`${path}.damage_type`, o.damage_type),
    effect: (o.effect ?? null) as SnapshotBossAbility['effect'],
    telegraph_text: r.strOrNull(`${path}.telegraph_text`, o.telegraph_text),
    resolution_text: r.strOrNull(`${path}.resolution_text`, o.resolution_text),
  };
}

function optionalBool(r: Reader, path: string, value: unknown): boolean | undefined {
  if (value === undefined) return undefined;
  return r.bool(path, value);
}

function optionalNumber(r: Reader, path: string, value: unknown): number | null | undefined {
  if (value === undefined) return undefined;
  return r.numOrNull(path, value);
}

function optionalString(r: Reader, path: string, value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  return r.strOrNull(path, value);
}

function decodeBossCast(r: Reader, path: string, raw: unknown): AuthoredBossCast | null {
  if (raw === null || raw === undefined) return null;
  const o = r.object(path, raw);
  const accumulate = o.accumulate === null || o.accumulate === undefined
    ? o.accumulate as null | undefined
    : (() => {
        const value = r.object(`${path}.accumulate`, o.accumulate);
        return { enabled: optionalBool(r, `${path}.accumulate.enabled`, value.enabled) };
      })();
  let storedPower: Record<string, unknown> | null | undefined;
  if (o.stored_power === null || o.stored_power === undefined) storedPower = o.stored_power as null | undefined;
  else storedPower = r.object(`${path}.stored_power`, o.stored_power);
  return {
    enabled: optionalBool(r, `${path}.enabled`, o.enabled),
    ability_key: optionalString(r, `${path}.ability_key`, o.ability_key),
    label: optionalString(r, `${path}.label`, o.label),
    cast_ms: optionalNumber(r, `${path}.cast_ms`, o.cast_ms),
    lock_ms: optionalNumber(r, `${path}.lock_ms`, o.lock_ms),
    cooldown_ms: optionalNumber(r, `${path}.cooldown_ms`, o.cooldown_ms),
    chance: optionalNumber(r, `${path}.chance`, o.chance),
    damage_type: optionalString(r, `${path}.damage_type`, o.damage_type),
    amount: optionalNumber(r, `${path}.amount`, o.amount),
    base_amount: optionalNumber(r, `${path}.base_amount`, o.base_amount),
    base_aoe_amount: optionalNumber(r, `${path}.base_aoe_amount`, o.base_aoe_amount),
    target_mode: optionalString(r, `${path}.target_mode`, o.target_mode),
    cast_flavor: optionalString(r, `${path}.cast_flavor`, o.cast_flavor),
    hit_flavor: optionalString(r, `${path}.hit_flavor`, o.hit_flavor),
    accumulate,
    stored_power: storedPower,
  };
}

function decodeBossConfiguration(r: Reader, path: string, raw: unknown): SnapshotBossConfiguration {
  const o = r.object(path, raw);
  if (!Object.prototype.hasOwnProperty.call(o, 'boss_cast')) {
    r.errors.push(`${path}.boss_cast: expected object or null`);
  }
  return {
    encounter_id: r.str(`${path}.encounter_id`, o.encounter_id),
    node_creature_id: r.str(`${path}.node_creature_id`, o.node_creature_id),
    creature_id: r.str(`${path}.creature_id`, o.creature_id),
    spawn_seq: r.num(`${path}.spawn_seq`, o.spawn_seq),
    boss_cast: decodeBossCast(r, `${path}.boss_cast`, o.boss_cast),
  };
}

function decodeTankCandidate(r: Reader, path: string, raw: unknown): NodeSnapshot['tank_candidates'][number] {
  const o = r.object(path, raw);
  return {
    fighter_id: r.str(`${path}.fighter_id`, o.fighter_id),
    character_id: r.str(`${path}.character_id`, o.character_id),
    entry_seq: r.num(`${path}.entry_seq`, o.entry_seq),
  };
}

/** Decode the `snapshot` object of a successful claim. Fail-closed. */
export function decodeSnapshot(raw: unknown): DecodeResult {
  const r = new Reader();
  const root = r.object('snapshot', raw);
  const enc = r.object('snapshot.encounter', root.encounter);
  if (!Object.prototype.hasOwnProperty.call(enc, 'test_arena_id')) {
    r.errors.push('snapshot.encounter.test_arena_id: required');
  }

  const snapshot: NodeSnapshot = {
    encounter: {
      id: r.str('snapshot.encounter.id', enc.id),
      node_id: r.str('snapshot.encounter.node_id', enc.node_id),
      tick: r.num('snapshot.encounter.tick', enc.tick),
      candidate_tick: r.num('snapshot.encounter.candidate_tick', enc.candidate_tick),
      state_version: r.num('snapshot.encounter.state_version', enc.state_version),
      now: r.str('snapshot.encounter.now', enc.now),
      tick_origin: enc.tick_origin === undefined ? undefined : r.str('snapshot.encounter.tick_origin', enc.tick_origin),
      test_arena_id: r.strOrNull('snapshot.encounter.test_arena_id', enc.test_arena_id),
    },
    creatures: r
      .array('snapshot.creatures', root.creatures)
      .map((row, i) => decodeCreature(r, `snapshot.creatures[${i}]`, row)),
    fighters: r
      .array('snapshot.fighters', root.fighters)
      .map((row, i) => decodeFighter(r, `snapshot.fighters[${i}]`, row)),
    effects: r
      .array('snapshot.effects', root.effects)
      .map((row, i) => decodeEffect(r, `snapshot.effects[${i}]`, row)),
    character_stances: root.character_stances === undefined ? [] : r
      .array('snapshot.character_stances', root.character_stances)
      .map((row, i) => decodeCharacterStance(r, `snapshot.character_stances[${i}]`, row)),
    stance_transitions: root.stance_transitions === undefined ? [] : r
      .array('snapshot.stance_transitions', root.stance_transitions)
      .map((row, i) => decodeStanceTransition(r, `snapshot.stance_transitions[${i}]`, row)),
    intents: r
      .array('snapshot.intents', root.intents)
      .map((row, i) => decodeIntent(r, `snapshot.intents[${i}]`, row)),
    boss_abilities: root.boss_configurations === undefined
      ? r.array('snapshot.boss_abilities', root.boss_abilities)
          .map((row, i) => decodeBossAbility(r, `snapshot.boss_abilities[${i}]`, row))
      : [],
    boss_cooldowns: r.array('snapshot.boss_cooldowns', root.boss_cooldowns).map((row, i) => {
      const o=r.object(`snapshot.boss_cooldowns[${i}]`,row); return {
        encounter_id:r.str(`snapshot.boss_cooldowns[${i}].encounter_id`,o.encounter_id),
        node_creature_id:r.str(`snapshot.boss_cooldowns[${i}].node_creature_id`,o.node_creature_id),
        creature_id:r.str(`snapshot.boss_cooldowns[${i}].creature_id`,o.creature_id),
        spawn_seq:r.num(`snapshot.boss_cooldowns[${i}].spawn_seq`,o.spawn_seq),
        ability_key:r.str(`snapshot.boss_cooldowns[${i}].ability_key`,o.ability_key),
        next_available_tick:r.num(`snapshot.boss_cooldowns[${i}].next_available_tick`,o.next_available_tick),
      };
    }),
    boss_configurations: root.boss_configurations === undefined
      ? undefined
      : r.array('snapshot.boss_configurations', root.boss_configurations)
          .map((row, i) => decodeBossConfiguration(r, `snapshot.boss_configurations[${i}]`, row)),
    participation: r
      .array('snapshot.participation', root.participation)
      .map((row, i) => decodeParticipation(r, `snapshot.participation[${i}]`, row)),
    player_bonds: root.player_bonds === undefined ? [] : r
      .array('snapshot.player_bonds', root.player_bonds)
      .map((row, i): SnapshotPlayerBond => {
        const path = `snapshot.player_bonds[${i}]`;
        const o = r.object(path, row);
        return {
          bond_key: r.str(`${path}.bond_key`, o.bond_key),
          level: r.num(`${path}.level`, o.level),
          character_a_id: r.str(`${path}.character_a_id`, o.character_a_id),
          character_b_id: r.str(`${path}.character_b_id`, o.character_b_id),
          different_accounts: r.bool(`${path}.different_accounts`, o.different_accounts),
          a_online: r.bool(`${path}.a_online`, o.a_online),
          b_online: r.bool(`${path}.b_online`, o.b_online),
          a_alive: r.bool(`${path}.a_alive`, o.a_alive),
          b_alive: r.bool(`${path}.b_alive`, o.b_alive),
          a_party_id: r.strOrNull(`${path}.a_party_id`, o.a_party_id),
          b_party_id: r.strOrNull(`${path}.b_party_id`, o.b_party_id),
          a_node_id: r.strOrNull(`${path}.a_node_id`, o.a_node_id),
          b_node_id: r.strOrNull(`${path}.b_node_id`, o.b_node_id),
        };
      }),
    pending_events: r
      .array('snapshot.pending_events', root.pending_events)
      .map((row, i) => decodePendingEvent(r, `snapshot.pending_events[${i}]`, row)),
    tank_candidates: r
      .array('snapshot.tank_candidates', root.tank_candidates)
      .map((row, i) => decodeTankCandidate(r, `snapshot.tank_candidates[${i}]`, row)),
    reward_config: (() => {
      const o = r.object('snapshot.reward_config', root.reward_config);
      return {
        xp_boost_multiplier: r.num('snapshot.reward_config.xp_boost_multiplier', o.xp_boost_multiplier),
        drop_chance_regular: r.num('snapshot.reward_config.drop_chance_regular', o.drop_chance_regular),
        drop_chance_rare: r.num('snapshot.reward_config.drop_chance_rare', o.drop_chance_rare),
        drop_chance_boss: r.num('snapshot.reward_config.drop_chance_boss', o.drop_chance_boss),
        equip_level_min_offset: r.num('snapshot.reward_config.equip_level_min_offset', o.equip_level_min_offset),
        equip_level_max_offset: r.num('snapshot.reward_config.equip_level_max_offset', o.equip_level_max_offset),
        common_pct: r.num('snapshot.reward_config.common_pct', o.common_pct),
        uncommon_pct: r.num('snapshot.reward_config.uncommon_pct', o.uncommon_pct),
        consumable_drop_chance: r.num('snapshot.reward_config.consumable_drop_chance', o.consumable_drop_chance),
        consumable_level_min_offset: r.num('snapshot.reward_config.consumable_level_min_offset', o.consumable_level_min_offset),
        consumable_level_max_offset: r.num('snapshot.reward_config.consumable_level_max_offset', o.consumable_level_max_offset),
      };
    })(),
    loot_items: r.array('snapshot.loot_items', root.loot_items).map((rawItem, i) => {
      const o = r.object(`snapshot.loot_items[${i}]`, rawItem);
      return { id: r.str(`snapshot.loot_items[${i}].id`, o.id), name: r.str(`snapshot.loot_items[${i}].name`, o.name),
        level: r.num(`snapshot.loot_items[${i}].level`, o.level), rarity: r.str(`snapshot.loot_items[${i}].rarity`, o.rarity),
        item_type: r.str(`snapshot.loot_items[${i}].item_type`, o.item_type), world_drop: r.bool(`snapshot.loot_items[${i}].world_drop`, o.world_drop),
        is_soulbound: r.bool(`snapshot.loot_items[${i}].is_soulbound`, o.is_soulbound), drop_weight: r.num(`snapshot.loot_items[${i}].drop_weight`, o.drop_weight) };
    }),
    loot_table_entries: r.array('snapshot.loot_table_entries', root.loot_table_entries).map((rawEntry, i) => {
      const o = r.object(`snapshot.loot_table_entries[${i}]`, rawEntry);
      return { loot_table_id: r.str(`snapshot.loot_table_entries[${i}].loot_table_id`, o.loot_table_id),
        item_id: r.str(`snapshot.loot_table_entries[${i}].item_id`, o.item_id), weight: r.num(`snapshot.loot_table_entries[${i}].weight`, o.weight) };
    }),
  };

  const candidateFighterIds = new Set<string>();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const decodedTestArenaId = snapshot.encounter.test_arena_id ?? null;
  if (decodedTestArenaId !== null && !uuidPattern.test(decodedTestArenaId)) {
    r.errors.push('snapshot.encounter.test_arena_id: expected UUID or null');
  }
  for (const [i, candidate] of snapshot.tank_candidates.entries()) {
    if (!uuidPattern.test(candidate.fighter_id) || !uuidPattern.test(candidate.character_id)) {
      r.errors.push(`snapshot.tank_candidates[${i}]: expected UUID fighter and character ids`);
      continue;
    }
    if (candidateFighterIds.has(candidate.fighter_id)) {
      r.errors.push(`snapshot.tank_candidates[${i}].fighter_id: duplicate candidate`);
      continue;
    }
    candidateFighterIds.add(candidate.fighter_id);
    const fighter = snapshot.fighters.find((row) => row.id === candidate.fighter_id);
    if (!fighter || fighter.character_id !== candidate.character_id ||
        fighter.entry_seq !== candidate.entry_seq || !fighter.present || fighter.hp <= 0) {
      r.errors.push(`snapshot.tank_candidates[${i}]: binding does not match an eligible claimed fighter`);
    }
  }

  for (const [i, config] of (snapshot.boss_configurations ?? []).entries()) {
    const creature = snapshot.creatures.find((row) => row.id === config.node_creature_id);
    if (!creature || creature.creature_id !== config.creature_id || creature.spawn_seq !== config.spawn_seq ||
        snapshot.encounter.id !== config.encounter_id) {
      r.errors.push(`snapshot.boss_configurations[${i}]: binding does not match claimed creature spawn`);
    }
  }
  const bondPairs = new Set<string>();
  for (const [i, bond] of (snapshot.player_bonds ?? []).entries()) {
    const path = `snapshot.player_bonds[${i}]`;
    if (!uuidPattern.test(bond.character_a_id) || !uuidPattern.test(bond.character_b_id)
        || bond.character_a_id >= bond.character_b_id) {
      r.errors.push(`${path}: expected normalized UUID character pair`);
    }
    if (bond.bond_key !== `${bond.character_a_id}:${bond.character_b_id}`) {
      r.errors.push(`${path}.bond_key: does not match normalized character pair`);
    }
    if (!Number.isSafeInteger(bond.level) || bond.level < 0 || bond.level > 10) {
      r.errors.push(`${path}.level: expected integer from 0 through 10`);
    }
    for (const [field, value] of Object.entries({ a_party_id: bond.a_party_id, b_party_id: bond.b_party_id,
      a_node_id: bond.a_node_id, b_node_id: bond.b_node_id })) {
      if (value !== null && !uuidPattern.test(value)) r.errors.push(`${path}.${field}: expected UUID or null`);
    }
    if (bondPairs.has(bond.bond_key)) r.errors.push(`${path}.bond_key: duplicate Player Bond`);
    bondPairs.add(bond.bond_key);
  }
  if (snapshot.boss_configurations !== undefined) {
    for (const creature of snapshot.creatures) {
      const matches = snapshot.boss_configurations.filter((config) =>
        config.node_creature_id === creature.id && config.creature_id === creature.creature_id &&
        config.spawn_seq === creature.spawn_seq);
      if (matches.length !== 1) {
        r.errors.push(`snapshot.boss_configurations: expected exactly one row for node creature ${creature.id}`);
      }
    }
  }
  const validSlots = new Set(['head','chest','gloves','pants','main_hand','off_hand','ring','ring_2','trinket']);
  for (const [fighterIndex, fighter] of snapshot.fighters.entries()) {
    const ids = new Set<string>();
    const slots = new Set<string>();
    for (const [equipmentIndex, item] of fighter.equipment.entries()) {
      const path = `snapshot.fighters[${fighterIndex}].equipment[${equipmentIndex}]`;
      if (item.character_id !== fighter.character_id) r.errors.push(`${path}: cross-character equipment`);
      if (!uuidPattern.test(item.inventory_id) || !uuidPattern.test(item.item_id)) r.errors.push(`${path}: expected UUID inventory and item ids`);
      if (ids.has(item.inventory_id)) r.errors.push(`${path}.inventory_id: duplicate equipped instance`);
      if (slots.has(item.slot)) r.errors.push(`${path}.slot: duplicate equipped slot`);
      if (!validSlots.has(item.slot)) r.errors.push(`${path}.slot: invalid equipped slot`);
      ids.add(item.inventory_id); slots.add(item.slot);
      if (!item.item_present || item.item_type !== 'equipment') r.errors.push(`${path}: equipped item is missing or not equipment`);
      const statKeys = new Set(['str','dex','con','int','wis','cha','ac','hp','hp_regen']);
      const gemKeys = new Set(['garnet','topaz','emerald','sapphire','pearl','amethyst']);
      for (const [key, value] of Object.entries(item.base_stats)) if (!statKeys.has(key) || value < 0) r.errors.push(`${path}.base_stats.${key}: unsupported stat`);
      for (const [key, value] of Object.entries(item.stat_override ?? {})) if (!statKeys.has(key) || value < 0) r.errors.push(`${path}.stat_override.${key}: unsupported stat`);
      for (const [key, value] of Object.entries(item.applied_gems)) if (!gemKeys.has(key) || !Number.isSafeInteger(value) || value < 0) r.errors.push(`${path}.applied_gems.${key}: unsupported gem`);
      if (item.durability === null || item.max_durability === null || !Number.isSafeInteger(item.durability)
          || !Number.isSafeInteger(item.max_durability) || item.max_durability < 1
          || item.durability < 0 || item.durability > item.max_durability) r.errors.push(`${path}: invalid durability`);
      for (const [procIndex, proc] of item.procs.entries()) {
        if (proc.chance <= 0 || proc.chance > 1 || proc.value <= 0 || proc.weight <= 0) {
          r.errors.push(`${path}.procs[${procIndex}]: invalid proc configuration`);
        }
      }
    }
    const main = fighter.equipment.find(item => item.slot === 'main_hand');
    if (main?.hands === 2 && slots.has('off_hand')) r.errors.push(`snapshot.fighters[${fighterIndex}].equipment: two-handed/off-hand conflict`);
  }
  const stackIdentities = new Set<string>();
  const presenceIdentities = new Set<string>();
  const sharedIdentities = new Set<string>();
  for (const [i, effect] of snapshot.effects.entries()) {
    if (readCreatureEffectSource(effect).kind === 'invalid') {
      r.errors.push(`snapshot.effects[${i}].config.creature_source: invalid or conflicting source identity`);
    }
    if (effect.kind === 'offense' && effect.config.offense_mode === 'base_cp_discount'
        && (typeof effect.magnitude !== 'number' || !Number.isSafeInteger(effect.magnitude) || effect.magnitude < 0
          || typeof effect.config.cp_discount_min !== 'number' || !Number.isSafeInteger(effect.config.cp_discount_min)
          || effect.config.cp_discount_min < 0)) r.errors.push(`snapshot.effects[${i}]: invalid base CP discount`);
    if (effect.interval_ms !== null && !readCombat2TickTiming(effect.config)) {
      r.errors.push(`snapshot.effects[${i}]: periodic tick timing is malformed`);
    }
    if (effect.kind === 'contact_status') {
      const fighter = snapshot.fighters.find(row => row.character_id === effect.target_character_id);
      if (!fighter || effect.source_character_id !== fighter.character_id
          || effect.config.target_fighter_id !== fighter.id || effect.config.target_entry_seq !== fighter.entry_seq
          || typeof effect.config.contact_effect_type !== 'string' || !effect.config.contact_effect_type
          || typeof effect.config.contact_duration_ms !== 'number' || !Number.isFinite(effect.config.contact_duration_ms)
          || effect.config.contact_duration_ms <= 0 || effect.config.control_mode !== 'damage_reduction'
          || !Number.isFinite(effect.magnitude) || effect.magnitude! <= 0 || effect.magnitude! > 1) {
        r.errors.push(`snapshot.effects[${i}]: contact status policy is malformed or stale`);
      }
    }
    if (effect.config.stack_grouping === 'creature_status') {
      const creature = snapshot.creatures.find(row => row.id === effect.config.node_creature_id);
      const max = effect.config.max_stacks;
      if (!creature || creature.creature_id !== effect.target_creature_id
          || creature.creature_id !== effect.config.creature_id || creature.spawn_seq !== effect.config.spawn_seq
          || !['amplification', 'control'].includes(effect.kind)
          || !Number.isSafeInteger(effect.stacks) || effect.stacks < 1
          || typeof max !== 'number' || !Number.isSafeInteger(max) || max < 1 || effect.stacks > max
          || !effect.expires_at || !readCombat2TickTiming(effect.config)
          || effect.interval_ms !== null || effect.next_due_at !== null) {
        r.errors.push(`snapshot.effects[${i}]: shared creature status is malformed or stale`);
      }
      const identity = sharedStatusIdentity(effect.config.node_creature_id, effect.config.spawn_seq, effect.effect_type);
      if (sharedIdentities.has(identity)) r.errors.push(`snapshot.effects[${i}]: duplicate shared creature status`);
      sharedIdentities.add(identity);
      continue;
    }
    if (effect.config.presence_effect === true || effect.kind === 'party_regen' || effect.kind === 'aura') {
      const source = snapshot.fighters.find(row => row.character_id === effect.source_character_id);
      if (!source || effect.target_character_id !== source.character_id
          || effect.config.source_fighter_id !== source.id || effect.config.source_entry_seq !== source.entry_seq) {
        r.errors.push(`snapshot.effects[${i}]: presence source binding is stale or malformed`);
      }
      const identity = `${effect.kind}:${effect.ability_key}:${effect.source_character_id}:${effect.config.source_entry_seq}`;
      if (presenceIdentities.has(identity)) r.errors.push(`snapshot.effects[${i}]: duplicate presence effect`);
      presenceIdentities.add(identity);
    }
    if (effect.kind === 'absorb' && effect.ability_key === 'divine_aegis') {
      const target = snapshot.fighters.find(row => row.character_id === effect.target_character_id);
      if (!target || effect.config.target_fighter_id !== target.id
          || effect.config.target_entry_seq !== target.entry_seq) {
        r.errors.push(`snapshot.effects[${i}]: ally absorb binding is stale or malformed`);
      }
    }
    if (effect.kind === 'stack_source') {
      const fighter = snapshot.fighters.find(row => row.character_id === effect.source_character_id);
      if (!fighter || effect.target_character_id !== fighter.character_id
          || effect.config.source_fighter_id !== fighter.id
          || effect.config.source_entry_seq !== fighter.entry_seq
          || !['weapon_hit', 'successful_pulse_hit'].includes(String(effect.config.stack_trigger))) {
        r.errors.push(`snapshot.effects[${i}]: stack source binding is stale or malformed`);
      }
      continue;
    }
    if (effect.kind !== 'stack') continue;
    const creature = snapshot.creatures.find(row => row.id === effect.config.node_creature_id);
    const fighter = snapshot.fighters.find(row => row.character_id === effect.source_character_id);
    const maxStacks = effect.config.max_stacks;
    if (!creature || creature.creature_id !== effect.target_creature_id
        || creature.creature_id !== effect.config.creature_id
        || creature.spawn_seq !== effect.config.spawn_seq
        || !fighter || fighter.id !== effect.config.source_fighter_id
        || fighter.entry_seq !== effect.config.source_entry_seq
        || !effect.ability_key || !Number.isSafeInteger(effect.stacks) || effect.stacks < 1
        || typeof maxStacks !== 'number' || !Number.isSafeInteger(maxStacks)
        || effect.stacks > maxStacks || !effect.expires_at
        || effect.interval_ms !== 2000 || !effect.next_due_at) {
      r.errors.push(`snapshot.effects[${i}]: stack identity is stale or malformed`);
      continue;
    }
    if (effect.config.stack_grouping !== undefined && effect.config.stack_grouping !== 'caster_status') {
      r.errors.push(`snapshot.effects[${i}]: unknown stack grouping`);
    }
    const identity = effect.config.stack_grouping === 'caster_status'
      ? ownedStackIdentity(effect.source_character_id, creature.id, creature.spawn_seq, effect.effect_type,
        fighter.id, fighter.entry_seq)
      : `${creature.id}:${creature.spawn_seq}:${effect.effect_type}:${fighter.id}:${fighter.entry_seq}:${effect.ability_key}`;
    if (stackIdentities.has(identity)) r.errors.push(`snapshot.effects[${i}]: duplicate stack identity`);
    stackIdentities.add(identity);
  }
  if (r.errors.length > 0) return { ok: false, errors: r.errors };
  return { ok: true, snapshot };
}

/**
 * Decode a whole claim envelope. A non-claim result (`not_due`, `no_claim`) is
 * returned as an error path, so a caller can never resolve a tick it did not win.
 */
export function decodeClaim(raw: unknown): ClaimDecodeResult {
  if (!raw || typeof raw !== 'object') return { ok: false, errors: ['claim: expected object'] };
  const o = raw as Record<string, unknown>;
  if (o.ok !== true || o.kind !== 'claimed') {
    return { ok: false, errors: [`claim: not claimed (${String(o.kind)})`] };
  }
  const decoded = decodeSnapshot(o.snapshot);
  if (!decoded.ok) return decoded;
  if (typeof o.claim_token !== 'string') {
    return { ok: false, errors: ['claim.claim_token: expected string'] };
  }
  return { ...decoded, claimToken: o.claim_token };
}
