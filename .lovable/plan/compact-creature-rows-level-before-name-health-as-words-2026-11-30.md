# Compact creature rows: level before name, health as words

## Changes players will see
- Level moves in front of the name everywhere a creature or player is listed in the node view: "L5 Grey Wolf", "L12 Aldric".
- Creature health bar and HP numbers are removed. A short condition word, coloured from calm to alarming, sits on the same line as the name:

```text
 L5 Grey Wolf              Wounded        [Attack]
```

- The "Engaged" and "Aggressive" words are removed. The row's frame shows the state instead:
  - Engaged: amber edge (the same colour "Engaged" uses today), slightly thicker.
  - Your active target: red edge; a selected target keeps the gold edge. Order of priority: active > selected > engaged > normal.
  - Aggressive creature: a faint red background tint. Neutral creatures keep today's background.
- The short status words that are still useful (Attack preparing, Tanking) stay on a small line, shown only when they apply.

Condition bands (share of max HP):

| HP left | Text |
|---|---|
| 100% | Unhurt |
| 75-99% | Scratched |
| 50-74% | Wounded |
| 25-49% | Badly wounded |
| 10-24% | Gravely wounded |
| 1-9% | Near death |
| 0 | Dead |

- While HP is still loading it reads "Sizing up..." instead of a number.
- The boss-cast warning that used to outline the bar now outlines the condition word.
- Player HP (own bars, party member bars) is unchanged; only creature health is hidden.
- Admin screens keep exact numbers for authoring and testing.

## Verification
- Small test for the band boundaries (100, 75, 74, 50, 25, 10, 9, 1, 0).
- Check a creature row and player row in the running game.

## Technical details
- New pure helper `creatureCondition(hp, maxHp)` in `src/features/combat2/ui/` returning label + colour token; test beside it.
- `EngineCreatureRoster.tsx`: move `L{level}` into the target button before the name, put the condition on the first row, drop the `Progress` row and HP numbers; keep the accessible name "<creature> HP" on the condition text.
- Border classes already exist in the roster (`border-dwarvish/50` for engaged); make it `border-2`, drop the Engaged/Aggressive spans, and use `bg-destructive/10` instead of `bg-background/50` when `is_aggressive`.
- `NodeView.tsx` player list: render `L{level}` before the title/name.
- Check other creature HP displays reachable by players (targeting/spellbook) and apply the same condition text; leave admin/inspector numbers.
- Presentation only; server and engine untouched (HP still arrives in the browser, so this is a feel choice, not anti-cheat, consistent with the design philosophy memory).
