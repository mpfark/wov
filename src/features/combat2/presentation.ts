import type { GameLogEvent, LogActor, LogEventType } from '@/features/combat/events/log-event';
import type { Combat2DeliverySessionState } from './useCombat2DeliverySession';
import type { Combat2TickBatch } from './delivery';
import { formatCombat2Event } from './event-message';

export interface Combat2PresentationCharacter {
  id: string;
  level: number;
  xp: number;
  gold: number;
  hp: number;
  maxHp: number;
  cp: number;
  maxCp: number;
  mp: number;
  maxMp: number;
}

export interface Combat2PresentationAlly {
  characterId: string;
  fighterId: string;
  entrySeq: number;
  name: string;
  hp: number;
  maxHp: number;
  cp: number;
  maxCp: number;
  mp: number;
  maxMp: number;
  present: boolean;
}

export interface Combat2PresentationRewardClaim {
  id: string;
  encounterId: string;
  characterId: string;
  creatureId: string;
  spawnSeq: number;
  xpAwarded: number;
  goldAwarded: number;
  /** Optional until a Combat2 authority actually supplies combat renown. */
  renownAwarded: number;
  isKiller: boolean;
  createdAt: string;
}

export interface Combat2PresentationCreature {
  id: string;
  creatureId: string;
  spawnSeq: number;
  name: string;
  hp: number;
  maxHp: number;
  isAlive: boolean;
  engaged: boolean;
  tankFighterId: string | null;
  isCurrentCharacterTank: boolean;
  pendingAction: Combat2PresentationPendingAction | null;
}

export interface Combat2PresentationPendingAction {
  abilityKey: string;
  abilityLabel: string | null;
  startedAtTick: number;
  resolveAtTick: number;
  targetMode: 'current_tank_at_resolution' | 'all_present_at_resolution' | 'tank_plus_others';
  targetFighterId: string | null;
  targetCharacterId: string | null;
  targetEntrySeq: number | null;
}

export interface Combat2PresentationTelegraph extends Combat2PresentationPendingAction {
  id: string;
  encounterId: string;
  nodeCreatureId: string;
  creatureId: string;
  spawnSeq: number;
  creatureName: string;
  targetIsCurrentCharacter: boolean;
}

export function combat2CreatureLifeKey(creatureId: string, spawnSeq: number): string {
  return `${creatureId}:${spawnSeq}`;
}

export type Combat2EffectCategory = 'beneficial' | 'harmful' | 'stance' | 'unknown';

export interface Combat2PresentationEffect {
  id: string;
  kind: string;
  effectType: string | null;
  abilityKey: string | null;
  sourceCharacterId: string | null;
  sourceCreatureId: string | null;
  targetCharacterId: string | null;
  targetCreatureId: string | null;
  magnitude: number | null;
  stacks: number | null;
  expiresAt: string | null;
  nextDueAt: string | null;
  intervalMs: number | null;
  lastPulseTick: number | null;
  isReservation: boolean;
  category: Combat2EffectCategory;
}

export interface Combat2ReservationPresentation {
  reservedCp: number;
  reservedBuffs: Record<string, { reserved: number }>;
}

export function selectCombat2Reservations(
  effects: readonly Combat2PresentationEffect[],
): Combat2ReservationPresentation {
  const reservedBuffs: Record<string, { reserved: number }> = {};
  for (const effect of effects) {
    if (!effect.isReservation || effect.abilityKey === null) continue;
    reservedBuffs[effect.abilityKey] = { reserved: Math.max(0, effect.magnitude ?? 0) };
  }
  return {
    reservedCp: Object.values(reservedBuffs).reduce((sum, reservation) => sum + reservation.reserved, 0),
    reservedBuffs,
  };
}

export interface Combat2PresentationModel {
  encounterId: string;
  encounterTick: number;
  stateVersion: number;
  encounterStatus: string;
  fighterPresent: boolean;
  fighterExitState: 'pending' | 'exited' | 'dead' | null;
  autoattack: { targetCreatureId: string; nodeCreatureId: string; spawnSeq: number; active: boolean } | null;
  character: Combat2PresentationCharacter;
  allies: readonly Combat2PresentationAlly[];
  creatures: readonly Combat2PresentationCreature[];
  effects: readonly Combat2PresentationEffect[];
  characterEffects: readonly Combat2PresentationEffect[];
  creatureEffects: Readonly<Record<string, readonly Combat2PresentationEffect[]>>;
  telegraphs: readonly Combat2PresentationTelegraph[];
  telegraphsByCreatureLife: Readonly<Record<string, Combat2PresentationTelegraph>>;
  rewardClaims: readonly Combat2PresentationRewardClaim[];
  events: readonly GameLogEvent[];
  lastAppliedTick: number;
}

export interface Combat2PresentationState {
  status: Combat2DeliverySessionState['status'];
  model: Combat2PresentationModel | null;
  error: string | null;
}

export class Combat2PresentationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Combat2PresentationError';
  }
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function stringField(row: Record<string, unknown>, key: string): string {
  if (typeof row[key] !== 'string' || row[key] === '') throw new Combat2PresentationError(`combat2_sync ${key} is invalid`);
  return row[key] as string;
}

function numberField(row: Record<string, unknown>, key: string): number {
  const value = row[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Combat2PresentationError(`combat2_sync ${key} is invalid`);
  return value;
}

function integerField(row: Record<string, unknown>, key: string): number {
  const value = numberField(row, key);
  if (!Number.isSafeInteger(value) || value < 0) throw new Combat2PresentationError(`combat2_sync ${key} is invalid`);
  return value;
}

function optionalString(row: Record<string, unknown>, key: string): string | null {
  const value = row[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string' || value === '') throw new Combat2PresentationError(`combat2_sync ${key} is invalid`);
  return value;
}

function optionalNumber(row: Record<string, unknown>, key: string): number | null {
  const value = row[key];
  if (value === null || value === undefined) return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Combat2PresentationError(`combat2_sync ${key} is invalid`);
  return value;
}

function optionalInteger(row: Record<string, unknown>, key: string): number | null {
  const value = optionalNumber(row, key);
  if (value === null) return null;
  if (!Number.isSafeInteger(value) || value < 0) throw new Combat2PresentationError(`combat2_sync ${key} is invalid`);
  return value;
}

function optionalTimestamp(row: Record<string, unknown>, key: string): string | null {
  const value = optionalString(row, key);
  if (value !== null && !Number.isFinite(Date.parse(value))) throw new Combat2PresentationError(`combat2_sync ${key} is invalid`);
  return value;
}

const BENEFICIAL_KINDS = new Set(['absorb', 'aura', 'block', 'evasion', 'mitigation', 'offense', 'reactive', 'regen', 'stealth', 'party_regen']);
const HARMFUL_KINDS = new Set(['control', 'dot', 'stack']);

function parseEffects(values: unknown[], characterId: string): {
  effects: Combat2PresentationEffect[];
  characterEffects: Combat2PresentationEffect[];
  creatureEffects: Record<string, Combat2PresentationEffect[]>;
} {
  const parsed = values.map((value) => {
    const row = record(value);
    if (!row || typeof row.isReservation !== 'boolean') throw new Combat2PresentationError('combat2_sync effect is malformed');
    const kind = stringField(row, 'kind');
    const targetCharacterId = optionalString(row, 'targetCharacterId');
    const targetCreatureId = optionalString(row, 'targetCreatureId');
    const targetInvalid = kind === 'autoattack'
      ? targetCharacterId === null || targetCreatureId === null
      : (targetCharacterId === null) === (targetCreatureId === null);
    if (targetInvalid) {
      throw new Combat2PresentationError('combat2_sync effect target is ambiguous');
    }
    return {
      id: stringField(row, 'id'),
      kind,
      effectType: optionalString(row, 'effectType'),
      abilityKey: optionalString(row, 'abilityKey'),
      sourceCharacterId: optionalString(row, 'sourceCharacterId'),
      sourceCreatureId: optionalString(row, 'sourceCreatureId'),
      targetCharacterId,
      targetCreatureId,
      magnitude: optionalNumber(row, 'magnitude'),
      stacks: optionalInteger(row, 'stacks'),
      expiresAt: optionalTimestamp(row, 'expiresAt'),
      nextDueAt: optionalTimestamp(row, 'nextDueAt'),
      intervalMs: optionalInteger(row, 'intervalMs'),
      lastPulseTick: optionalInteger(row, 'lastPulseTick'),
      isReservation: row.isReservation,
      category: 'unknown' as Combat2EffectCategory,
    };
  });
  const reservations = new Set(parsed.filter((effect) => effect.isReservation).map((effect) => `${effect.targetCharacterId}:${effect.abilityKey}`));
  for (const effect of parsed) {
    const pairedStance = effect.targetCharacterId !== null
      && reservations.has(`${effect.targetCharacterId}:${effect.abilityKey}`);
    effect.category = effect.isReservation || pairedStance
      ? 'stance'
      : BENEFICIAL_KINDS.has(effect.kind)
        ? 'beneficial'
        : HARMFUL_KINDS.has(effect.kind)
          ? 'harmful'
          : 'unknown';
  }
  const characterEffects = parsed.filter((effect) => effect.targetCharacterId === characterId);
  const creatureEffects: Record<string, Combat2PresentationEffect[]> = {};
  for (const effect of parsed) {
    if (!effect.targetCreatureId) continue;
    (creatureEffects[effect.targetCreatureId] ??= []).push(effect);
  }
  return { effects: parsed, characterEffects, creatureEffects };
}

function actor(value: unknown): LogActor | undefined {
  const row = record(value);
  if (!row || (row.type !== 'character' && row.type !== 'creature')) return undefined;
  return {
    kind: row.type === 'character' ? 'player' : 'creature',
    ...(typeof row.id === 'string' ? { id: row.id } : {}),
    ...(typeof row.name === 'string' ? { name: row.name } : {}),
  };
}

const EVENT_TYPES: Record<string, LogEventType> = {
  attack: 'ability', creature_attack: 'attack', orb_attack: 'ability', attack_evaded: 'mitigation', absorb: 'mitigation', heal: 'heal', hp_transfer: 'heal',
  buff_applied: 'buff', aura: 'ability', aura_started: 'buff', reservation: 'buff',
  stance_activated: 'buff', stance_dropped: 'buff', stack: 'debuff', stack_applied: 'debuff',
  effect_pulse: 'dot_tick', party_restore: 'heal', consecrate_heal: 'heal', consecrate_pulse: 'ability',
  effect_expired: 'debuff', action_rejected: 'error',
  dot_applied: 'debuff', debuff_applied: 'debuff', fighter_fled: 'positioning', fighter_exit_failed: 'error',
  boss_telegraph: 'boss_telegraph', boss_cast_evaded: 'mitigation',
  creature_died: 'kill', character_died: 'death', multi_attack_summary: 'ability',
  xp_reward: 'reward', gold_reward: 'reward', salvage_reward: 'reward', renown_reward: 'reward', familiarity_rank_up: 'reward', loot_drop: 'loot', loot_result: 'loot',
  item_proc_heal: 'heal', item_proc_damage: 'ability', durability_lost: 'system', equipment_broken: 'system',
};

function presentEvents(batches: readonly Combat2TickBatch[], characterId: string, classKey?: string): GameLogEvent[] {
  const events = new Map<string, GameLogEvent>();
  for (const batch of [...batches].sort((a, b) => a.tick - b.tick)) {
    batch.events.forEach((event, index) => {
      if (!event || typeof event.kind !== 'string' || !event.kind) return;
      const id = `${batch.id}:${typeof event.seq === 'number' ? event.seq : index}`;
      if (events.has(id)) return;
      const message = formatCombat2Event(event, { characterId, classKey,
        stanceActivated: batch.events.some(other => other.kind === 'stance_activated'
          && other.abilityKey === event.abilityKey && !!event.actor?.id && other.actor?.id === event.actor.id),
      });
      if (message === null) return;
      const type = EVENT_TYPES[event.kind] ?? 'unknown';
      events.set(id, {
        v: 1,
        id,
        ts: Number.isFinite(Date.parse(batch.createdAt)) ? Date.parse(batch.createdAt) : batch.tick,
        type,
        message,
        source: actor(event.actor),
        target: actor(event.target),
        // The shared renderer appends any amount absent from the prose. Do not
        // turn a miss/application-only message back into an unexplained [0]/[6].
        ...(typeof event.amount === 'number' && event.amount > 0
          && ['attack', 'creature_attack', 'effect_pulse', 'heal', 'hp_transfer', 'stance_activated'].includes(event.kind)
          && event.hitQuality !== 'miss' && !['missed', 'critical_miss'].includes(event.outcomeReason ?? '')
          ? { amount: event.amount } : {}),
        ...(typeof event.abilityKey === 'string' ? { abilityKey: event.abilityKey } : {}),
        ...((event.kind === 'xp_reward' || event.kind === 'gold_reward' || event.kind === 'renown_reward' || event.kind === 'salvage_reward')
          && typeof event.amount === 'number' && event.amount > 0 ? {
            amount: event.amount,
            amountKind: event.kind === 'xp_reward' ? 'xp' as const
              : event.kind === 'gold_reward' ? 'gold' as const : event.kind === 'salvage_reward' ? 'stacks' as const : 'renown' as const,
            effectType: event.kind,
          } : {}),
        ...(type === 'unknown' ? { severity: 'notable' as const } : {}),
      });
    });
  }
  return [...events.values()];
}

function parseRewardClaims(
  values: unknown[],
  encounterId: string,
  characterId: string,
): Combat2PresentationRewardClaim[] {
  const claims = new Map<string, Combat2PresentationRewardClaim>();
  for (const value of values) {
    const row = record(value);
    if (!row || typeof row.isKiller !== 'boolean') {
      throw new Combat2PresentationError('combat2_sync reward claim is malformed');
    }
    const creatureId = stringField(row, 'creatureId');
    const spawnSeq = integerField(row, 'spawnSeq');
    const id = JSON.stringify([encounterId, characterId, creatureId, spawnSeq]);
    const createdAt = stringField(row, 'createdAt');
    if (!Number.isFinite(Date.parse(createdAt))) {
      throw new Combat2PresentationError('combat2_sync createdAt is invalid');
    }
    claims.set(id, {
      id, encounterId, characterId, creatureId, spawnSeq,
      xpAwarded: integerField(row, 'xpAwarded'),
      goldAwarded: integerField(row, 'goldAwarded'),
      renownAwarded: optionalInteger(row, 'renownAwarded') ?? 0,
      isKiller: row.isKiller,
      createdAt,
    });
  }
  return [...claims.values()];
}

interface CombatRewardLineInput {
  id: string;
  creatureId: string;
  creatureName?: string;
  spawnSeq?: number;
  xpAwarded: number;
  goldAwarded: number;
  renownAwarded: number;
  isKiller: boolean;
  createdAt: string;
  /** Predictions retain the death event's id so their round divider stays stable. */
  lineId?: string;
}

function joinRewardParts(parts: readonly string[]): string {
  if (parts.length < 2) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
}

function presentCombatRewards(
  batchEvents: readonly GameLogEvent[],
  claims: readonly CombatRewardLineInput[],
  characterId: string,
  creatures: readonly Combat2PresentationCreature[] = [],
): GameLogEvent[] {
  // The death row, reward events and reward-claim snapshot describe one outcome.
  // Consume only exact structured identities/amounts belonging to this character.
  const consumed = new Set<string>();
  const claimEvents = claims.map((claim): GameLogEvent => {
    const creature = creatures.find(row => row.creatureId === claim.creatureId
      && (claim.spawnSeq === undefined || row.spawnSeq === claim.spawnSeq));
    const death = batchEvents.find(event => !consumed.has(event.id)
      && event.type === 'kill' && event.source?.kind === 'creature'
      && event.source.id === claim.creatureId);
    if (death) consumed.add(death.id);
    let creatureName = claim.creatureName ?? creature?.name ?? death?.source?.name;
    for (const [kind, amount] of [
      ['xp_reward', claim.xpAwarded],
      ['gold_reward', claim.goldAwarded],
      ['renown_reward', claim.renownAwarded],
    ] as const) {
      if (amount <= 0) continue;
      const duplicate = batchEvents.find(event => !consumed.has(event.id)
        && event.effectType === kind && event.amount === amount
        && event.source?.kind === 'player' && event.source.id === characterId
        && event.target?.kind === 'creature' && event.target.id === claim.creatureId);
      if (duplicate) {
        consumed.add(duplicate.id);
        creatureName ??= duplicate.target?.name;
      }
    }
    const name = creatureName ?? 'The creature';
    const salvage = batchEvents.find(event => !consumed.has(event.id)
      && event.effectType === 'salvage_reward' && (event.amount ?? 0) > 0
      && event.source?.kind === 'player' && event.source.id === characterId
      && event.target?.kind === 'creature' && event.target.id === claim.creatureId);
    if (salvage) consumed.add(salvage.id);
    const rewards = [
      claim.xpAwarded > 0 ? `${claim.xpAwarded} XP` : null,
      claim.goldAwarded > 0 ? `${claim.goldAwarded} gold` : null,
      salvage ? `${salvage.amount} salvage` : null,
      claim.renownAwarded > 0 ? `${claim.renownAwarded} renown` : null,
    ].filter((value): value is string => value !== null);
    const outcome = claim.isKiller ? `You killed ${name}` : `${name} died`;
    const message = rewards.length === 0 ? `${outcome}.`
      : claim.isKiller ? `${outcome} and gained ${joinRewardParts(rewards)}.`
        : `${outcome}, you gain ${joinRewardParts(rewards)}.`;
    return {
      v: 1,
      id: claim.lineId ?? `combat2-reward:${claim.id}`,
      ts: Date.parse(claim.createdAt),
      type: 'reward',
      message,
      source: { kind: 'world' },
      target: { kind: 'creature', id: claim.creatureId, name },
      effectType: 'combat_reward',
      severity: 'notable',
    };
  });
  return [...batchEvents.filter(event => !consumed.has(event.id)), ...claimEvents];
}

export function buildCombat2Presentation(delivery: Combat2DeliverySessionState, classKey?: string): Combat2PresentationModel {
  const sync = delivery.snapshot;
  if (!sync) throw new Combat2PresentationError('combat2_sync has no authoritative snapshot');
  const encounter = record(sync.encounter);
  const character = record(sync.character);
  if (!encounter || !character || !Array.isArray(sync.creatures) || !Array.isArray(sync.effects)
      || !Array.isArray(sync.rewardClaims)) throw new Combat2PresentationError('combat2_sync snapshot is malformed');
  const allies = Array.isArray(sync.allies) ? sync.allies : [];

  const encounterId = stringField(encounter, 'id');
  const encounterTick = integerField(encounter, 'tick');
  const characterId = stringField(character, 'id');
  const fighter = record(sync.fighter);
  const ownFighterId = fighter ? stringField(fighter, 'id') : null;
  const fighterPresent = fighter?.present === true;
  const rawExitState = fighter?.exitState;
  if (rawExitState !== null && rawExitState !== undefined && rawExitState !== 'pending' && rawExitState !== 'exited' && rawExitState !== 'dead') {
    throw new Combat2PresentationError('combat2_sync exitState is invalid');
  }
  const ordered = [...delivery.batches].sort((a, b) => a.tick - b.tick);
  if (ordered.length > 0 && ordered[0].tick !== (delivery.historyStartTick ?? 0) + 1) {
    throw new Combat2PresentationError('combat2_sync presentation begins after a tick gap');
  }
  for (let index = 1; index < ordered.length; index += 1) {
    if (ordered[index].tick !== ordered[index - 1].tick + 1) {
      throw new Combat2PresentationError('combat2_sync batches are not contiguous');
    }
  }
  if (ordered.length > 0 && ordered.at(-1)!.tick !== delivery.lastAppliedTick) {
    throw new Combat2PresentationError('combat2_sync presentation cursor does not match batches');
  }

  const telegraphs: Combat2PresentationTelegraph[] = [];
  const telegraphsByCreatureLife: Record<string, Combat2PresentationTelegraph> = {};
  const creatures = sync.creatures.map((value) => {
    const row = record(value);
    if (!row || typeof row.isAlive !== 'boolean') throw new Combat2PresentationError('combat2_sync creature is malformed');
    const pending = row.pendingAction === null ? null : record(row.pendingAction);
    if (row.pendingAction !== null && !pending) throw new Combat2PresentationError('combat2_sync pending action is malformed');
    const nodeCreatureId = stringField(row, 'id');
    const creatureId = stringField(row, 'creatureId');
    const spawnSeq = integerField(row, 'spawnSeq');
    const creatureName = stringField(row, 'name');
    const tankFighterId = optionalString(row, 'tankFighterId');
    if (typeof row.engaged !== 'boolean') throw new Combat2PresentationError('combat2_sync engaged is invalid');
    const targetMode = pending ? stringField(pending, 'targetMode') : null;
    if (targetMode !== null && !['current_tank_at_resolution', 'all_present_at_resolution', 'tank_plus_others'].includes(targetMode)) {
      throw new Combat2PresentationError('combat2_sync targetMode is invalid');
    }
    const pendingAction: Combat2PresentationPendingAction | null = pending ? {
      abilityKey: stringField(pending, 'abilityKey'),
      abilityLabel: optionalString(pending, 'abilityLabel'),
      startedAtTick: integerField(pending, 'startedAtTick'),
      resolveAtTick: integerField(pending, 'resolveAtTick'),
      targetMode: targetMode as Combat2PresentationPendingAction['targetMode'],
      targetFighterId: optionalString(pending, 'targetFighterId'),
      targetCharacterId: optionalString(pending, 'targetCharacterId'),
      targetEntrySeq: pending.targetEntrySeq == null ? null : integerField(pending, 'targetEntrySeq'),
    } : null;
    if (pendingAction && pendingAction.resolveAtTick < pendingAction.startedAtTick) {
      throw new Combat2PresentationError('combat2_sync pending action tick boundary is invalid');
    }
    const targetsCurrentCharacter = false;
    if (row.isAlive && pendingAction) {
      const telegraph: Combat2PresentationTelegraph = {
        ...pendingAction,
        id: JSON.stringify([
          encounterId, nodeCreatureId, creatureId, spawnSeq, pendingAction.abilityKey,
          pendingAction.startedAtTick, pendingAction.resolveAtTick, pendingAction.targetMode,
        ]),
        encounterId, nodeCreatureId, creatureId, spawnSeq, creatureName,
        targetIsCurrentCharacter: targetsCurrentCharacter,
      };
      telegraphs.push(telegraph);
      telegraphsByCreatureLife[combat2CreatureLifeKey(creatureId, spawnSeq)] = telegraph;
    }
    return {
      id: nodeCreatureId,
      creatureId,
      spawnSeq,
      name: creatureName,
      hp: numberField(row, 'hp'),
      maxHp: numberField(row, 'maxHp'),
      isAlive: row.isAlive,
      engaged: row.engaged,
      tankFighterId,
      isCurrentCharacterTank: row.isAlive && tankFighterId !== null && tankFighterId === ownFighterId,
      pendingAction,
    };
  });

  const effectGroups = parseEffects(sync.effects, characterId);
  const rewardClaims = parseRewardClaims(sync.rewardClaims, encounterId, characterId);
  const autoRow = sync.autoattack == null ? null : record(sync.autoattack);
  if (sync.autoattack != null && (!autoRow || typeof autoRow.active !== 'boolean')) {
    throw new Combat2PresentationError('combat2_sync autoattack state is malformed');
  }
  const autoattack = autoRow ? { targetCreatureId: stringField(autoRow, 'targetCreatureId'),
    nodeCreatureId: stringField(autoRow, 'nodeCreatureId'), spawnSeq: integerField(autoRow, 'spawnSeq'), active: autoRow.active as boolean } : null;
  if (autoattack && !creatures.some(c => c.id === autoattack.nodeCreatureId
      && c.creatureId === autoattack.targetCreatureId && c.spawnSeq === autoattack.spawnSeq)) {
    throw new Combat2PresentationError('combat2_sync autoattack target is outside the current creature life');
  }
  // Reward claims remain in the authoritative snapshot after their round. Only
  // claims from rounds delivered during this mounted visit belong in its log.
  const firstDeliveredAt = ordered.length > 0 ? Date.parse(ordered[0].createdAt) : null;
  const visitRewardClaims = firstDeliveredAt === null ? []
    : rewardClaims.filter(claim => Date.parse(claim.createdAt) >= firstDeliveredAt);
  return {
    encounterId,
    encounterTick,
    stateVersion: integerField(encounter, 'stateVersion'),
    encounterStatus: stringField(encounter, 'status'),
    fighterPresent,
    fighterExitState: (rawExitState ?? null) as Combat2PresentationModel['fighterExitState'],
    autoattack,
    character: {
      id: characterId,
      level: integerField(character, 'level'), xp: integerField(character, 'xp'), gold: integerField(character, 'gold'),
      hp: numberField(character, 'hp'), maxHp: numberField(character, 'maxHp'),
      cp: numberField(character, 'cp'), maxCp: numberField(character, 'maxCp'),
      mp: numberField(character, 'mp'), maxMp: numberField(character, 'maxMp'),
    },
    allies: allies.map((value, index) => {
      const ally = record(value);
      if (!ally) throw new Combat2PresentationError(`combat2_sync allies[${index}] is invalid`);
      return { characterId: stringField(ally, 'characterId'), fighterId: stringField(ally, 'fighterId'),
        entrySeq: integerField(ally, 'entrySeq'), name: stringField(ally, 'name'), hp: numberField(ally, 'hp'),
        maxHp: numberField(ally, 'maxHp'), cp: numberField(ally, 'cp'), maxCp: numberField(ally, 'maxCp'),
        mp: numberField(ally, 'mp'), maxMp: numberField(ally, 'maxMp'), present: ally.present === true };
    }),
    creatures,
    ...effectGroups,
    telegraphs,
    telegraphsByCreatureLife,
    rewardClaims,
    events: presentCombatRewards(presentEvents(ordered, characterId, classKey), visitRewardClaims, characterId, creatures),
    lastAppliedTick: delivery.lastAppliedTick,
  };
}

/** ENG-RT-001 step 2: format a browser-predicted round exactly like a delivered batch. */
export function presentPredictedRound(
  tick: number, events: Combat2TickBatch['events'], characterId: string, classKey?: string,
): GameLogEvent[] {
  const batch = { id: `pred-${tick}`, tick, createdAt: new Date().toISOString(), events };
  const rewards: CombatRewardLineInput[] = [];
  events.forEach((event, index) => {
    if (event.kind !== 'creature_died' || event.actor?.type !== 'creature') return;
    const creatureId = event.actor.id;
    const ownEvents = events.filter(other => other.actor?.type === 'character' && other.actor.id === characterId
      && other.target?.type === 'creature' && other.target.id === creatureId);
    const isKiller = event.meta?.killedBy === characterId;
    if (!isKiller && !ownEvents.some(other => ['xp_reward', 'gold_reward', 'renown_reward'].includes(other.kind))) return;
    const amount = (kind: string) => ownEvents.find(other => other.kind === kind
      && typeof other.amount === 'number' && other.amount > 0)?.amount ?? 0;
    const seq = typeof event.seq === 'number' ? event.seq : index;
    rewards.push({
      id: `${batch.id}:${seq}`, lineId: `${batch.id}:${seq}`,
      creatureId, creatureName: event.actor.name,
      xpAwarded: amount('xp_reward'), goldAwarded: amount('gold_reward'), renownAwarded: amount('renown_reward'),
      isKiller, createdAt: batch.createdAt,
    });
  });
  return presentCombatRewards(presentEvents([batch], characterId, classKey), rewards, characterId);
}
