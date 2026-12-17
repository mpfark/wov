import type { ClassAttributeValues } from './classes.ts';
import { getXpPenalty } from './xp.ts';

/** Approved cumulative thresholds; progress is never reset between levels. */
export const PLAYER_BOND_THRESHOLDS = [10, 30, 70, 150, 300, 600, 1_200, 2_500, 5_000, 10_000] as const;
export const PLAYER_BOND_MAX_LEVEL = PLAYER_BOND_THRESHOLDS.length;

function requireFiniteNonnegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${label} must be finite and nonnegative`);
}

function requireLevel(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) throw new RangeError(`${label} must be a positive integer`);
}

export function getPlayerBondLevel(progress: number): number {
  requireFiniteNonnegative(progress, 'Bond progress');
  let level = 0;
  for (const threshold of PLAYER_BOND_THRESHOLDS) {
    if (progress < threshold) break;
    level += 1;
  }
  return level;
}

export interface PlayerBondProgress {
  level: number;
  total: number;
  currentThreshold: number;
  nextThreshold: number | null;
  pointsIntoLevel: number;
  pointsRequired: number | null;
  pointsRemaining: number | null;
}

export function describePlayerBondProgress(progress: number): PlayerBondProgress {
  requireFiniteNonnegative(progress, 'Bond progress');
  const level = getPlayerBondLevel(progress);
  const currentThreshold = level === 0 ? 0 : PLAYER_BOND_THRESHOLDS[level - 1];
  const nextThreshold = level === PLAYER_BOND_MAX_LEVEL ? null : PLAYER_BOND_THRESHOLDS[level];
  return {
    level,
    total: progress,
    currentThreshold,
    nextThreshold,
    pointsIntoLevel: progress - currentThreshold,
    pointsRequired: nextThreshold === null ? null : nextThreshold - currentThreshold,
    pointsRemaining: nextThreshold === null ? null : nextThreshold - progress,
  };
}

/** Lower of the pair's existing XP multipliers; the 10% floor earns no Bond progress. */
export function getPlayerBondChallenge(levelA: number, levelB: number, creatureLevel: number): number {
  requireLevel(levelA, 'First character level');
  requireLevel(levelB, 'Second character level');
  requireLevel(creatureLevel, 'Creature level');
  const challenge = Math.min(getXpPenalty(levelA, creatureLevel), getXpPenalty(levelB, creatureLevel));
  return challenge <= 0.10 ? 0 : challenge;
}

/** Permanent base CHA only: equipment and all temporary aura attributes are excluded by contract. */
export function getPlayerBondChaMultiplier(baseChaA: number, baseChaB: number): number {
  requireFiniteNonnegative(baseChaA, 'First base CHA');
  requireFiniteNonnegative(baseChaB, 'Second base CHA');
  const lowerCha = Math.min(baseChaA, baseChaB);
  return 1 + lowerCha / (lowerCha + 50);
}

export interface PlayerBondGainInput {
  levelA: number;
  levelB: number;
  creatureLevel: number;
  baseChaA: number;
  baseChaB: number;
}

export interface PlayerBondGain {
  challenge: number;
  chaMultiplier: number;
  points: number;
}

export function calculatePlayerBondGain(input: PlayerBondGainInput): PlayerBondGain {
  const challenge = getPlayerBondChallenge(input.levelA, input.levelB, input.creatureLevel);
  const chaMultiplier = getPlayerBondChaMultiplier(input.baseChaA, input.baseChaB);
  return { challenge, chaMultiplier, points: challenge * chaMultiplier };
}

/** Level N is the total +N bonus, not a new increment stacked on earlier levels. */
export function getPlayerBondAura(level: number): ClassAttributeValues {
  if (!Number.isInteger(level) || level < 0 || level > PLAYER_BOND_MAX_LEVEL) {
    throw new RangeError(`Bond level must be an integer from 0 through ${PLAYER_BOND_MAX_LEVEL}`);
  }
  return { str: level, dex: level, con: level, int: level, wis: level, cha: level };
}

export interface PlayerBondAuraCandidate {
  bondKey: string;
  level: number;
  characterAId: string;
  characterBId: string;
  /** Server-derived ownership result; raw account IDs never enter participant snapshots. */
  differentAccounts: boolean;
  aOnline: boolean;
  bOnline: boolean;
  aAlive: boolean;
  bAlive: boolean;
  aPartyId: string | null;
  bPartyId: string | null;
  aNodeId: string | null;
  bNodeId: string | null;
}

export interface ActivePlayerBondAura {
  bondKey: string;
  level: number;
  providerCharacterIds: readonly [string, string];
  attributes: ClassAttributeValues;
}

export function isPlayerBondAuraEligible(
  candidate: PlayerBondAuraCandidate,
  partyId: string,
  nodeId: string,
): boolean {
  return candidate.level > 0
    && candidate.level <= PLAYER_BOND_MAX_LEVEL
    && candidate.differentAccounts
    && candidate.aOnline && candidate.bOnline
    && candidate.aAlive && candidate.bAlive
    && candidate.aPartyId === partyId && candidate.bPartyId === partyId
    && candidate.aNodeId === nodeId && candidate.bNodeId === nodeId;
}

/** Select one provider for one party on one node. Equal auras never stack. */
export function selectStrongestActivePlayerBond(
  candidates: readonly PlayerBondAuraCandidate[],
  partyId: string,
  nodeId: string,
): ActivePlayerBondAura | null {
  const eligible = candidates.filter(candidate => isPlayerBondAuraEligible(candidate, partyId, nodeId));
  if (eligible.length === 0) return null;
  eligible.sort((left, right) => {
    if (left.level !== right.level) return right.level - left.level;
    const leftPair = [left.characterAId, left.characterBId].sort().join(':');
    const rightPair = [right.characterAId, right.characterBId].sort().join(':');
    return leftPair.localeCompare(rightPair) || left.bondKey.localeCompare(right.bondKey);
  });
  const selected = eligible[0];
  const providerCharacterIds = [selected.characterAId, selected.characterBId].sort() as [string, string];
  return {
    bondKey: selected.bondKey,
    level: selected.level,
    providerCharacterIds,
    attributes: getPlayerBondAura(selected.level),
  };
}
