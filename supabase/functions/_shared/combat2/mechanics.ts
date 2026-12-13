/**
 * combat2/mechanics.ts — the closed handler map.
 *
 * One typed handler per catalogue entry, each `(ctx, spec) => MechanicOutcome`.
 * Handlers are pure: they read the snapshot view they are given and return
 * proposed mutations. They never mutate the snapshot, never touch IO and never
 * branch on an ability identity — every number comes from the authored
 * `AbilityCalc` records carried by the spec (see `catalog.ts`).
 *
 * Magnitudes are evaluated by the retained `ability-calc` evaluator, with the
 * dice and the bounded-range randomness injected from the tick's seeded RNG, so
 * a re-resolved tick reproduces the same numbers exactly.
 */

import {
  getClassCritRange,
  getClassPrimaryAttribute,
  getClassPrimaryValue,
  getWeaponAffinityBonus,
} from './rules/classes.ts';
import {
  evaluateCalc,
  type AbilityCalc,
  type CalcContextKey,
  type CalcInputs,
  type CalcStat,
} from './rules/ability-calc.ts';
import {
  getAccuracyBonus,
  getAccuracyProficiency,
  getHitQuality,
  HIT_QUALITY_MULT,
  GLANCING_WEAK_CAP,
  getWeaponDieForItem,
  getDexCritBonus,
  UNARMED_DIE,
  DEFAULT_WEAPON_PROGRESSION,
  type AccuracyStat,
  type WeaponProgressionConfig,
} from './rules/combat.ts';
import { applyMitigationPipeline, readMitigationParams } from './mitigation.ts';
import type {
  MechanicKey,
  ProposedEffectInsert,
  SnapshotCreature,
  SnapshotEquipment,
  SnapshotEffect,
  SnapshotFighter,
  TickEvent,
} from './types.ts';
import type { TickRandom } from './rng.ts';
import { COMBAT2_TICK_MS, combat2TickTiming } from './time.ts';

export type AbilityTargetType = 'self' | 'ally' | 'party' | 'enemy' | 'node';
export type AbilityActivation = 'queued' | 'instant' | 'stance';

export interface AbilityStatusSpec {
  key: string;
  effectType: string;
  classification: 'dot' | 'damage_amp';
  stackNoun: string;
  tickIntervalMs: number | null;
  magnitude: Record<string, unknown>;
  duration: Record<string, unknown>;
  stacks: Record<string, unknown>;
  modifier: Record<string, unknown>;
  damageType: string | null;
  trigger: 'weapon_hit' | 'ability_hit' | 'pulse' | 'successful_pulse_hit' | 'on_hit';
  chancePct: number | null;
}

/**
 * Authored ability definition, flattened from `abilities` + `base_abilities` +
 * the class assignment. Built ONLY by `catalog.ts`; never hand-written in
 * production code.
 */
export interface AbilitySpec {
  abilityKey: string;
  classKey: string;
  classAbilityKey: string;
  label: string;
  mechanic: MechanicKey;
  /**
   * The mechanic exactly as authored, before mechanic-level normalization onto
   * the closed registry (see `MECHANIC_NORMALIZATION` in `catalog.ts`). Kept so
   * a normalized mechanic is never silently indistinguishable from a native one.
   */
  authoredMechanic: string;
  targetType: AbilityTargetType;
  activation: AbilityActivation;
  damageType: string | null;
  accuracyStat: AccuracyStat;
  /** Primary scaling attribute, as authored (`stat` / `magnitude_stat`). */
  scalingStat: CalcStat;
  cpCost: number;
  /** Fraction of max CP reserved while a stance is active. */
  cpReservePct: number | null;
  /** Explicit authored fixed amount; never combined with a percentage. */
  cpReserveFixed?: number;
  /** Automatic extra spend above the effective base price, from working spendable CP. */
  extraCpMax?: number;
  amountCalc: AbilityCalc | null;
  durationCalc: AbilityCalc | null;
  mechanicCalcs: Record<string, AbilityCalc>;
  intervalMs: number | null;
  /** Authored: the magnitude includes the actor's weapon die. */
  weaponBased: boolean;
  /** Authored unarmed die override; falls back to the retained `UNARMED_DIE`. */
  unarmedDie: number | null;
  requiresShield: boolean;
  effectType: string | null;
  stackType: string | null;
  /** Explicit ownership of status stack groups; absent preserves existing semantics. */
  stackGrouping?: 'caster_status' | 'creature_status';
  /** Non-consuming direct-attack rider using the existing active_stacks calc context. */
  sharedStackType?: string;
  /** Opt-in landed direct-contact policy on an existing self control stance. */
  contactDebuff?: string;
  /** Absent retains the existing attempt-consumption policy. */
  stackConsumeOn?: 'landed_hit';
  config: Record<string, unknown>;
  /** Strictly authored reusable status applied by this ability, when enabled. */
  appliedStatus: AbilityStatusSpec | null;
  /** Canonical release decision; checked before any resolver resource change. */
  support: { supported: boolean; reason: string | null };
}

export interface MechanicContext {
  rng: TickRandom;
  nowMs: number;
  tick: number;
  actor: SnapshotFighter;
  /** Creature target, when the mechanic is offensive. */
  creature?: SnapshotCreature;
  /** Character target, when the mechanic is supportive. */
  ally?: SnapshotFighter;
  /** Effective absorb pool on the target, if any. */
  targetAbsorb?: number;
  /** Existing stacks of the relevant stack type on the target. */
  existingStacks?: number;
  sharedStacks?: number;
  extraCp?: number;
  /** Sum of authored damage amplification on the target. */
  amplification?: number;
  /** Sunder-style AC reduction on the creature. */
  creatureAcReduction?: number;
  /** Installed weapon progression configuration, when known. */
  weaponProgression?: WeaponProgressionConfig;
  /** Unexpired authoritative effects owned by the acting character. */
  activeEffects?: readonly SnapshotEffect[];
}

export interface MechanicOutcome {
  /** Damage to apply to the creature target. */
  creatureDamage?: number;
  /** Damage to apply to the character target. */
  characterDamage?: number;
  /** Healing applied to the character target. */
  healing?: number;
  /** HP the actor sacrifices (`hp_transfer`). */
  actorHpCost?: number;
  /** Immediate party-wide restoration, evaluated once from authored calculations. */
  partyRestoration?: { hp: number; cp: number };
  /** CP the actor spends. */
  cpCost?: number;
  effects: ProposedEffectInsert[];
  /** Effect ids the outcome consumes (finishers). */
  consumeEffectIds: string[];
  events: Array<Omit<TickEvent, 'seq'>>;
  missed?: boolean;
  /** Number of qualifying landed ability hits, in deterministic event order. */
  landedHits?: number;
  /** How many stacks a finisher burned (`stack_consume`). */
  meta_stacks_consumed?: number;
  /**
   * Set when the mechanic could not be resolved from authoritative data
   * (missing weapon contract, missing shield, absent target). The resolver
   * turns this into an `action_rejected` event and applies nothing.
   */
  rejected?: string;
}

const emptyOutcome = (): MechanicOutcome => ({ effects: [], consumeEffectIds: [], events: [] });

const iso = (ms: number): string => new Date(ms).toISOString();
export const COMBAT2_HEARTBEAT_MS = COMBAT2_TICK_MS;

// ── Equipment ───────────────────────────────────────────────────

export type WeaponDieResolution =
  | { kind: 'unarmed'; die: number }
  | { kind: 'weapon'; die: number }
  | { kind: 'incomplete'; missing: string[] };

/**
 * Resolve the actor's main-hand damage die from the authoritative equipment
 * projection.
 *
 * When a main hand IS equipped but the projection lacks the fields the retained
 * weapon formula needs, this returns `incomplete` — the resolver then rejects
 * the action instead of rolling an unjustifiable die.
 */
export function resolveMainHandDie(
  equipment: readonly SnapshotEquipment[],
  /** Unused: the die scales with the ITEM level, never the wielder's level. */
  _level: number,
  unarmedOverride: number | null = null,
  progression: WeaponProgressionConfig = DEFAULT_WEAPON_PROGRESSION,
): WeaponDieResolution {
  const main = equipment.find((row) => row.slot === 'main_hand');
  if (!main) return { kind: 'unarmed', die: unarmedOverride ?? UNARMED_DIE };

  // A main hand IS equipped: every field the retained formula reads must be
  // authored. A missing OR null value is incomplete, never defaulted.
  const missing: string[] = [];
  if (!main.item_present) missing.push('item');
  if (main.weapon_tag == null) missing.push('weapon_tag');
  if (main.hands == null) missing.push('hands');
  if (main.item_level == null && main.crafted_level == null) missing.push('item_level');
  if (main.rarity == null) missing.push('rarity');
  if (missing.length > 0) return { kind: 'incomplete', missing };

  const hands = main.hands === 2 ? 2 : 1;
  const itemLevel = main.crafted_level ?? main.item_level ?? 1;
  return {
    kind: 'weapon',
    die: getWeaponDieForItem(main.weapon_tag ?? null, hands, itemLevel, progression, main.rarity ?? null),
  };

}

/** True when the authoritative projection shows a shield in the off hand. */
export function hasShield(equipment: readonly SnapshotEquipment[]): boolean {
  return equipment.some(
    (row) => row.slot === 'off_hand' && row.weapon_tag === 'shield',
  );
}

// ── Authored magnitude evaluation ───────────────────────────────

function modsOf(actor: SnapshotFighter): Record<CalcStat, number> {
  return {
    str: actor.str,
    dex: actor.dex,
    con: actor.con,
    int: actor.int,
    wis: actor.wis,
    cha: actor.cha,
  };
}

function calcInputs(
  ctx: MechanicContext,
  spec: AbilitySpec,
  stream: string,
  weaponDie: number | null,
  context?: Partial<Record<CalcContextKey, number>>,
): CalcInputs {
  let draw = 0;
  return {
    level: ctx.actor.level,
    mods: modsOf(ctx.actor),
    context,
    weaponDie,
    roll: (sides) =>
      ctx.rng.roll(stream, sides, ctx.actor.character_id, spec.abilityKey, ctx.tick, draw++),
    random: () =>
      ctx.rng.sample(`${stream}:range`, ctx.actor.character_id, spec.abilityKey, ctx.tick, draw++),
  };
}

/** Evaluate the authored `amount_calc`. Returns null when none is authored. */
export function resolveAmount(
  ctx: MechanicContext,
  spec: AbilitySpec,
  stream: string,
  weaponDie: number | null,
  context?: Partial<Record<CalcContextKey, number>>,
): number | null {
  if (!spec.amountCalc) return null;
  const value = evaluateCalc(spec.amountCalc, calcInputs(ctx, spec, stream, weaponDie, context));
  // HP/count/flat quantities keep integer settlement. Ratios must retain the
  // precision authored by the evaluator until their semantic consumer uses it.
  const fractional = ['percent', 'multiplier'].includes(spec.amountCalc.unit ?? '');
  return Math.max(0, fractional ? value : Math.floor(value));
}

/** Evaluate the authored `duration_calc` in milliseconds. */
export function resolveDurationMs(ctx: MechanicContext, spec: AbilitySpec): number | null {
  if (!spec.durationCalc) return null;
  return Math.max(
    0,
    Math.floor(evaluateCalc(spec.durationCalc, calcInputs(ctx, spec, 'duration', null))),
  );
}

/** Evaluate one named mechanic calc. */
export function resolveMechanicCalc(
  ctx: MechanicContext,
  spec: AbilitySpec,
  name: string,
  context?: Partial<Record<CalcContextKey, number>>,
  weaponDie: number | null = null,
): number | null {
  const calc = spec.mechanicCalcs[name];
  if (!calc) return null;
  return evaluateCalc(calc, calcInputs(ctx, spec, `mechanic:${name}`, weaponDie, context));
}

/** Evaluated only for the explicitly authored shared-owned-status contract. */
export function resolveOwnedStackConfig(ctx: MechanicContext, spec: AbilitySpec): Record<string, unknown> {
  return {
    stack_grouping: spec.stackGrouping,
    stack_effect_type: spec.appliedStatus!.effectType,
    stack_duration_ms: Math.max(COMBAT2_TICK_MS, Math.floor(resolveMechanicCalc(ctx, spec, 'stack_duration')!)),
    stack_interval_ms: COMBAT2_TICK_MS,
    dot_per_tick: Math.max(0, Math.floor(resolveMechanicCalc(ctx, spec, 'stack_damage')!)),
    max_stacks: Math.max(1, Math.floor(resolveMechanicCalc(ctx, spec, 'max_stacks')!)),
    damage_type: spec.appliedStatus!.damageType,
    stack_noun: spec.appliedStatus!.stackNoun,
  };
}

/** Weapon die for this actor + spec, or a rejection when the contract is short. */
function weaponDieFor(
  ctx: MechanicContext,
  spec: AbilitySpec,
): { die: number | null } | { rejected: string } {
  if (!spec.weaponBased) return { die: null };
  const resolution = resolveMainHandDie(
    ctx.actor.equipment,
    ctx.actor.level,
    spec.unarmedDie,
    ctx.weaponProgression,
  );
  if (resolution.kind === 'incomplete') {
    return { rejected: `equipment_contract_incomplete:${resolution.missing.join(',')}` };
  }
  return { die: resolution.die };
}

export interface AttackDecision {
  hit: boolean;
  isCrit: boolean;
  isNat1: boolean;
  roll: number;
  total: number;
  margin: number;
  quality: string;
}

/** Deterministic to-hit decision. Identical inputs always give the same result. */
export function decideAttack(
  ctx: MechanicContext,
  spec: AbilitySpec,
  targetAc: number,
  stream: string,
  critEdge = 0,
  extraHitBonus = 0,
): AttackDecision {
  // ENG-ATTR-003: every rolled player attack uses class-primary accuracy.
  // INT supplies no second universal hit bonus; DEX still owns critical range.
  const accValue = getClassPrimaryValue(ctx.actor.class ?? '', ctx.actor);
  const bonus =
    getAccuracyProficiency(ctx.actor.level) +
    getAccuracyBonus(accValue);

  const roll = ctx.rng.d20(stream, ctx.actor.character_id, spec.abilityKey, ctx.tick);
  const critRange =
    getClassCritRange(ctx.actor.class ?? '') - getDexCritBonus(ctx.actor.dex) - critEdge;
  const total = roll + bonus + extraHitBonus;
  const effectiveAc = Math.max(0, targetAc - (ctx.creatureAcReduction ?? 0));
  const margin = total - effectiveAc;
  const isNat1 = roll === 1;
  const isCrit = roll >= critRange;
  const quality = getHitQuality(margin, isNat1, isCrit);
  return { hit: quality !== 'miss', isCrit, isNat1, roll, total, margin, quality };
}

function gradedCapFor(quality: string, margin: number): number | undefined {
  if (quality === 'glancing') return GLANCING_WEAK_CAP;
  if (quality === 'weak' && margin < -2) return GLANCING_WEAK_CAP;
  return undefined;
}

// ── Shared building blocks ──────────────────────────────────────

interface OffensiveOptions {
  /** Authored multiplier applied to the evaluated magnitude (per-stack riders). */
  multiplier?: number;
  /** Authored crit-range widening (`crit_edge`). */
  critEdge?: number;
  context?: Partial<Record<CalcContextKey, number>>;
}

function offensiveHit(
  ctx: MechanicContext,
  spec: AbilitySpec,
  stream: string,
  options: OffensiveOptions = {},
): MechanicOutcome {
  const outcome = emptyOutcome();
  outcome.cpCost = spec.cpCost;
  const creature = ctx.creature;
  if (!creature) {
    outcome.rejected = 'no_target';
    return outcome;
  }

  const weapon = weaponDieFor(ctx, spec);
  if ('rejected' in weapon) {
    outcome.rejected = weapon.rejected;
    return outcome;
  }

  const effects = ctx.activeEffects ?? [];
  const critEdge = effects
    .filter((effect) => effect.kind === 'offense' && effect.config?.offense_mode === 'crit_edge')
    .reduce((best, effect) => Math.max(best, Math.max(0, Math.floor(effect.magnitude ?? 0))), 0);
  const decision = decideAttack(ctx, spec, creature.ac, `${stream}:hit`, (options.critEdge ?? 0) + critEdge);
  if (!decision.hit) {
    outcome.missed = true;
    outcome.events.push({
      kind: 'attack',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'creature', id: creature.creature_id, name: creature.name },
      hitQuality: 'miss',
      outcomeReason: decision.isNat1 ? 'critical_miss' : 'missed',
      amount: 0,
    });
    return outcome;
  }

  const authored = resolveAmount(ctx, spec, `${stream}:dmg`, weapon.die, options.context) ?? 0;
  const offenseMultiplier = effects
    .filter((effect) => effect.kind === 'offense' && effect.config?.offense_mode === 'damage_mult')
    .reduce((best, effect) => Math.max(best, effect.magnitude ?? 1), 1);
  const stealth = effects.find((effect) => effect.kind === 'stealth');
  const stealthMultiplier = stealth ? Math.max(1, stealth.magnitude ?? 1) : 1;
  const nextHit = effects.find(effect => effect.kind === 'offense' && effect.config?.offense_mode === 'next_hit_mult');
  const nextHitMultiplier = nextHit ? Math.max(1, nextHit.magnitude ?? 1) : 1;
  const base = authored * (options.multiplier ?? 1) * offenseMultiplier * stealthMultiplier * nextHitMultiplier;
  if (nextHit) outcome.consumeEffectIds.push(nextHit.id);
  if (stealth) outcome.consumeEffectIds.push(stealth.id);
  const qualityMult = HIT_QUALITY_MULT[decision.quality as keyof typeof HIT_QUALITY_MULT] ?? 1;
  const normal = Math.max(1, Math.floor(base * qualityMult));
  const critBonus = decision.isCrit ? Math.floor(normal * 0.5) : 0;

  const breakdown = applyMitigationPipeline({
    normalDamage: normal,
    critBonus,
    amplification: ctx.amplification,
    gradedCap: gradedCapFor(decision.quality, decision.margin),
    minimumDamage: 1,
  });

  outcome.creatureDamage = breakdown.applied;
  outcome.landedHits = 1;
  outcome.events.push({
    kind: 'attack',
    abilityKey: spec.abilityKey,
    actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
    target: { type: 'creature', id: creature.creature_id, name: creature.name },
    hitQuality: decision.quality,
    amount: breakdown.applied,
    meta: {
      isCrit: decision.isCrit,
      roll: decision.roll,
      total: decision.total,
      damageType: spec.damageType,
      weaponDie: weapon.die,
      ...(critEdge > 0 ? { criticalEdge: critEdge } : {}),
      ...(offenseMultiplier > 1 ? { offenseMultiplier } : {}),
      ...(stealth ? { ambushMultiplier: stealthMultiplier } : {}),
      ...(nextHit ? { nextHitMultiplier } : {}),
    },
  });
  return outcome;
}

/** Canonical zero-cost basic weapon swing; no authored ability identity. */
export function resolveBasicAttack(ctx: MechanicContext): MechanicOutcome {
  const outcome = emptyOutcome();
  const creature = ctx.creature;
  if (!creature) { outcome.rejected = 'no_target'; return outcome; }
  const weapon = resolveMainHandDie(ctx.actor.equipment, ctx.actor.level, null, ctx.weaponProgression);
  if (weapon.kind === 'incomplete') {
    outcome.rejected = `equipment_contract_incomplete:${weapon.missing.join(',')}`;
    return outcome;
  }
  const spec = {
    abilityKey: 'basic_attack',
    accuracyStat: getClassPrimaryAttribute(ctx.actor.class ?? '') ?? 'str',
    classKey: '', classAbilityKey: '', label: 'Basic attack',
  } as AbilitySpec;
  const main = ctx.actor.equipment.find(row => row.slot === 'main_hand');
  const affinity = getWeaponAffinityBonus(ctx.actor.class ?? '', main?.weapon_tag ?? null);
  const effects = ctx.activeEffects ?? [];
  const critEdge = effects.filter(e => e.kind === 'offense' && e.config?.offense_mode === 'crit_edge')
    .reduce((best, e) => Math.max(best, Math.max(0, Math.floor(e.magnitude ?? 0))), 0);
  const decision = decideAttack(ctx, spec, creature.ac, 'basic_attack:hit', critEdge, affinity.hitBonus);
  if (!decision.hit) {
    outcome.missed = true;
    outcome.events.push({ kind: 'attack', actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'creature', id: creature.creature_id, name: creature.name }, hitQuality: 'miss',
      outcomeReason: decision.isNat1 ? 'critical_miss' : 'missed', amount: 0, meta: { basicAttack: true } });
    return outcome;
  }
  const rolled = ctx.rng.roll('basic_attack:dmg', weapon.die, ctx.actor.character_id, creature.creature_id, ctx.tick);
  const offenseMultiplier = effects.filter(e => e.kind === 'offense' && e.config?.offense_mode === 'damage_mult')
    .reduce((best, e) => Math.max(best, e.magnitude ?? 1), 1);
  const stealth = effects.find(e => e.kind === 'stealth');
  const stealthMultiplier = stealth ? Math.max(1, stealth.magnitude ?? 1) : 1;
  const nextHit = effects.find(effect => effect.kind === 'offense' && effect.config?.offense_mode === 'next_hit_mult');
  const nextHitMultiplier = nextHit ? Math.max(1, nextHit.magnitude ?? 1) : 1;
  const primary = getClassPrimaryValue(ctx.actor.class ?? '', ctx.actor);
  const raw = Math.max(1, Math.floor((rolled + primary / 2) * affinity.damageMult
    * offenseMultiplier * stealthMultiplier * nextHitMultiplier));
  if (nextHit) outcome.consumeEffectIds.push(nextHit.id);
  if (stealth) outcome.consumeEffectIds.push(stealth.id);
  const quality = HIT_QUALITY_MULT[decision.quality as keyof typeof HIT_QUALITY_MULT] ?? 1;
  const normal = Math.max(1, Math.floor(raw * quality));
  const critBonus = decision.isCrit ? Math.floor(normal * 0.5) : 0;
  const breakdown = applyMitigationPipeline({ normalDamage: normal, critBonus,
    amplification: ctx.amplification, gradedCap: gradedCapFor(decision.quality, decision.margin), minimumDamage: 1 });
  outcome.creatureDamage = breakdown.applied;
  outcome.landedHits = 1;
  outcome.events.push({ kind: 'attack', actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
    target: { type: 'creature', id: creature.creature_id, name: creature.name }, hitQuality: decision.quality,
    amount: breakdown.applied, meta: { basicAttack: true, isCrit: decision.isCrit, damageType: 'physical', weaponDie: weapon.die,
      ...(critEdge > 0 ? { criticalEdge: critEdge } : {}),
      ...(offenseMultiplier > 1 ? { offenseMultiplier } : {}),
      ...(stealth ? { ambushMultiplier: stealthMultiplier } : {}),
      ...(nextHit ? { nextHitMultiplier } : {}) } });
  return outcome;
}

function buffEffect(
  ctx: MechanicContext,
  spec: AbilitySpec,
  kind: string,
  targetCharacterId: string,
  magnitude: number,
  extraConfig: Record<string, unknown> = {},
): ProposedEffectInsert {
  const durationMs = resolveDurationMs(ctx, spec);
  const isStance = spec.activation === 'stance';
  const target = targetCharacterId === ctx.actor.character_id ? ctx.actor
    : ctx.ally?.character_id === targetCharacterId ? ctx.ally : null;
  const timing = !isStance && durationMs
    ? combat2TickTiming(ctx.tick, durationMs, spec.intervalMs ?? COMBAT2_TICK_MS)
    : null;
  return {
    kind,
    effect_type: spec.effectType ?? spec.abilityKey,
    ability_key: spec.abilityKey,
    target_character_id: targetCharacterId,
    source_character_id: ctx.actor.character_id,
    stacks: 1,
    magnitude,
    config: { ...spec.config, ...extraConfig, ...(timing ?? {}),
      ...(target ? { target_fighter_id: target.id, target_entry_seq: target.entry_seq } : {}),
      ...(isStance ? { persistent_stance: true } : {}) },
    // A stance has no wall-clock expiry: its lifetime is the stance itself.
    expires_at: isStance || !durationMs ? null : iso(ctx.nowMs + durationMs),
    next_due_at: timing ? iso(ctx.nowMs + (spec.intervalMs ?? COMBAT2_TICK_MS)) : null,
    interval_ms: spec.intervalMs,
    is_reservation: false,
  };
}

function characterBuff(ctx: MechanicContext, spec: AbilitySpec, kind: string): MechanicOutcome {
  const outcome = emptyOutcome();
  outcome.cpCost = spec.cpCost;
  const magnitude = resolveAmount(ctx, spec, `${kind}:mag`, null) ?? 0;
  const targets: SnapshotFighter[] =
    spec.targetType === 'ally' && ctx.ally ? [ctx.ally] : [ctx.actor];
  for (const target of targets) {
    outcome.effects.push(buffEffect(ctx, spec, kind, target.character_id, magnitude));
    // A configured evasion effect can also author an independent next-hit
    // multiplier/window. Evading must not consume this offensive charge.
    const window = Number(spec.config.next_hit_window_ms ?? 0);
    if (kind === 'evasion' && window > 0 && magnitude > 1) {
      outcome.effects.push(buffEffect(ctx, { ...spec, activation: 'instant',
        durationCalc: { base: window, terms: [], unit: 'ms' } },
      'offense', target.character_id, magnitude, { offense_mode: 'next_hit_mult', consumed_on_hit: true }));
    }
    outcome.events.push({
      kind: 'buff_applied',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'character', id: target.character_id, name: target.name },
      amount: magnitude,
      meta: { effectKind: kind, durationMs: resolveDurationMs(ctx, spec), stance: spec.activation === 'stance' },
    });
  }
  return outcome;
}

function partyPresenceEffect(
  ctx: MechanicContext,
  spec: AbilitySpec,
  kind: string,
  cpPerTick = 0,
): MechanicOutcome {
  const outcome = emptyOutcome();
  outcome.cpCost = spec.cpCost;
  const magnitude = resolveAmount(ctx, spec, `${kind}:mag`, null) ?? 0;
  const durationMs = resolveDurationMs(ctx, spec) ?? 0;
  const timing = combat2TickTiming(ctx.tick, durationMs, COMBAT2_TICK_MS);
  outcome.effects.push({
    ...buffEffect(ctx, { ...spec, intervalMs: COMBAT2_TICK_MS }, kind, ctx.actor.character_id, magnitude, {
      ...timing, presence_effect: true, source_fighter_id: ctx.actor.id,
      source_entry_seq: ctx.actor.entry_seq, cp_per_tick: Math.max(0, Math.floor(cpPerTick)),
    }),
    interval_ms: COMBAT2_TICK_MS,
    next_due_at: iso(ctx.nowMs + COMBAT2_TICK_MS),
  });
  outcome.events.push({ kind: 'aura_started', abilityKey: spec.abilityKey,
    actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name }, amount: magnitude,
    meta: { effectKind: kind, durationMs, intervalMs: COMBAT2_TICK_MS,
      cpPerTick: Math.max(0, Math.floor(cpPerTick)) } });
  return outcome;
}

function creatureDebuff(ctx: MechanicContext, spec: AbilitySpec, kind: string): MechanicOutcome {
  const outcome = emptyOutcome();
  outcome.cpCost = spec.cpCost;
  const creature = ctx.creature;
  if (!creature) {
    outcome.rejected = 'no_target';
    return outcome;
  }
  const weapon = weaponDieFor(ctx, spec);
  if ('rejected' in weapon) {
    outcome.rejected = weapon.rejected;
    return outcome;
  }
  const magnitude = resolveAmount(ctx, spec, `${kind}:mag`, weapon.die) ?? 0;
  const durationMs = resolveDurationMs(ctx, spec);
  const timing = durationMs
    ? combat2TickTiming(ctx.tick, durationMs, spec.intervalMs ?? COMBAT2_TICK_MS)
    : null;
  const status = spec.appliedStatus;
  const maxStacks = Math.max(1, Math.floor(Number(
    (status?.stacks.max_stacks_calc as Record<string, unknown> | undefined)?.base ?? spec.config.max_stacks ?? 1,
  )));
  outcome.effects.push({
    kind,
    effect_type: status?.effectType ?? spec.effectType ?? spec.abilityKey,
    ability_key: spec.abilityKey,
    target_creature_id: creature.creature_id,
    source_character_id: ctx.actor.character_id,
    stacks: 1,
    magnitude,
    config: { ...spec.config, ...(timing ?? {}), node_creature_id: creature.id,
      spawn_seq: creature.spawn_seq, source_fighter_id: ctx.actor.id,
      source_entry_seq: ctx.actor.entry_seq, max_stacks: maxStacks,
      damage_type: status?.damageType ?? spec.damageType },
    expires_at: durationMs ? iso(ctx.nowMs + durationMs) : null,
    next_due_at: spec.intervalMs ? iso(ctx.nowMs + spec.intervalMs) : null,
    interval_ms: spec.intervalMs,
    is_reservation: false,
  });
  outcome.events.push({
    kind: kind === 'dot' ? 'dot_applied' : 'debuff_applied',
    abilityKey: spec.abilityKey,
    actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
    target: { type: 'creature', id: creature.creature_id, name: creature.name },
    amount: magnitude,
    meta: { effectKind: kind, durationMs, intervalMs: spec.intervalMs },
  });
  return outcome;
}

// ── The closed map ──────────────────────────────────────────────

export type MechanicHandler = (ctx: MechanicContext, spec: AbilitySpec) => MechanicOutcome;

export const MECHANIC_HANDLERS: Record<MechanicKey, MechanicHandler> = {
  weapon_attack: (ctx, spec) => offensiveHit(ctx, spec, 'weapon_attack'),

  spell_attack: (ctx, spec) => {
    if (!spec.sharedStackType && spec.extraCpMax === undefined) return offensiveHit(ctx, spec, 'spell_attack');
    const stacks = Math.max(0, ctx.sharedStacks ?? 0);
    return offensiveHit(ctx, spec, 'spell_attack', {
      multiplier: spec.sharedStackType
        ? 1 + stacks * Math.max(0, resolveMechanicCalc(ctx, spec, 'per_stack_multiplier', { active_stacks: stacks }) ?? 0) : 1,
      context: { ...(spec.sharedStackType ? { active_stacks: stacks } : {}),
        ...(spec.extraCpMax !== undefined ? { extra_cp: ctx.extraCp ?? 0 } : {}) },
    });
  },

  multi_attack: (ctx, spec) => {
    const merged = emptyOutcome();
    merged.cpCost = spec.cpCost;
    // Authored attack count (Barrage: `arrow_count`), never a hard-coded number.
    const count = Math.max(1, Math.floor(resolveMechanicCalc(ctx, spec, 'arrow_count') ?? 1));
    let total = 0;
    const consumed = new Set<string>();
    for (let i = 0; i < count; i++) {
      const single = offensiveHit({ ...ctx,
        activeEffects: ctx.activeEffects?.filter(effect => !consumed.has(effect.id)) }, spec, `multi_attack:${i}`);
      if (single.rejected) return single;
      total += single.creatureDamage ?? 0;
      merged.landedHits = (merged.landedHits ?? 0) + (single.landedHits ?? 0);
      merged.events.push(...single.events);
      for (const id of single.consumeEffectIds) consumed.add(id);
    }
    merged.creatureDamage = total;
    merged.consumeEffectIds.push(...consumed);
    merged.events.push({
      kind: 'multi_attack_summary',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      amount: total,
      meta: { attacks: count },
    });
    return merged;
  },

  burst_damage: (ctx, spec) =>
    offensiveHit(ctx, spec, 'burst_damage', {
      // Authored crit widening (Grand Finale `crit_edge`).
      critEdge: Math.max(0, Math.floor(resolveMechanicCalc(ctx, spec, 'crit_edge') ?? 0)),
    }),

  dot_debuff: (ctx, spec) => creatureDebuff(ctx, spec, 'dot'),

  heal: (ctx, spec) => {
    const outcome = emptyOutcome();
    outcome.cpCost = spec.cpCost;
    const target = spec.targetType === 'ally' && ctx.ally ? ctx.ally : ctx.actor;
    const amount = resolveAmount(ctx, spec, 'heal', null) ?? 0;
    outcome.healing = amount;
    outcome.events.push({
      kind: 'heal',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'character', id: target.character_id, name: target.name },
      amount,
    });
    return outcome;
  },

  hp_transfer: (ctx, spec) => {
    const outcome = emptyOutcome();
    outcome.cpCost = spec.cpCost;
    const target = ctx.ally;
    if (!target) {
      outcome.rejected = 'no_target';
      return outcome;
    }
    const requested = resolveAmount(ctx, spec, 'hp_transfer', null) ?? 0;
    // Authored floor: the caster may never fall below the reserved HP.
    const reserve = Math.max(0, Math.floor(resolveMechanicCalc(ctx, spec, 'reserve_hp') ?? 0));
    const spendable = Math.max(0, ctx.actor.hp - reserve);
    const receivable = Math.max(0, target.max_hp - target.hp);
    const amount = Math.min(requested, spendable, receivable);
    if (amount <= 0) {
      outcome.rejected = 'insufficient_hp';
      return outcome;
    }
    outcome.healing = amount;
    outcome.actorHpCost = amount;
    outcome.events.push({
      kind: 'hp_transfer',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'character', id: target.character_id, name: target.name },
      amount,
      meta: { reserveHp: reserve },
    });
    return outcome;
  },

  party_regen: (ctx, spec) => partyPresenceEffect(ctx, spec, 'party_regen'),
  absorb_buff: (ctx, spec) => {
    const outcome = characterBuff(ctx, spec, 'absorb');
    for (const effect of outcome.effects) effect.config = { ...(effect.config ?? {}),
      target_fighter_id: ctx.ally?.id ?? ctx.actor.id,
      target_entry_seq: ctx.ally?.entry_seq ?? ctx.actor.entry_seq };
    return outcome;
  },
  evasion_buff: (ctx, spec) => characterBuff(ctx, spec, 'evasion'),
  offense_buff: (ctx, spec) => characterBuff(ctx, spec, 'offense'),
  regen_buff: (ctx, spec) => {
    if (spec.targetType !== 'party') return characterBuff(ctx, spec, 'regen');
    return partyPresenceEffect(
      ctx,
      spec,
      'party_regen',
      resolveMechanicCalc(ctx, spec, 'cp_per_tick') ?? 0,
    );
  },
  stealth_buff: (ctx, spec) => characterBuff(ctx, spec, 'stealth'),

  block_buff: (ctx, spec) => {
    const outcome = emptyOutcome();
    outcome.cpCost = spec.cpCost;
    if (spec.requiresShield && !hasShield(ctx.actor.equipment)) {
      outcome.rejected = 'requires_shield';
      return outcome;
    }
    const amount = Math.max(0, Math.floor(resolveMechanicCalc(ctx, spec, 'block_amount') ?? 0));
    const chance = resolveMechanicCalc(ctx, spec, 'block_chance') ?? 0;
    const cap = typeof spec.config.block_chance_cap === 'number'
      ? (spec.config.block_chance_cap as number)
      : 1;
    outcome.effects.push(
      buffEffect(ctx, spec, 'block', ctx.actor.character_id, amount, {
        block_chance: Math.min(cap, Math.max(0, chance)),
      }),
    );
    outcome.events.push({
      kind: 'buff_applied',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      amount,
      meta: { effectKind: 'block', blockChance: Math.min(cap, Math.max(0, chance)) },
    });
    return outcome;
  },

  mitigation_buff: (ctx, spec) => {
    const outcome = emptyOutcome();
    outcome.cpCost = spec.cpCost;
    const params = readMitigationParams(spec.config);
    // Percent effects store a fraction, not integer damage. Preserve the
    // authored evaluator's precision until the incoming-damage pipeline rounds
    // the reduction. Flat mitigation keeps its existing amount semantics.
    const magnitude = params.mode === 'percent' && spec.amountCalc
      ? Math.max(0, evaluateCalc(spec.amountCalc, calcInputs(ctx, spec, 'mitigation', null)))
      : resolveAmount(ctx, spec, 'mitigation', null) ?? 0;
    const target = spec.targetType === 'ally' && ctx.ally ? ctx.ally : ctx.actor;
    outcome.effects.push(
      buffEffect(ctx, spec, 'mitigation', target.character_id, magnitude, {
        mitigation_mode: params.mode,
        shield_dr_bonus: params.shieldDrBonus,
        // Authored only: a missing magnitude means no softening, never a default.
        ...(params.critSofteningPct === null ? {} : { crit_softening_pct: params.critSofteningPct }),
        ...(params.critChanceReductionPct === null ? {} : { crit_chance_reduction_pct: params.critChanceReductionPct }),
        ...(params.mitigationCeilingPct === null
          ? {}
          : { mitigation_ceiling_pct: params.mitigationCeilingPct }),
        is_taunt: params.isTaunt,
      }),
    );
    outcome.events.push({
      kind: 'buff_applied',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'character', id: target.character_id, name: target.name },
      amount: magnitude,
      meta: { effectKind: 'mitigation', mode: params.mode, isTaunt: params.isTaunt },
    });
    return outcome;
  },

  control_debuff: (ctx, spec) => {
    if (!spec.contactDebuff) return creatureDebuff(ctx, spec, 'control');
    const outcome = characterBuff(ctx, spec, 'contact_status');
    for (const effect of outcome.effects) effect.config = { ...effect.config,
      contact_effect_type: spec.contactDebuff, contact_duration_ms: resolveDurationMs(ctx, spec) };
    return outcome;
  },

  stack_apply: (ctx, spec) => {
    const outcome = emptyOutcome();
    outcome.cpCost = spec.cpCost;
    const creature = ctx.creature;
    if (!creature && spec.activation === 'stance' && spec.targetType === 'self') {
      const trigger = spec.config.trigger === 'pulse' ? 'successful_pulse_hit' : 'weapon_hit';
      const stat = (key: unknown): number => typeof key === 'string' && key in ctx.actor
        ? Number(ctx.actor[key as keyof SnapshotFighter]) : 0;
      const dotStat = stat(spec.config.dot_stat);
      const dotPerTick = Math.max(0, Math.floor(
        dotStat * Number(spec.config.dot_stat_mult ?? 0) * Number(spec.config.dot_global_mult ?? 1),
      ));
      const durationBase = Math.max(0, Number(spec.config.dot_duration_ms ?? 0));
      const durationExtra = Math.max(0, stat(spec.config.dot_duration_stat))
        * Math.max(0, Number(spec.config.dot_duration_per_point_ms ?? 0));
      const durationCap = Math.max(durationBase, Number(spec.config.dot_duration_cap_ms ?? durationBase + durationExtra));
      const stackDurationMs = Math.min(durationCap, durationBase + durationExtra);
      const maxStacks = Math.max(1, Math.floor(resolveMechanicCalc(ctx, spec, 'max_stacks') ?? 1));
      const pulseDamage = trigger === 'successful_pulse_hit'
        ? Math.max(1, Math.floor(Number(spec.config.pulse_damage_base ?? 0)
          + stat(spec.config.pulse_damage_stat) * Number(spec.config.pulse_damage_stat_mult ?? 0.25)))
        : 0;
      const magnitude = Math.min(1, Math.max(0, spec.amountCalc
        ? evaluateCalc(spec.amountCalc, calcInputs(ctx, spec, 'stack_source:chance', null)) : 0));
      outcome.effects.push(buffEffect(ctx, spec, 'stack_source', ctx.actor.character_id, magnitude, {
        stack_trigger: trigger,
        stack_effect_type: spec.effectType ?? spec.abilityKey,
        stack_duration_ms: stackDurationMs,
        stack_interval_ms: COMBAT2_HEARTBEAT_MS,
        dot_per_tick: dotPerTick,
        max_stacks: maxStacks,
        pulse_damage: pulseDamage,
        source_fighter_id: ctx.actor.id,
        source_entry_seq: ctx.actor.entry_seq,
        ...(spec.stackGrouping === 'caster_status' ? {
          ...resolveOwnedStackConfig(ctx, spec),
          pulse_damage: Math.max(1, Math.floor(resolveMechanicCalc(ctx, spec, 'pulse_damage')!)),
        } : {}),
      }));
      return outcome;
    }
    if (!creature) {
      outcome.rejected = 'no_target';
      return outcome;
    }
    const existing = Math.max(0, ctx.existingStacks ?? 0);
    const maxStacks = Math.max(1, Math.floor(resolveMechanicCalc(ctx, spec, 'max_stacks') ?? 1));
    if (existing >= maxStacks) {
      outcome.rejected = 'max_stacks';
      return outcome;
    }
    const durationMs = resolveDurationMs(ctx, spec)
      ?? (typeof spec.config.dot_duration_ms === 'number' ? (spec.config.dot_duration_ms as number) : null);
    outcome.effects.push({
      kind: 'stack',
      effect_type: spec.stackType ?? spec.effectType ?? spec.abilityKey,
      ability_key: spec.abilityKey,
      target_creature_id: creature.creature_id,
      source_character_id: ctx.actor.character_id,
      stacks: 1,
      magnitude: resolveAmount(ctx, spec, 'stack_apply', null) ?? 0,
      config: spec.config,
      expires_at: durationMs ? iso(ctx.nowMs + durationMs) : null,
      is_reservation: false,
    });
    outcome.events.push({
      kind: 'stack_applied',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'creature', id: creature.creature_id, name: creature.name },
      amount: existing + 1,
      meta: { stacks: existing + 1, maxStacks, stackNoun: spec.config.stack_noun },
    });
    return outcome;
  },

  stack_consume: (ctx, spec) => {
    const stacks = Math.max(0, ctx.existingStacks ?? 0);
    // Authored per-stack rider, evaluated with the consumed stacks in context.
    const perStack = resolveMechanicCalc(
      ctx,
      spec,
      'per_stack_multiplier',
      { consumed_stacks: stacks, active_stacks: stacks },
    ) ?? 0;
    const outcome = offensiveHit(ctx, spec, 'stack_consume', {
      multiplier: 1 + Math.max(0, perStack) * stacks,
      context: { consumed_stacks: stacks, active_stacks: stacks },
    });
    const consumed = spec.stackConsumeOn === 'landed_hit' && (outcome.landedHits ?? 0) === 0 ? 0 : stacks;
    outcome.meta_stacks_consumed = consumed;
    const attack = outcome.events.find(event => event.kind === 'attack');
    if (attack) attack.meta = { ...(attack.meta ?? {}), stacksConsumed: consumed,
      stackNoun: spec.config.stack_noun ?? 'stack' };
    return outcome;
  },

  aura_pulse: (ctx, spec) => {
    const outcome = emptyOutcome();
    outcome.cpCost = spec.cpCost;
    const durationMs = resolveDurationMs(ctx, spec);
    const magnitude = resolveAmount(ctx, spec, 'aura_pulse', null) ?? 0;
    const timing = durationMs ? combat2TickTiming(ctx.tick, durationMs, COMBAT2_TICK_MS) : null;
    // A node aura is anchored on its caster: the pulse resolves against whoever
    // is present when it fires, so it is not bound to one creature target.
    outcome.effects.push({
      kind: 'aura',
      effect_type: spec.effectType ?? spec.abilityKey,
      ability_key: spec.abilityKey,
      target_character_id: ctx.actor.character_id,
      source_character_id: ctx.actor.character_id,
      stacks: 1,
      magnitude,
      config: { ...spec.config, ...(timing ?? {}), source_fighter_id: ctx.actor.id,
        source_entry_seq: ctx.actor.entry_seq, damage_type: spec.damageType },
      expires_at: durationMs ? iso(ctx.nowMs + durationMs) : null,
      next_due_at: timing ? iso(ctx.nowMs + COMBAT2_TICK_MS) : null,
      interval_ms: timing ? COMBAT2_TICK_MS : null,
      is_reservation: false,
    });
    outcome.events.push({
      kind: 'aura_started',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      amount: magnitude,
      meta: { durationMs, intervalMs: spec.intervalMs },
    });
    return outcome;
  },

  /**
   * Reactive retaliation. The authored catalogue currently spells Holy Shield's
   * The authored `reactive_holy` mechanic is normalized onto this key by
   * `catalog.ts` at the MECHANIC level (same lifecycle, holy damage type), so
   * Holy Shield resolves here with its authored damage type, magnitude
   * (`retaliation_damage`), trigger configuration and source attribution intact.
   * The effect is owned by, and attributed to, the character that activated it.
   */
  reactive_damage: (ctx, spec) => {
    const outcome = emptyOutcome();
    outcome.cpCost = spec.cpCost;
    const magnitude = Math.max(
      0,
      Math.floor(resolveMechanicCalc(ctx, spec, 'retaliation_damage') ?? 0),
    );
    outcome.effects.push(
      buffEffect(ctx, spec, 'reactive', ctx.actor.character_id, magnitude, {
        once_per_attacker_per_tick: spec.config.once_per_attacker_per_tick === true,
        damage_type: spec.damageType,
      }),
    );
    outcome.events.push({
      kind: 'buff_applied',
      abilityKey: spec.abilityKey,
      actor: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      target: { type: 'character', id: ctx.actor.character_id, name: ctx.actor.name },
      amount: magnitude,
      meta: { effectKind: 'reactive' },
    });
    return outcome;
  },
};
