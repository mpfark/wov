import { describe, expect, it } from 'vitest';
import { FAMILIARITY_DEFAULT_CONFIG, familiarityRank, familyFamiliarityRank } from './familiarity';

const config = FAMILIARITY_DEFAULT_CONFIG;

describe('Creature Familiarity ranks', () => {
  it.each([
    [0, 0], [9, 0], [10, 1], [39, 1], [40, 2], [119, 2], [120, 3], [299, 3], [300, 4], [599, 4], [600, 5], [900, 5],
  ])('maps %i XP to rank %i', (experience, expected) => {
    expect(familiarityRank(experience, config.speciesThresholds)).toBe(expected);
  });

  it('requires a second recognized Species for Family Familiar when the Family has several Species', () => {
    expect(familyFamiliarityRank({ experience: 40, authoredSpeciesCount: 20, encounteredSpeciesRanks: [2], config })).toBe(1);
    expect(familyFamiliarityRank({ experience: 40, authoredSpeciesCount: 20, encounteredSpeciesRanks: [2, 1], config })).toBe(2);
  });

  it('adapts breadth to a one-Species Family', () => {
    expect(familyFamiliarityRank({ experience: 40, authoredSpeciesCount: 1, encounteredSpeciesRanks: [2], config })).toBe(2);
    expect(familyFamiliarityRank({ experience: 600, authoredSpeciesCount: 1, encounteredSpeciesRanks: [4], config })).toBe(5);
  });

  it('keeps accumulated XP while higher-rank breadth is incomplete', () => {
    expect(familyFamiliarityRank({ experience: 600, authoredSpeciesCount: 20, encounteredSpeciesRanks: [5, 4, 4], config })).toBe(3);
  });
});
