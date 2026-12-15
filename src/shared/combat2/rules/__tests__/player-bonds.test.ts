import { describe, expect, it } from 'vitest';
import {
  PLAYER_BOND_THRESHOLDS,
  calculatePlayerBondGain,
  describePlayerBondProgress,
  getPlayerBondAura,
  getPlayerBondChaMultiplier,
  getPlayerBondChallenge,
  getPlayerBondLevel,
  isPlayerBondAuraEligible,
  selectStrongestActivePlayerBond,
  type PlayerBondAuraCandidate,
} from '../player-bonds';

const thresholds = [10, 30, 70, 150, 300, 600, 1_200, 2_500, 5_000, 10_000] as const;
const increments = [10, 20, 40, 80, 150, 300, 600, 1_300, 2_500, 5_000] as const;

function candidate(overrides: Partial<PlayerBondAuraCandidate> = {}): PlayerBondAuraCandidate {
  return {
    bondKey: 'bond-a',
    level: 1,
    characterAId: 'character-a',
    characterBId: 'character-b',
    accountAId: 'account-a',
    accountBId: 'account-b',
    aOnline: true,
    bOnline: true,
    aAlive: true,
    bAlive: true,
    aPartyId: 'party-1',
    bPartyId: 'party-1',
    aNodeId: 'node-1',
    bNodeId: 'node-1',
    ...overrides,
  };
}

describe('Player Bond thresholds and exact progress', () => {
  it('uses the ten approved cumulative thresholds and increments', () => {
    expect([...PLAYER_BOND_THRESHOLDS]).toEqual([...thresholds]);
    expect(PLAYER_BOND_THRESHOLDS.map((threshold, index) => threshold - (index === 0 ? 0 : PLAYER_BOND_THRESHOLDS[index - 1])))
      .toEqual([...increments]);
    thresholds.forEach((threshold, index) => {
      expect(getPlayerBondLevel(threshold)).toBe(index + 1);
      expect(getPlayerBondLevel(threshold - 0.000001)).toBe(index);
      expect(getPlayerBondAura(index + 1)).toEqual({
        str: index + 1, dex: index + 1, con: index + 1,
        int: index + 1, wis: index + 1, cha: index + 1,
      });
    });
  });

  it('carries fractional progress instead of rounding each award', () => {
    const first = calculatePlayerBondGain({ levelA: 10, levelB: 10, creatureLevel: 10, baseChaA: 14, baseChaB: 20 });
    expect(first.points).toBeCloseTo(1.21875, 12);
    expect(getPlayerBondLevel(first.points * 8)).toBe(0);
    expect(getPlayerBondLevel(first.points * 9)).toBe(1);
    const progress = describePlayerBondProgress(first.points * 8);
    expect(progress.pointsRemaining).toBeCloseTo(10 - first.points * 8, 12);
    expect(progress.pointsIntoLevel).toBeCloseTo(first.points * 8, 12);
  });

  it('reports completed level 10 without another threshold', () => {
    expect(describePlayerBondProgress(10_000)).toMatchObject({
      level: 10,
      currentThreshold: 10_000,
      nextThreshold: null,
      pointsIntoLevel: 0,
      pointsRequired: null,
      pointsRemaining: null,
    });
  });

  it('matches the approved CHA-0 and CHA-14 victory examples', () => {
    const cha14 = getPlayerBondChaMultiplier(14, 30);
    thresholds.forEach((threshold, index) => {
      expect(Math.ceil(threshold / 1)).toBe([10, 30, 70, 150, 300, 600, 1_200, 2_500, 5_000, 10_000][index]);
      expect(Math.ceil(threshold / cha14)).toBe([9, 25, 58, 124, 247, 493, 985, 2_052, 4_103, 8_206][index]);
    });
  });
});

describe('Player Bond earning inputs', () => {
  it('uses the lower pair challenge and awards zero at the existing 10% XP floor', () => {
    expect(getPlayerBondChallenge(10, 10, 6)).toBe(0.4);
    expect(getPlayerBondChallenge(1, 20, 1)).toBe(0);
    expect(getPlayerBondChallenge(20, 20, 1)).toBe(0);
    expect(getPlayerBondChallenge(42, 20, 38)).toBeCloseTo(0.2, 12);
  });

  it('gives no extra multiplier for higher-level creatures or rarity', () => {
    expect(getPlayerBondChallenge(5, 5, 42)).toBe(1);
    expect(getPlayerBondChallenge(5, 5, 5)).toBe(1);
  });

  it('uses the lower permanent base CHA and approaches two without a hard cap', () => {
    expect(getPlayerBondChaMultiplier(100, 0)).toBe(1);
    expect(getPlayerBondChaMultiplier(100, 10)).toBeCloseTo(1.1666666666666667, 12);
    expect(getPlayerBondChaMultiplier(100, 100)).toBeCloseTo(1.6666666666666667, 12);
    expect(getPlayerBondChaMultiplier(1_000, 1_000)).toBeCloseTo(1.9523809523809523, 12);
  });

  it('multiplies challenge by CHA speed without changing the maximum level', () => {
    const gain = calculatePlayerBondGain({ levelA: 6, levelB: 6, creatureLevel: 2, baseChaA: 50, baseChaB: 14 });
    expect(gain.challenge).toBe(0.4);
    expect(gain.chaMultiplier).toBeCloseTo(1.21875, 12);
    expect(gain.points).toBeCloseTo(0.4875, 12);
    expect(getPlayerBondLevel(1_000_000)).toBe(10);
  });
});

describe('strongest-only party aura', () => {
  it.each([
    ['same account', { accountBId: 'account-a' }],
    ['first partner offline', { aOnline: false }],
    ['second partner offline', { bOnline: false }],
    ['first partner dead', { aAlive: false }],
    ['second partner dead', { bAlive: false }],
    ['different parties', { bPartyId: 'party-2' }],
    ['different nodes', { bNodeId: 'node-2' }],
    ['level zero', { level: 0 }],
  ])('rejects %s', (_label, overrides) => {
    expect(isPlayerBondAuraEligible(candidate(overrides), 'party-1', 'node-1')).toBe(false);
  });

  it('benefits the whole scoped party at the single strongest level without stacking', () => {
    const selected = selectStrongestActivePlayerBond([
      candidate({ bondKey: 'bond-low', level: 2 }),
      candidate({ bondKey: 'bond-high', level: 7, characterAId: 'character-z', characterBId: 'character-c' }),
      candidate({ bondKey: 'other-party', level: 10, aPartyId: 'party-2', bPartyId: 'party-2' }),
    ], 'party-1', 'node-1');
    expect(selected).toMatchObject({ bondKey: 'bond-high', level: 7 });
    expect(selected?.attributes).toEqual({ str: 7, dex: 7, con: 7, int: 7, wis: 7, cha: 7 });
    expect(selected?.providerCharacterIds).toEqual(['character-c', 'character-z']);
  });

  it('uses normalized character IDs as a stable tiebreaker with identical effects', () => {
    const selected = selectStrongestActivePlayerBond([
      candidate({ bondKey: 'bond-z', level: 4, characterAId: 'character-z', characterBId: 'character-y' }),
      candidate({ bondKey: 'bond-a', level: 4, characterAId: 'character-b', characterBId: 'character-a' }),
    ], 'party-1', 'node-1');
    expect(selected?.bondKey).toBe('bond-a');
    expect(selected?.level).toBe(4);
  });

  it('returns no aura when any required condition is absent', () => {
    expect(selectStrongestActivePlayerBond([candidate({ bOnline: false })], 'party-1', 'node-1')).toBeNull();
  });
});
