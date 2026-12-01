/**
 * Steady round pacer (ENG-RT-001 step 1).
 *
 * Presentation-only: decides WHEN an already-committed server round is shown,
 * never what it contains. Rounds that arrive bunched together (a slow server
 * beat followed by a fast one) are spaced to the 2-second MUD rhythm; a late
 * round is shown immediately; a deep backlog is flushed at once (in order, so no
 * log line is lost) so the screen never lags behind the server.
 */
export const ROUND_MS = 2000;
/** Rounds arriving at least this long after the previous shown round display at once. */
export const MIN_ROUND_GAP_MS = 1700;
/** With more than this many rounds waiting, flush them all at once. */
export const MAX_BACKLOG = 2;

export interface PacerDecision {
  /** Show now (true) or wait `delayMs` before showing. */
  showNow: boolean;
  delayMs: number;
  /** Flush every waiting round now, in order. */
  collapse: boolean;
}

export function decideRoundRelease(input: {
  now: number;
  lastShownAt: number | null;
  waiting: number;
}): PacerDecision {
  const { now, lastShownAt, waiting } = input;
  if (waiting <= 0) return { showNow: false, delayMs: 0, collapse: false };
  if (waiting > MAX_BACKLOG) return { showNow: true, delayMs: 0, collapse: true };
  if (lastShownAt === null) return { showNow: true, delayMs: 0, collapse: false };
  const elapsed = now - lastShownAt;
  if (elapsed >= MIN_ROUND_GAP_MS) return { showNow: true, delayMs: 0, collapse: false };
  return { showNow: false, delayMs: ROUND_MS - elapsed, collapse: false };
}

/** Small stateful queue around the pure decision; timers are injected for tests. */
export class RoundPacer<T> {
  private queue: T[] = [];
  private lastShownAt: number | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly show: (item: T) => void,
    private readonly clock: () => number = () => Date.now(),
    private readonly schedule: (fn: () => void, ms: number) => ReturnType<typeof setTimeout> = (fn, ms) => setTimeout(fn, ms),
    private readonly cancel: (t: ReturnType<typeof setTimeout>) => void = (t) => clearTimeout(t),
  ) {}

  /** Show immediately, bypassing pacing (initial snapshot, recovery). */
  showImmediately(item: T): void {
    this.clearTimer();
    this.queue = [];
    this.lastShownAt = this.clock();
    this.show(item);
  }

  push(item: T): void {
    this.queue.push(item);
    this.pump();
  }

  stop(): void {
    this.clearTimer();
    this.queue = [];
  }

  private pump(): void {
    if (this.timer) return;
    const d = decideRoundRelease({ now: this.clock(), lastShownAt: this.lastShownAt, waiting: this.queue.length });
    if (this.queue.length === 0) return;
    if (d.showNow) {
      const items = d.collapse ? this.queue : [this.queue[0]];
      this.queue = d.collapse ? [] : this.queue.slice(1);
      this.lastShownAt = this.clock();
      for (const item of items) this.show(item);
      if (this.queue.length) this.pump();
      return;
    }
    this.timer = this.schedule(() => { this.timer = null; this.pump(); }, d.delayMs);
  }

  private clearTimer(): void {
    if (this.timer) { this.cancel(this.timer); this.timer = null; }
  }
}
