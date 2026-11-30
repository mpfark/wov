import { describe, it, expect } from 'vitest';
import { creatureCondition } from './creature-condition';

describe('creatureCondition bands', () => {
  it.each([
    [100, 'Unhurt'], [99, 'Scratched'], [75, 'Scratched'], [74, 'Wounded'], [50, 'Wounded'],
    [49, 'Badly wounded'], [25, 'Badly wounded'], [24, 'Gravely wounded'], [10, 'Gravely wounded'],
    [9, 'Near death'], [1, 'Near death'], [0, 'Dead'],
  ])('%i of 100 HP reads %s', (hp, label) => {
    expect(creatureCondition(hp, 100).label).toBe(label);
  });
});
