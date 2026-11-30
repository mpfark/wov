# Subtle round divider in the combat log

## What exists today
Each combat round response already inserts a hidden "tick" marker in the log, drawn as a 1px gold hairline at 22% opacity. On the dark parchment background it is practically invisible, so rounds blur together.

## Change
Replace the near-invisible line with a subtle but readable round divider:

```text
  Wolf bites you for 4 damage.
  You slash the Wolf for 7 damage.
 ───────────── Round 7 ─────────────
  Wolf misses you.
```

- Thin gold line on both sides, slightly stronger than today (about 35-40% opacity).
- Small, muted round label in the centre ("Round 7") using the existing small-caps style; no icons, no emoji.
- Tight vertical spacing so the log does not grow noticeably.
- When the server folds several rounds into one update, the existing "Catching up" line keeps its text, shown in the same divider style.
- Dividers appear only between combat rounds, never in non-combat log lines, and never twice in a row (e.g. an empty round).

## Verification
- First confirm in the running app that the marker is reaching the log on every round (it is emitted in the round interpreter); if a path drops it, fix that path.
- Play a short fight in the preview and check one divider per round with the right round number.
- Existing log tests keep passing; add one small test that each round produces exactly one divider.

## Technical details
- `src/features/combat/utils/interpretCombatTickResult.ts` pushes `---tick---`; carry the round/tick number on that marker (from the tick result) instead of a bare string.
- `src/features/combat/events/legacy-adapter.ts` turns it into a `tick_separator` event; pass the round number through in the event metadata.
- `src/features/combat/components/EventLogPanel.tsx` `renderEvent`: render a small `RoundDivider` (line - label - line) instead of `divider-hairline`; label falls back to no text when the number is missing (archived logs).
- Collapse consecutive separators in the panel's render list.
- Presentation only: no engine, server or database changes.
