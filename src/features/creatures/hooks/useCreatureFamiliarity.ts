import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { FAMILIARITY_DEFAULT_CONFIG, type FamiliarityConfig } from '../familiarity';

export type SpeciesFamiliarity = Database['public']['Tables']['character_species_familiarity']['Row'];
export type FamilyFamiliarity = Database['public']['Tables']['character_family_familiarity']['Row'];
export type FamilySpeciesEvidence = Database['public']['Tables']['character_family_species']['Row'];

export interface FamiliarityCreature {
  id: string;
  name: string;
  description: string;
  level: number;
  rarity: string;
  ac: number;
  is_aggressive: boolean;
  is_humanoid: boolean;
  stats: Record<string, number>;
  boss_cast: Record<string, unknown> | null;
  family_id: string | null;
  species_id: string | null;
  variant: string | null;
}

interface CatalogEntry { id: string; display_name: string }

const CREATURE_COLUMNS = 'id,name,description,level,rarity,ac,is_aggressive,is_humanoid,stats,boss_cast,family_id,species_id,variant';

export function useCreatureFamiliarity(characterId: string, enabled: boolean) {
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<FamiliarityConfig>(FAMILIARITY_DEFAULT_CONFIG);
  const [speciesProgress, setSpeciesProgress] = useState<SpeciesFamiliarity[]>([]);
  const [familyProgress, setFamilyProgress] = useState<FamilyFamiliarity[]>([]);
  const [familySpecies, setFamilySpecies] = useState<FamilySpeciesEvidence[]>([]);
  const [speciesCatalog, setSpeciesCatalog] = useState<CatalogEntry[]>([]);
  const [familyCatalog, setFamilyCatalog] = useState<CatalogEntry[]>([]);
  const [authoredSpeciesCounts, setAuthoredSpeciesCounts] = useState<Record<string, number>>({});
  const [creatures, setCreatures] = useState<Record<string, FamiliarityCreature>>({});
  const requestRef = useRef(0);
  const previousCharacterRef = useRef(characterId);
  const creatureCache = useRef(new Map<string, FamiliarityCreature>());

  useEffect(() => {
    if (!enabled) return;
    if (previousCharacterRef.current !== characterId) {
      previousCharacterRef.current = characterId;
      setSpeciesProgress([]);
      setFamilyProgress([]);
      setFamilySpecies([]);
      setError(null);
    }
    const request = ++requestRef.current;
    setLoading(true);
    setError(null);
    void (async () => {
      const [configResult, speciesResult, familyResult, evidenceResult, speciesCatalogResult, familyCatalogResult, taxonomyResult] = await Promise.all([
        supabase.from('creature_familiarity_config').select('*').eq('key', 'default').single(),
        supabase.from('character_species_familiarity').select('*').eq('character_id', characterId).order('last_at', { ascending: false }),
        supabase.from('character_family_familiarity').select('*').eq('character_id', characterId).order('last_at', { ascending: false }),
        supabase.from('character_family_species').select('*').eq('character_id', characterId),
        supabase.from('creature_species').select('id,display_name').order('display_name'),
        supabase.from('creature_families').select('id,display_name').order('display_name'),
        supabase.from('creatures').select('family_id,species_id').not('family_id', 'is', null).not('species_id', 'is', null),
      ]);
      if (request !== requestRef.current) return;
      const results = [configResult, speciesResult, familyResult, evidenceResult, speciesCatalogResult, familyCatalogResult, taxonomyResult];
      if (results.some(result => result.error)) {
        setError('Your Bestiary could not be loaded. Try again.');
        setLoading(false);
        return;
      }
      const row = configResult.data;
      setConfig(row ? {
        speciesThresholds: row.species_thresholds,
        familyThresholds: row.family_thresholds,
        breadthSpecies: row.breadth_species,
        breadthSpeciesRank: row.breadth_species_rank,
      } : FAMILIARITY_DEFAULT_CONFIG);
      setSpeciesProgress(speciesResult.data ?? []);
      setFamilyProgress(familyResult.data ?? []);
      setFamilySpecies(evidenceResult.data ?? []);
      setSpeciesCatalog(speciesCatalogResult.data ?? []);
      setFamilyCatalog(familyCatalogResult.data ?? []);
      const counts: Record<string, Set<string>> = {};
      for (const creature of taxonomyResult.data ?? []) {
        if (!creature.family_id || !creature.species_id) continue;
        (counts[creature.family_id] ??= new Set()).add(creature.species_id);
      }
      setAuthoredSpeciesCounts(Object.fromEntries(Object.entries(counts).map(([id, values]) => [id, values.size])));
      setLoading(false);
    })().catch(() => {
      if (request !== requestRef.current) return;
      setError('Your Bestiary could not be loaded. Try again.');
      setLoading(false);
    });
    return () => { requestRef.current += 1; };
  }, [characterId, enabled, version]);

  const loadCreature = useCallback(async (creatureId: string): Promise<FamiliarityCreature> => {
    const cached = creatureCache.current.get(creatureId);
    if (cached) return cached;
    const { data, error: loadError } = await supabase.from('creatures').select(CREATURE_COLUMNS).eq('id', creatureId).single();
    if (loadError || !data) throw new Error('Creature details are unavailable');
    const creature = data as unknown as FamiliarityCreature;
    creatureCache.current.set(creatureId, creature);
    setCreatures(previous => ({ ...previous, [creatureId]: creature }));
    return creature;
  }, []);

  const refresh = useCallback(() => setVersion(value => value + 1), []);
  return {
    loading, error, config, speciesProgress, familyProgress, familySpecies,
    speciesCatalog, familyCatalog, authoredSpeciesCounts, creatures, loadCreature, refresh,
  };
}
