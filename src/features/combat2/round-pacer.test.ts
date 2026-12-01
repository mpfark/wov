import { describe, expect, it } from 'vitest';
import { RoundPacer, decideRoundRelease } from './round-pacer';

describe('round pacer', () => {
  it('shows a round at once when the previous one was shown 2 s ago', () => {
    expect(decideRoundRelease({ now: 4000, lastShownAt: 2000, waiting: 1 }).showNow).toBe(true);
  });

  it('holds a bunched round until the 2-second rhythm', () => {
    const d = decideRoundRelease({ now: 2300, lastShownAt: 2000, waiting: 1 });
    expect(d.showNow).toBe(false);
    expect(d.delayMs).toBe(1700);
  });

  it('flushes a backlog of three rounds at once', () => {
    const d = decideRoundRelease({ now: 2100, lastShownAt: 2000, waiting: 3 });
    expect(d).toEqual({ showNow: true, delayMs: 0, collapse: true });
  });

  it('spaces two rounds that arrive together by 2 s', () => {
    let now = 0;
    const timers: Array<{ at: number; fn: () => void }> = [];
    const shown: Array<[string, number]> = [];
    const pacer = new RoundPacer<string>((r) => shown.push([r, now]), () => now,
      (fn, ms) => { timers.push({ at: now + ms, fn }); return 0 as never; }, () => {});
    pacer.showImmediately('r1');
    now = 3000; pacer.push('r2'); pacer.push('r3');
    expect(shown).toEqual([['r1', 0], ['r2', 3000]]);
    const t = timers.shift()!; now = t.at; t.fn();
    expect(shown[2]).toEqual(['r3', 5000]);
  });

  it('never loses a round when flushing a backlog', () => {
    let now = 0;
    const shown: string[] = [];
    const pacer = new RoundPacer<string>((r) => shown.push(r), () => now, () => 0 as never, () => {});
    pacer.showImmediately('r1');
    now = 100; pacer.push('r2'); pacer.push('r3'); pacer.push('r4');
    expect(shown).toEqual(['r1', 'r2', 'r3', 'r4']);
  });
});
