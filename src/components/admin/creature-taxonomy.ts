import compatibility from './creature-taxonomy.json';

export interface TaxonomyOption { id: string; key: string; display_name: string }

export function compatibleSpecies<T extends TaxonomyOption>(familyId: string | null, families: TaxonomyOption[], species: T[]): T[] {
  // Unclassified Family remains supported independently of known Species.
  if (!familyId) return species;
  const key = families.find(f => f.id === familyId)?.key;
  const allowed = (compatibility as Record<string, string[]>)[key ?? ''] ?? [];
  return species.filter(s => allowed.includes(s.key));
}

export function taxonomyIsCompatible(familyId: string | null, speciesId: string | null, families: TaxonomyOption[], species: TaxonomyOption[]): boolean {
  return !speciesId || compatibleSpecies(familyId, families, species).some(s => s.id === speciesId);
}

export function taxonomyAfterFamilyChange(familyId: string | null, speciesId: string | null, families: TaxonomyOption[], species: TaxonomyOption[]) {
  return { family_id: familyId, species_id: taxonomyIsCompatible(familyId, speciesId, families, species) ? speciesId : null };
}