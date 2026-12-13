import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CreatureKnowledgeDetails } from './CreatureKnowledgeDetails';
import type { FamiliarityCreature } from '../hooks/useCreatureFamiliarity';

const creature: FamiliarityCreature = {
  id: 'wolf', name: 'Wolf', description: 'A watchful predator.', level: 4, rarity: 'regular', ac: 13,
  is_aggressive: true, is_humanoid: false, stats: { str: 12, dex: 14 }, family_id: 'beast', species_id: 'wolf-species', variant: null,
  boss_cast: { label: 'Savage Pounce', target_mode: 'current_tank_at_resolution', cast_ms: 2000, cooldown_ms: 10000, base_amount: 42 },
};

function details(rank: number) {
  return <CreatureKnowledgeDetails creature={{ ...creature, hp: 1, max_hp: 100 } as FamiliarityCreature} rank={rank}
    familyName="Beast" speciesName="Wolf" progress={null} />;
}

describe('Creature knowledge unlocks', () => {
  it('starts with description only and never renders exact HP', () => {
    render(details(0));
    expect(screen.getByText('A watchful predator.')).toBeTruthy();
    expect(screen.queryByText('Identity')).toBeNull();
    expect(screen.queryByText(/100 HP|1 \/ 100|1\/100/)).toBeNull();
  });

  it('reveals identity, behavior and actual combat stats at their ranks', () => {
    const view = render(details(1));
    expect(screen.getByText('Identity')).toBeTruthy();
    expect(screen.queryByText('Observed behavior')).toBeNull();
    view.rerender(details(2));
    expect(screen.getByText('Observed behavior')).toBeTruthy();
    expect(screen.getByText('Aggressive')).toBeTruthy();
    view.rerender(details(3));
    expect(screen.getByText('Combat characteristics')).toBeTruthy();
    expect(screen.getByText('13')).toBeTruthy();
    expect(screen.getByText('14')).toBeTruthy();
  });

  it('reveals authored special attacks without inventing magnitude before Mastered', () => {
    const view = render(details(4));
    expect(screen.getByText('Savage Pounce')).toBeTruthy();
    expect(screen.queryByText('Authored primary magnitude: 42')).toBeNull();
    view.rerender(details(5));
    expect(screen.getByText('Authored primary magnitude: 42')).toBeTruthy();
  });
});
