import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ClassAbilityCreateDialog from '../ability/ClassAbilityCreateDialog';
import type { BaseAbilityRow } from '../ability/BaseAbilityEditor';

const insert = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({
  select: () => Promise.resolve({ data: [], error: null }),
  insert: (payload: unknown) => {
    insert(payload);
    return { select: () => ({ single: () => Promise.resolve({ data: { id: 'created-frostbolt' }, error: null }) }) };
  },
}) } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const base: BaseAbilityRow = {
  id: 'spell-base', base_key: 'spell_attack', label: 'Spell Attack', description: '',
  mechanic_key: 'spell_attack', activation_mode: 'queued', default_target_type: 'enemy',
  allowed_target_types: ['enemy'], trigger_type: 'none', capabilities: [], on_hit_allowed: [],
  status: 'active', admin_notes: null, cp_cost: 17, cp_reserve_pct: null, interval_ms: null,
  amount_calc: { base: 5, terms: [], unit: 'hp' }, duration_calc: null,
  mechanic_calcs: {}, effect_config: {}, supports_secondary_scaling: false,
};

describe('create a specific ability from its saved base', () => {
  it('inherits the selected base, starts at scale 1, stays draft and returns the saved ID', async () => {
    const onCreated = vi.fn();
    render(<ClassAbilityCreateDialog open onOpenChange={vi.fn()} base={base} onCreated={onCreated} />);
    fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Frostbolt' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'A bolt of frost.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create ability' }));
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith('created-frostbolt'));
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({
      base_ability_id: 'spell-base', mechanic_key: 'spell_attack', ability_key: 'frostbolt',
      class_scale: 1, cp_cost: 17, status: 'draft', primary_attribute: 'int', accuracy_stat: 'int',
      amount_calc: base.amount_calc,
    }));
  });
});