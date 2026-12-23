import { describe, expect, it } from 'vitest';
import { nextLivingCreatureTarget } from './cycle-creature-target';

const creature = (id: string, overrides = {}) => ({ id, node_id: 'here', is_alive: true, hp: 10, ...overrides });
describe('node creature target cycling', () => {
  it('selects the first creature before combat and wraps in roster order', () => {
    const roster = [creature('one'), creature('two')];
    expect(nextLivingCreatureTarget(roster, 'here', null)).toBe('one');
    expect(nextLivingCreatureTarget(roster, 'here', 'one')).toBe('two');
    expect(nextLivingCreatureTarget(roster, 'here', 'two')).toBe('one');
  });
  it('skips dead, zero-HP and other-node creatures', () => {
    const roster = [creature('dead', { is_alive: false }), creature('zero', { hp: 0 }),
      creature('elsewhere', { node_id: 'there' }), creature('living')];
    expect(nextLivingCreatureTarget(roster, 'here', null)).toBe('living');
  });
  it('starts from the first living creature after the selected creature disappears', () => {
    expect(nextLivingCreatureTarget([creature('two')], 'here', 'one')).toBe('two');
  });
  it('returns no target on an empty node', () => {
    expect(nextLivingCreatureTarget([], 'here', null)).toBeNull();
  });
});