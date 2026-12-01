# One-line creature row

## Suggested layout
Each creature becomes a single slim line (about half today's height):

```text
 L5  Grey Wolf  [Psn 3]  ·············· Wounded   [x]
 L7  Bandit Scout ······················ Unhurt    [x]
```

- Left: level (muted), then name. Clicking the name selects the target, as today.
- Right: condition word, then a small square attack button with only the crossed-swords icon (tooltip "Attack"), the size of an icon, not a labelled button.
- The attack button disappears once you are fighting that creature; the border already shows it.
- Removed text: "Tanking", "Attack preparing" and any other "what you are doing" wording. While an attack is starting, the attack icon just dims briefly instead.
- Kept: the coloured edge (engaged / target / selected), the faint red background for aggressive creatures, the crosshair on the selected target.
- Effect markers (poison, bleed, ignite and so on) sit inline right after the name as small compact pills; the name shortens with an ellipsis if space runs out, so every row stays one line. The boss cast warning also sits inline, before the condition word.

## Verification
- Existing creature list tests updated to the new layout and passing.
- Look at a fight in the running game: one line per creature, small icon button, no Tanking/preparing text.

## Technical details
- `src/features/combat2/ui/EngineCreatureRoster.tsx` only: single flex row, `p-1`, icon button `h-6 w-6 p-0` with `aria-label="Attack <name>"` and `title="Attack"`; drop the pending/tanking status line (keep the pending state as `opacity-50`/disabled on the icon); render `Combat2EffectPills` (compact variant) and the telegraph indicator inside the main row after the name, with the name `truncate`d; no second line.
- `tankByLife` prop stays accepted but unused for display (no server or engine change).
