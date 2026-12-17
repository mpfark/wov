import { supabase } from '@/integrations/supabase/client';

export interface PlayerBondSummary {
  bondKey: string;
  partnerCharacterId: string;
  partnerName: string;
  level: number;
  progress: number;
  eligible: boolean;
}

export interface PlayerBondState {
  auraLevel: number;
  auraProviderCharacterIds: string[];
  auraProviderNames: string[];
  bonds: PlayerBondSummary[];
}

export type PlayerBondApiResult = { value?: PlayerBondState; error?: string };
type Rpc = (name: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message?: string } | null }>;
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function decodePlayerBondState(value: unknown): PlayerBondState | null {
  if (!object(value) || value.kind !== 'player_bond_state' || !Array.isArray(value.bonds)) return null;
  if (!Number.isInteger(value.auraLevel) || (value.auraLevel as number) < 0 || (value.auraLevel as number) > 10) return null;
  if (!Array.isArray(value.auraProviderCharacterIds) || !Array.isArray(value.auraProviderNames)) return null;
  if (value.auraProviderCharacterIds.length !== value.auraProviderNames.length) return null;
  if (!value.auraProviderCharacterIds.every(id => typeof id === 'string' && UUID.test(id))) return null;
  if (!value.auraProviderNames.every(name => typeof name === 'string' && name.length > 0)) return null;
  if (value.auraLevel === 0 ? value.auraProviderNames.length !== 0 : value.auraProviderNames.length !== 2) return null;
  const bonds: PlayerBondSummary[] = [];
  const keys = new Set<string>();
  for (const raw of value.bonds) {
    if (!object(raw) || typeof raw.bondKey !== 'string' || typeof raw.partnerName !== 'string' || typeof raw.eligible !== 'boolean') return null;
    if (!UUID.test(String(raw.partnerCharacterId)) || !Number.isInteger(raw.level) || (raw.level as number) < 0 || (raw.level as number) > 10) return null;
    if (!Number.isFinite(raw.progress) || (raw.progress as number) < 0 || keys.has(raw.bondKey)) return null;
    keys.add(raw.bondKey);
    bonds.push({ bondKey: raw.bondKey, partnerCharacterId: String(raw.partnerCharacterId), partnerName: raw.partnerName, level: raw.level as number, progress: raw.progress as number, eligible: raw.eligible });
  }
  return { auraLevel: value.auraLevel as number, auraProviderCharacterIds: value.auraProviderCharacterIds as string[], auraProviderNames: value.auraProviderNames as string[], bonds };
}

export function createPlayerBondApi(rpc: Rpc = (name, args) => supabase.rpc(name as never, args as never)) {
  return {
    async state(characterId: string): Promise<PlayerBondApiResult> {
      try {
        const { data, error } = await rpc('player_bond_state', { _character: characterId });
        if (error) return { error: 'Player Bonds are not available.' };
        const value = decodePlayerBondState(data);
        return value ? { value } : { error: 'Player Bond state was malformed.' };
      } catch {
        return { error: 'Player Bonds are not available.' };
      }
    },
  };
}
