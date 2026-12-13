export const FAMILIARITY_RANKS = ['Unknown', 'Recognized', 'Familiar', 'Experienced', 'Expert', 'Mastered'] as const;
export type FamiliarityRank = typeof FAMILIARITY_RANKS[number];

export interface FamiliarityConfig {
  speciesThresholds: readonly number[];
  familyThresholds: readonly number[];
  breadthSpecies: readonly number[];
  breadthSpeciesRank: readonly number[];
}

export const FAMILIARITY_DEFAULT_CONFIG: FamiliarityConfig = {
  speciesThresholds: [10, 40, 120, 300, 600],
  familyThresholds: [10, 40, 120, 300, 600],
  breadthSpecies: [1, 2, 3, 4, 5],
  breadthSpeciesRank: [1, 1, 2, 3, 4],
};

export function familiarityRank(experience: number, thresholds: readonly number[]): number {
  let rank = 0;
  thresholds.forEach((threshold, index) => { if (experience >= threshold) rank = index + 1; });
  return rank;
}

export function familyFamiliarityRank(input: {
  experience: number;
  authoredSpeciesCount: number;
  /** Global Species ranks, limited to Species with a victory in this Family. */
  encounteredSpeciesRanks: readonly number[];
  config: FamiliarityConfig;
}): number {
  const { experience, authoredSpeciesCount, encounteredSpeciesRanks, config } = input;
  for (let rank = 5; rank >= 1; rank -= 1) {
    if (experience < config.familyThresholds[rank - 1]) continue;
    const requiredSpecies = Math.min(config.breadthSpecies[rank - 1], authoredSpeciesCount);
    const requiredRank = config.breadthSpeciesRank[rank - 1];
    const supporting = encounteredSpeciesRanks.filter(speciesRank => speciesRank >= requiredRank).length;
    if (supporting >= requiredSpecies) return rank;
  }
  return 0;
}

export function nextFamiliarityThreshold(experience: number, thresholds: readonly number[]): number | null {
  return thresholds.find(threshold => threshold > experience) ?? null;
}

export function familiarityRankLabel(rank: number): FamiliarityRank {
  return FAMILIARITY_RANKS[Math.max(0, Math.min(5, Math.trunc(rank)))];
}
