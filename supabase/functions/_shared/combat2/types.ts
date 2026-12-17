/**
 * combat2/types.ts — the immutable snapshot and proposed-transition contract
 * of the replacement combat system.
 *
 * The resolver is PURE: it receives a `NodeSnapshot` (produced by
 * `public.node_tick_claim`) plus a deterministic seed, and returns a
 * `ProposedTick` (consumed by `public.node_tick_commit`). It performs no IO,
 * reads no clock and calls no `Math.random()`.
 */

export type MechanicKey =
  | 'weapon_attack'
  | 'spell_attack'
  | 'multi_attack'
  | 'burst_damage'
  | 'dot_debuff'
  | 'heal'
  | 'hp_transfer'
  | 'party_regen'
  | 'absorb_buff'
  | 'mitigation_buff'
  | 'block_buff'
  | 'evasion_buff'
  | 'offense_buff'
  | 'regen_buff'
  | 'stealth_buff'
  | 'control_debuff'
  | 'stack_apply'
  | 'stack_consume'
  | 'aura_pulse'
  | 'reactive_damage';

/** The closed catalogue. Anything outside this list is rejected, never guessed. */
export const MECHANIC_KEYS: readonly MechanicKey[] = [
  'weapon_attack', 'spell_attack', 'multi_attack', 'burst_damage', 'dot_debuff',
  'heal', 'hp_transfer', 'party_regen', 'absorb_buff', 'mitigation_buff',
  'block_buff', 'evasion_buff', 'offense_buff', 'regen_buff', 'stealth_buff',
  'control_debuff', 'stack_apply', 'stack_consume', 'aura_pulse', 'reactive_damage',
] as const;

export function isMechanicKey(value: unknown): value is MechanicKey {
  return typeof value === 'string' && (MECHANIC_KEYS as readonly string[]).includes(value);
}

// ── Snapshot ────────────────────────────────────────────────────

export interface SnapshotEncounter {
  id: string;
  node_id: string;
  /** Last committed tick. */
  tick: number;
  /** The tick this resolution proposes. */
  candidate_tick: number;
  state_version: number;
  /** Authoritative wall clock captured at claim time (ISO string). */
  now: string;
  /** Immutable display-time anchor; candidate_tick remains resolution authority. */
  tick_origin?: string;
  /** Immutable server-derived arena identity; non-null suppresses persistent rewards. */
  test_arena_id?: string | null;
}

/**
 * One equipped item as projected by the authoritative claim
 * (`character_inventory` x `items`, scoped to the owning character).
 *
 * `item_present` is false when the inventory row points at an item that no
 * longer exists; the resolver then fails closed instead of treating the
 * character as unarmed. The weapon fields are what the retained weapon formula
 * needs and are projected verbatim: a NULL is a real "not authored" and is
 * never defaulted here. When a main hand is equipped without them the resolver
 * refuses the action (`equipment_contract_incomplete`) rather than rolling a die
 * it cannot justify.
 */
export interface SnapshotEquipment {
  slot: string;
  item_id: string;
  inventory_id: string;
  /** Owner of the inventory row. Always the fighter this equipment belongs to. */
  character_id: string;
  durability: number | null;
  applied_gems: Record<string, number>;
  stat_override: Record<string, number> | null;
  crafted_level: number | null;
  item_present: boolean;
  item_type: string | null;
  weapon_tag: string | null;
  hands: number | null;
  item_level: number | null;
  rarity: string | null;
  max_durability: number | null;
  base_stats: Record<string, number>;
  procs: SnapshotItemProc[];
}

export interface SnapshotItemProc {
  type: 'lifesteal' | 'burst_damage';
  chance: number;
  value: number;
  weight: number;
  damage_type: string | null;
  text: string | null;
  trigger: 'on_hit';
}



export interface SnapshotFighter {
  id: string;
  character_id: string;
  entry_seq: number;
  present: boolean;
  party_id_at_entry: string | null;
  party_id: string | null;
  name: string;
  class: string | null;
  race: string | null;
  level: number;
  hp: number;
  max_hp: number;
  cp: number;
  max_cp: number;
  mp: number;
  max_mp: number;
  ac: number;
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;
  equipment: SnapshotEquipment[];
}

export interface SnapshotPendingAction {
  ability_key: string;
  ability_label: string | null;
  started_at_tick: number;
  resolve_at_tick: number;
  target_mode?: 'current_tank_at_resolution' | 'all_present_at_resolution' | 'tank_plus_others';
  primary_magnitude?: number;
  secondary_magnitude?: number;
  damage_type?: string | null;
  target_fighter_id: string | null;
  target_character_id: string | null;
  target_entry_seq: number | null;
}

export interface SnapshotCreature {
  /** `node_creature.id` — the runtime row. */
  id: string;
  creature_id: string;
  spawn_seq: number;
  hp: number;
  is_alive: boolean;
  /** Hostility for this life; released on death/reset or genuine quiescence. */
  engaged: boolean;
  pending_action: SnapshotPendingAction | null;
  tank_fighter_id: string | null;
  name: string;
  level: number;
  max_hp: number;
  ac: number;
  stats: Record<string, number> | null;
  rarity: string | null;
  is_humanoid: boolean | null;
  is_aggressive: boolean | null;
  boss_crit_flavors: unknown;
  boss_death_cry: string | null;
  loot_mode: 'legacy_table' | 'item_pool' | 'salvage_only';
  gold_enabled: boolean;
  gold_min: number;
  gold_max: number;
  gold_chance: number;
  salvage_enabled: boolean;
  item_source: 'none' | 'world_pool' | 'assigned_table' | 'unique_boss_drop';
  unique_item_id: string | null;
  unique_drop_chance: number | null;
  loot_table_id: string | null;
  drop_chance: number | null;
  loot_table: SnapshotLootEntry[];
}

export interface SnapshotLootEntry {
  type: string;
  item_id: string | null;
  chance: number | null;
  min: number | null;
  max: number | null;
}

export interface SnapshotLootItem {
  id: string;
  name: string;
  level: number;
  rarity: string;
  item_type: string;
  world_drop: boolean;
  is_soulbound: boolean;
  drop_weight: number;
}

export interface SnapshotLootTableEntry {
  loot_table_id: string;
  item_id: string;
  weight: number;
}

export interface SnapshotRewardConfig {
  xp_boost_multiplier: number;
  drop_chance_regular: number;
  drop_chance_rare: number;
  drop_chance_boss: number;
  equip_level_min_offset: number;
  equip_level_max_offset: number;
  common_pct: number;
  uncommon_pct: number;
  consumable_drop_chance: number;
  consumable_level_min_offset: number;
  consumable_level_max_offset: number;
}

/** Original producer source, carried unchanged in node_effect.config. */
export interface CreatureEffectSource {
  creature_id: string;
  node_creature_id: string;
  spawn_seq: number;
}

export type Combat2EffectConfig = Record<string, unknown> & { creature_source?: CreatureEffectSource };

export interface SnapshotEffect {
  id: string;
  kind: string;
  effect_type: string;
  ability_key: string | null;
  target_character_id: string | null;
  target_creature_id: string | null;
  source_character_id: string | null;
  source_creature_id: string | null;
  stacks: number;
  magnitude: number | null;
  config: Combat2EffectConfig;
  expires_at: string | null;
  next_due_at: string | null;
  interval_ms: number | null;
  last_pulse_tick: number | null;
  is_reservation: boolean;
}

/** Canonical character-owned stance captured and version-fenced by claim. */
export interface SnapshotCharacterStance {
  character_id: string;
  ability_key: string;
  reserve_pct: number;
  /** Future SQL claim contract. Absent means the existing percentage representation. */
  reservation?: { mode: 'fixed'; amount: number };
  version: number;
  state: Record<string, unknown>;
  activated_at: string;
}

/** Immediate stance mutation whose intent consumes the next combat action slot. */
export interface SnapshotStanceTransition {
  request_id: string;
  intent_id: string;
  character_id: string;
  ability_key: string;
  action: 'activate' | 'drop';
}

/** Queued intent kinds, mirroring `node_intent_kind_chk`. */
export type IntentKind = 'ability' | 'stance_activate' | 'stance_drop' | 'basic_attack';

export interface SnapshotIntent {
  id: string;
  seq: number;
  character_id: string;
  intent_kind: IntentKind;
  ability_key: string | null;
  stance_key: string | null;
  target_creature_id: string | null;
  target_character_id?: string | null;
  target_fighter_id?: string | null;
  target_entry_seq?: number | null;
}

/** Durable per-spawn reward qualification (`node_participation`). */
export interface SnapshotParticipation {
  creature_id: string;
  spawn_seq: number;
  character_id: string;
  qualification: 'qualified' | 'disqualified';
  qualified_by: string;
  party_id_at_qualification: string | null;
}

/** An authoritative event produced OUTSIDE a tick, awaiting delivery. */
export interface SnapshotPendingEvent {
  id: string;
  event_type: string;
  actor_character_id: string | null;
  actor_creature_id: string | null;
  target_character_id: string | null;
  target_creature_id: string | null;
  payload: Record<string, unknown>;
  occurred_at: string;
}

export interface SnapshotBossAbility {
  id: string;
  creature_id: string;
  /** Present for claim-captured authored casts; fences the creature life. */
  spawn_seq?: number;
  ability_key: string;
  label: string | null;
  weight: number;
  windup_ticks: number;
  targeting: 'current_tank_at_resolution' | 'all_present_at_resolution' | 'tank_plus_others';
  cooldown_ticks?: number;
  secondary_magnitude?: number;
  magnitude: number | null;
  amount_calc: unknown;
  damage_type: string | null;
  effect: Record<string, unknown> | null;
  telegraph_text: string | null;
  resolution_text: string | null;
}

/** Authored boss configuration captured atomically by `node_tick_claim`. */
export interface SnapshotBossConfiguration {
  encounter_id: string;
  node_creature_id: string;
  creature_id: string;
  spawn_seq: number;
  boss_cast: import('./boss-catalog.ts').AuthoredBossCast | null;
}

export interface SnapshotBossCooldown {
  encounter_id: string;
  node_creature_id: string;
  creature_id: string;
  spawn_seq: number;
  ability_key: string;
  next_available_tick: number;
}

/** Authoritative tank fallbacks ordered by arrival-group priority at claim time. */
export interface SnapshotTankCandidate {
  fighter_id: string;
  character_id: string;
  entry_seq: number;
}

/** Server-validated permanent pair inputs; raw account ownership is deliberately not exposed. */
export interface SnapshotPlayerBond {
  bond_key: string;
  level: number;
  character_a_id: string;
  character_b_id: string;
  different_accounts: boolean;
  a_online: boolean;
  b_online: boolean;
  a_alive: boolean;
  b_alive: boolean;
  a_party_id: string | null;
  b_party_id: string | null;
  a_node_id: string | null;
  b_node_id: string | null;
}

export interface NodeSnapshot {
  encounter: SnapshotEncounter;
  creatures: SnapshotCreature[];
  fighters: SnapshotFighter[];
  effects: SnapshotEffect[];
  character_stances?: SnapshotCharacterStance[];
  stance_transitions?: SnapshotStanceTransition[];
  intents: SnapshotIntent[];
  /** Resolver-ready abilities produced only from `boss_configurations`. */
  boss_abilities: SnapshotBossAbility[];
  boss_cooldowns?: SnapshotBossCooldown[];
  /** Immutable-for-this-claim authored boss configuration. */
  boss_configurations?: SnapshotBossConfiguration[];
  /** Durable qualification rows for the creature spawns of this encounter. */
  participation?: SnapshotParticipation[];
  /** Server-scoped permanent pairs used to select one strongest aura per current node party. */
  player_bonds?: SnapshotPlayerBond[];
  /** Unconsumed out-of-tick events surfaced by the claim. */
  pending_events?: SnapshotPendingEvent[];
  /** Ordered representatives captured with this encounter version. */
  tank_candidates: SnapshotTankCandidate[];
  reward_config: SnapshotRewardConfig;
  loot_items: SnapshotLootItem[];
  loot_table_entries: SnapshotLootTableEntry[];
}


// ── Proposed transition ─────────────────────────────────────────

export interface ProposedCharacterState {
  id: string;
  hp?: number;
  cp?: number;
  mp?: number;
  died?: boolean;
}

export interface ProposedCreatureState {
  /** `node_creature.id`. */
  id: string;
  creature_id: string;
  spawn_seq: number;
  hp?: number;
  is_alive?: boolean;
  damaged?: boolean;
  /** Resolver-only: validated hostile action against this exact spawn; never a queued intent. */
  hostile_attempt?: boolean;
  /** Cleared only by the quiescent no-participant lifecycle transition. */
  engaged?: boolean;
  pending_action?: SnapshotPendingAction | null;
  tank_fighter_id?: string | null;
}

export interface ProposedEffectInsert {
  kind: string;
  effect_type: string;
  ability_key?: string | null;
  target_character_id?: string | null;
  target_creature_id?: string | null;
  source_character_id?: string | null;
  source_creature_id?: string | null;
  stacks?: number;
  magnitude?: number | null;
  config?: Combat2EffectConfig;
  expires_at?: string | null;
  next_due_at?: string | null;
  interval_ms?: number | null;
  last_pulse_tick?: number | null;
  is_reservation?: boolean;
}

export interface ProposedEffectUpdate {
  id: string;
  config?: Record<string, unknown>;
  stacks?: number;
  magnitude?: number | null;
  expires_at?: string | null;
  next_due_at?: string | null;
  last_pulse_tick?: number | null;
}

export interface ProposedStanceFence {
  character_id: string;
  ability_key: string;
  version: number;
}

export interface ProposedStanceUpdate extends ProposedStanceFence {
  state: Record<string, unknown>;
}

export interface ProposedFighterState {
  id: string;
  present: boolean;
}

export interface ProposedBossCooldown extends SnapshotBossCooldown {
  expected_next_available_tick: number;
}

/** Server-validated ordinary movement finalized by the same transaction as its exit tick. */
export interface ProposedDeparture {
  request_id: string;
  origin_node_id: string;
  destination_node_id: string;
  fighter_id: string;
  fighter_entry_seq: number;
  cost: number;
  outcome: 'moved' | 'dead';
}

export interface ProposedReward {
  node_creature_id: string;
  creature_id: string;
  spawn_seq: number;
  character_id: string;
  xp_awarded: number;
  gold_awarded: number;
  salvage_awarded: number;
  is_killer: boolean;
}

export interface ProposedLoot {
  node_creature_id: string;
  creature_id: string;
  spawn_seq: number;
  loot_key: string;
  item_id: string | null;
  creature_name: string;
  mode: 'item_pool' | 'legacy_table' | 'inline' | 'salvage_only' | 'unique_boss_drop';
  outcome: 'dropped' | 'no_drop' | 'unique_candidate' | 'unique_rejected' | 'unique_already_exists' | 'no_eligible_item';
}

export interface ProposedDurability {
  inventory_id: string;
  character_id: string;
  fighter_id: string;
  entry_seq: number;
  item_id: string;
  rarity: string;
  slot: string;
  durability_before: number;
  durability_after: number;
  broke: boolean;
}

export interface ProposedEquipmentFence extends SnapshotEquipment {
  fighter_id: string;
  entry_seq: number;
}

/** Ordered, structured presentation event. No prose is assembled here. */
export interface TickEvent {
  /** Ordering index inside the tick; assigned by the resolver. */
  seq: number;
  kind: string;
  actor?: { type: 'character' | 'creature'; id: string; name: string };
  target?: { type: 'character' | 'creature'; id: string; name: string };
  abilityKey?: string;
  amount?: number;
  hitQuality?: string;
  outcomeReason?: string;
  meta?: Record<string, unknown>;
}

/** A qualification upsert the commit may apply (`node_participation`). */
export interface ProposedParticipation {
  creature_id: string;
  spawn_seq: number;
  character_id: string;
  qualification?: 'qualified' | 'disqualified';
  qualified_by: 'damage' | 'heal' | 'absorb' | 'debuff' | 'buff' | 'summon' | 'revive';
  party_id_at_qualification?: string | null;
}

export interface ProposedTick {
  tick: number;
  status?: 'active' | 'ended';
  characters: ProposedCharacterState[];
  creatures: ProposedCreatureState[];
  effects_insert: ProposedEffectInsert[];
  effects_update: ProposedEffectUpdate[];
  effects_delete: string[];
  stance_fence: ProposedStanceFence[];
  stance_updates: ProposedStanceUpdate[];
  stance_clear_character_ids: string[];
  fighters: ProposedFighterState[];
  departures: ProposedDeparture[];
  rewards: ProposedReward[];
  loot: ProposedLoot[];
  durability: ProposedDurability[];
  equipment_fence: ProposedEquipmentFence[];
  /** Present only when the claim contains Bond candidates; commit recomputes and compares it. */
  player_bond_fence?: SnapshotPlayerBond[];
  events: TickEvent[];
  /** Exact intent ids the commit may mark consumed. */
  intent_ids: string[];
  /** Durable qualification upserts derived from this tick's interactions. */
  participation: ProposedParticipation[];
  /** Pending-event ids this tick folds into its committed batch, exactly once. */
  pending_event_ids: string[];
  boss_cooldowns: ProposedBossCooldown[];
}

export function emptyProposedTick(tick: number): ProposedTick {
  return {
    tick,
    characters: [],
    creatures: [],
    effects_insert: [],
    effects_update: [],
    effects_delete: [],
    stance_fence: [],
    stance_updates: [],
    stance_clear_character_ids: [],
    fighters: [],
    departures: [],
    rewards: [],
    loot: [],
    durability: [],
    equipment_fence: [],
    events: [],
    intent_ids: [],
    participation: [],
    pending_event_ids: [],
    boss_cooldowns: [],

  };
}
