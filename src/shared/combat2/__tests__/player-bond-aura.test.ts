import { afterEach, describe, expect, it, vi } from 'vitest';
import inventory from '@/shared/combat/inventory/active-abilities.json';
import { TickRandom } from '../rng';
import { applyTick } from '../engine';
import { decodeSnapshot } from '../decode';
import { applyPlayerBondAuraToFighter } from '../effective-attributes';
import { buildAbilityCatalog, type AuthoredAbilityInventory } from '../catalog';
import { resolveNodeTick } from '../resolver';
import type { NodeSnapshot, SnapshotCreature, SnapshotFighter, SnapshotPlayerBond } from '../types';
import { CLAIM } from './roundtrip-contract.test';

const { specs } = buildAbilityCatalog(
  (inventory as AuthoredAbilityInventory).abilities,
  (inventory as AuthoredAbilityInventory).statuses,
);
const NOW = '2026-01-01T00:00:00.000Z';
const PARTY = 'party-1';
const NODE = 'node-1';

function fighter(characterId: string, overrides: Partial<SnapshotFighter> = {}): SnapshotFighter {
  return {
    id: `f-${characterId}`, character_id: characterId, entry_seq: characterId === 'provider' ? 2 : 1,
    present: true, party_id_at_entry: PARTY, party_id: PARTY, name: characterId,
    class: 'warrior', race: 'human', level: 10,
    hp: 100, max_hp: 100, cp: 50, max_cp: 50, mp: 50, max_mp: 50, ac: 18,
    str: 14, dex: 12, con: 12, int: 10, wis: 10, cha: 10, equipment: [], ...overrides,
  };
}

function creature(id: string): SnapshotCreature {
  return {
    id, creature_id: `definition-${id}`, spawn_seq: 1, hp: 10_000, is_alive: true, engaged: true,
    pending_action: null, tank_fighter_id: null, name: id, level: 10, max_hp: 10_000, ac: 0,
    stats: { str: 0 }, rarity: 'common', is_humanoid: false, is_aggressive: true,
    boss_crit_flavors: null, boss_death_cry: null,
    gold_enabled: false, gold_min: 0, gold_max: 0, gold_chance: 0,
    salvage_enabled: false, item_source: 'none', unique_item_id: null, unique_drop_chance: null,
    loot_mode: 'salvage_only', loot_table_id: null, drop_chance: null, loot_table: [],
  };
}

function bond(overrides: Partial<SnapshotPlayerBond> = {}): SnapshotPlayerBond {
  return {
    bond_key: 'provider:partner', level: 4, character_a_id: 'partner', character_b_id: 'provider',
    different_accounts: true, a_online: true, b_online: true, a_alive: true, b_alive: true,
    a_party_id: PARTY, b_party_id: PARTY, a_node_id: NODE, b_node_id: NODE, ...overrides,
  };
}

function snapshot(overrides: Partial<NodeSnapshot> = {}): NodeSnapshot {
  return {
    encounter: { id: 'encounter', node_id: NODE, tick: 10, candidate_tick: 11, state_version: 1, now: NOW, test_arena_id: null },
    creatures: [creature('first')],
    fighters: [fighter('provider'), fighter('recipient'), fighter('partner')],
    effects: [], intents: [], boss_abilities: [],
    tank_candidates: [
      { fighter_id: 'f-provider', character_id: 'provider', entry_seq: 2 },
      { fighter_id: 'f-recipient', character_id: 'recipient', entry_seq: 1 },
    ],
    participation: [], player_bonds: [bond()],
    reward_config: { xp_boost_multiplier: 1, drop_chance_regular: 0, drop_chance_rare: 0,
      drop_chance_boss: 0, equip_level_min_offset: -3, equip_level_max_offset: 0,
      common_pct: 80, uncommon_pct: 20, consumable_drop_chance: 0,
      consumable_level_min_offset: -5, consumable_level_max_offset: 0 },
    loot_items: [], loot_table_entries: [], ...overrides,
  };
}

afterEach(() => vi.restoreAllMocks());

describe('Player Bond effective attributes', () => {
  it('adds +N once to all attributes and derived maxima without filling current resources', () => {
    const base = fighter('recipient');
    const effective = applyPlayerBondAuraToFighter(base, 4);
    expect(effective).toMatchObject({ str: 18, dex: 16, con: 16, int: 14, wis: 14, cha: 14,
      ac: 20, max_hp: 104, max_cp: 54, max_mp: 70 });
    expect(base).toMatchObject({ str: 14, dex: 12, con: 12, int: 10, wis: 10, cha: 10,
      ac: 18, max_hp: 100, max_cp: 50, max_mp: 50 });
    expect(applyPlayerBondAuraToFighter(base, 0)).toEqual(base);
  });

  it('clamps only when capacity falls and emits no damage, death or healing', () => {
    const out = resolveNodeTick(snapshot({
      player_bonds: [bond({ a_online: false })],
      creatures: [],
      fighters: [fighter('recipient', { hp: 100, max_hp: 50, cp: 100, max_cp: 50, mp: 100, max_mp: 50 })],
    }), { abilities: specs });
    expect(out.characters).toContainEqual({ id: 'recipient', hp: 50, cp: 50, mp: 50, died: false });
    expect(out.events.some(event => ['character_died', 'creature_attack', 'effect_pulse', 'heal'].includes(event.kind))).toBe(false);
  });

  it('removes a dead provider aura before a later creature action in the same round', () => {
    vi.spyOn(TickRandom.prototype, 'd20').mockReturnValue(10);
    vi.spyOn(TickRandom.prototype, 'roll').mockReturnValue(100);
    const input = snapshot({
      creatures: [creature('first'), creature('second')],
      fighters: [
        fighter('provider', { hp: 1, ac: 0 }),
        fighter('recipient', { hp: 500, max_hp: 500, ac: 18 }),
        fighter('partner'),
      ],
    });
    const out = resolveNodeTick(input, { abilities: specs });
    expect(out.player_bond_fence).toEqual(input.player_bonds);
    const attacks = out.events.filter(event => event.kind === 'creature_attack');
    expect(attacks).toHaveLength(2);
    expect(attacks[0].target?.id).toBe('provider');
    expect(attacks[1]).toMatchObject({ target: { id: 'recipient' }, hitQuality: 'normal' });
    // Attack total is 19: aura AC 20 would glance; death restores base AC 18 for a normal hit.
    expect(out.characters).toContainEqual(expect.objectContaining({ id: 'provider', hp: 0, died: true }));
    const next = applyTick(input, out);
    expect(next.fighters.find(row => row.character_id === 'recipient')).toMatchObject({ dex: 12, ac: 18, max_hp: 500 });
    expect(input.fighters.find(row => row.character_id === 'recipient')).toMatchObject({ dex: 12, ac: 18, max_hp: 500 });
  });
});

describe('strict Player Bond snapshot contract', () => {
  const valid = {
    bond_key: 'aaaa0000-0000-4000-8000-000000000010:aaaa0000-0000-4000-8000-000000000020',
    level: 4,
    character_a_id: 'aaaa0000-0000-4000-8000-000000000010',
    character_b_id: 'aaaa0000-0000-4000-8000-000000000020',
    different_accounts: true, a_online: true, b_online: true, a_alive: true, b_alive: true,
    a_party_id: 'aaaa0000-0000-4000-8000-000000000030',
    b_party_id: 'aaaa0000-0000-4000-8000-000000000030',
    a_node_id: CLAIM.snapshot.encounter.node_id, b_node_id: CLAIM.snapshot.encounter.node_id,
  };

  it('decodes a server-scoped pair without exposing account IDs', () => {
    const raw = structuredClone(CLAIM.snapshot) as Record<string, unknown>;
    raw.player_bonds = [valid];
    const decoded = decodeSnapshot(raw);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) expect(decoded.snapshot.player_bonds?.[0]).toEqual(valid);
  });

  it.each([
    ['reversed pair', { character_a_id: valid.character_b_id, character_b_id: valid.character_a_id }],
    ['invalid level', { level: 11 }],
    ['bond key mismatch', { bond_key: 'unrelated' }],
  ])('rejects %s', (_label, patch) => {
    const raw = structuredClone(CLAIM.snapshot) as Record<string, unknown>;
    raw.player_bonds = [{ ...valid, ...patch }];
    expect(decodeSnapshot(raw).ok).toBe(false);
  });

  it('rejects duplicate pairs', () => {
    const raw = structuredClone(CLAIM.snapshot) as Record<string, unknown>;
    raw.player_bonds = [valid, valid];
    expect(decodeSnapshot(raw).ok).toBe(false);
  });
});
