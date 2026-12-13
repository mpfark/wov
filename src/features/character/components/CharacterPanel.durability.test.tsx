import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CharacterPanel from './CharacterPanel';

vi.mock('@/features/combat/hooks/useWeaponProgression', () => ({ useWeaponProgression: () => null }));
vi.mock('@/features/inventory/hooks/useMaterials', () => ({ useMaterials: () => ({ byCategory: () => [] }) }));
vi.mock('@/features/inventory/components/MaterialsSection', () => ({ MaterialsSection: () => null }));
vi.mock('@/features/inventory/components/GemPouch', () => ({ GemPouch: () => null }));

const character = {
  id: 'character-1', name: 'Tester', family_name: null, king_slayer_at: null,
  level: 1, gender: 'male', race: 'human', class: 'warrior', unspent_stat_points: 0, gold: 0,
} as any;
const chest = {
  id: 'inventory-chest', character_id: character.id, item_id: 'item-chest', equipped_slot: 'chest', current_durability: 99,
  item: { id: 'item-chest', name: 'Iron Cuirass', slot: 'chest', item_type: 'equipment', rarity: 'common', stats: {}, hands: 1 },
} as any;
const handlers = { onEquip: vi.fn(), onUnequip: vi.fn(), onDrop: vi.fn() };

function panel(equipmentDamageFlash: { id: string; inventoryId: string }) {
  return <CharacterPanel character={character} equipped={[chest]} unequipped={[]} equipmentBonuses={{}}
    equipmentDamageFlash={equipmentDamageFlash} {...handlers} />;
}

describe('CharacterPanel durability feedback', () => {
  it('targets only the damaged inventory row and accepts a new event for that same row', () => {
    const view = render(panel({ id: 'batch-1:4', inventoryId: 'inventory-chest' }));
    expect(view.container.querySelectorAll('[data-durability-flash]')).toHaveLength(1);
    expect(view.getByText('Iron Cuirass').closest('[data-durability-flash]'))
      .toHaveAttribute('data-durability-flash', 'batch-1:4');

    view.rerender(panel({ id: 'batch-2:4', inventoryId: 'inventory-chest' }));
    expect(view.container.querySelectorAll('[data-durability-flash]')).toHaveLength(1);
    expect(view.getByText('Iron Cuirass').closest('[data-durability-flash]'))
      .toHaveAttribute('data-durability-flash', 'batch-2:4');
  });
});
