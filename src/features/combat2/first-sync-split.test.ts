import { describe, expect, it } from 'vitest';
import { splitFirstSync } from './useCombat2DeliverySession';

const batch = (tick: number, at: string) => ({ id: `b${tick}`, tick, createdAt: at, events: [] });

describe('splitFirstSync', () => {
  it('shows old fights at once and paces the current fight after its first round', () => {
    const { immediate, paced } = splitFirstSync([
      batch(1728, '2026-12-01T19:56:29.3Z'), batch(1729, '2026-12-01T19:56:31.3Z'),
      batch(1730, '2026-12-01T20:10:25.7Z'), batch(1731, '2026-12-01T20:10:27.6Z'), batch(1732, '2026-12-01T20:10:29.7Z'),
    ]);
    expect(immediate.map((b) => b.tick)).toEqual([1728, 1729, 1730]);
    expect(paced.map((b) => b.tick)).toEqual([1731, 1732]);
  });

  it('shows everything at once when the newest round stands alone', () => {
    const { immediate, paced } = splitFirstSync([batch(1, '2026-12-01T19:00:00Z'), batch(2, '2026-12-01T20:00:00Z')]);
    expect(immediate.map((b) => b.tick)).toEqual([1, 2]);
    expect(paced).toEqual([]);
  });

  it('paces at most two rounds of a long steady fight', () => {
    const rounds = [0, 2, 4, 6, 8].map((s, i) => batch(i + 1, `2026-12-01T20:00:0${s}Z`));
    expect(splitFirstSync(rounds).paced.map((b) => b.tick)).toEqual([4, 5]);
  });
});
