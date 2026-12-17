import { describe, it, expect } from 'vitest';
import { compatibleSpecies, taxonomyIsCompatible, taxonomyAfterFamilyChange } from '../creature-taxonomy';
import map from '../creature-taxonomy.json';

const families = ['beast', 'bird', 'undead'].map(key => ({ id: key, key, display_name: key }));
const species = ['wolf', 'hound', 'owl'].map(key => ({ id: key, key, display_name: key }));
describe('approved Family/Species compatibility', () => {
  it('offers only bird species for Bird', () => {
    expect(compatibleSpecies('bird', families, species).map(s => s.id)).toEqual(['owl']);
    expect(taxonomyIsCompatible('bird', 'wolf', families, species)).toBe(false);
  });
  it('clears incompatible species when changing Family', () => {
    expect(taxonomyAfterFamilyChange('bird', 'wolf', families, species)).toEqual({ family_id: 'bird', species_id: null });
  });
  it('preserves the same Hound identity across Beast and Undead', () => {
    expect(taxonomyAfterFamilyChange('undead', 'hound', families, species).species_id).toBe('hound');
    expect(taxonomyIsCompatible('beast', 'hound', families, species)).toBe(true);
  });
  it('allows Unclassified independently and rejects unknown known-family combinations', () => {
    expect(taxonomyIsCompatible('bird', null, families, species)).toBe(true);
    expect(taxonomyIsCompatible(null, 'wolf', families, species)).toBe(true);
    expect(taxonomyIsCompatible('missing', 'wolf', families, species)).toBe(false);
  });
  it('retains all approved identities and only the intended Hound overlap', () => {
    const all = Object.values(map).flat();
    expect(Object.keys(map)).toHaveLength(15);
    expect(all).toHaveLength(83);
    expect(new Set(all).size).toBe(82);
    expect(all.filter(s => s === 'hound')).toHaveLength(2);
  });
});