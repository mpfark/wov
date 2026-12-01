import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useCombat2Targets } from './useCombat2Targets';

describe('useCombat2Targets', () => {
  it('remembers a creature picked before the fight so a hostile spell can start on it', () => {
    const { result } = renderHook(() => useCombat2Targets(null));
    act(() => result.current.select('wolf-2'));
    expect(result.current.selectedId).toBe('wolf-2');
  });
});
