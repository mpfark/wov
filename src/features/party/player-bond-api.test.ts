import { describe, expect, it } from 'vitest';
import { createPlayerBondApi, decodePlayerBondState } from './player-bond-api';

const PARTNER = '00000000-0000-4000-8000-000000000042';
const valid = {
  kind: 'player_bond_state', characterId: '00000000-0000-4000-8000-000000000001', auraLevel: 5,
  auraProviderCharacterIds: [PARTNER, '00000000-0000-4000-8000-000000000043'], auraProviderNames: ['Bryn', 'Ciri'],
  bonds: [{ bondKey: 'a:b', partnerCharacterId: PARTNER, partnerName: 'Bryn', level: 5, progress: 300, eligible: true }],
};

describe('Player Bond presentation contract', () => {
  it('accepts an owner-scoped party aura and personal Bond list', () => {
    expect(decodePlayerBondState(valid)).toEqual({ auraLevel: 5, auraProviderCharacterIds: valid.auraProviderCharacterIds, auraProviderNames: valid.auraProviderNames, bonds: [valid.bonds[0]] });
  });
  it('accepts a new character with no Bonds and no active aura', () => {
    expect(decodePlayerBondState({ ...valid, auraLevel: 0, auraProviderCharacterIds: [], auraProviderNames: [], bonds: [] })).toEqual({ auraLevel: 0, auraProviderCharacterIds: [], auraProviderNames: [], bonds: [] });
  });
  it.each([-1, 11, 1.5, '5'])('rejects invalid aura level %s', auraLevel => {
    expect(decodePlayerBondState({ ...valid, auraLevel })).toBeNull();
  });
  it('rejects negative or non-finite progress and duplicate pair keys', () => {
    expect(decodePlayerBondState({ ...valid, bonds: [{ ...valid.bonds[0], progress: -1 }] })).toBeNull();
    expect(decodePlayerBondState({ ...valid, bonds: [{ ...valid.bonds[0], progress: null }] })).toBeNull();
    expect(decodePlayerBondState({ ...valid, bonds: [valid.bonds[0], valid.bonds[0]] })).toBeNull();
  });
  it('maps transport failures and malformed payloads without inventing an aura', async () => {
    const failed = await createPlayerBondApi(async () => ({ data: null, error: { message: 'missing' } })).state('character');
    expect(failed.value).toBeUndefined();
    const malformed = await createPlayerBondApi(async () => ({ data: { kind: 'other' }, error: null })).state('character');
    expect(malformed.value).toBeUndefined();
  });
});
