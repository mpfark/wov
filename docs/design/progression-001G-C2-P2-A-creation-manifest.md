# C2 initial creation manifest

The owner approves initial values from canonical source/design and **Overlord-only
approval of future catalog revisions** in the P2-A continuation. This resolves the
previous O13 approval-authority blocker; it does not add a catalog-edit/publication API.

[Immutable revision contents](progression-001G-C2-P2-A-creation-manifest.json) are embedded
verbatim in the private SQL operation and checked by local tests. No mutable row or
updated_at value substitutes for a revision. A future revision requires Overlord
approval, new affected version identities and a reviewed forward SQL replacement.
Never reuse these identities with different values or rewrite existing origins.

| Identity | Frozen meaning |
|---|---|
| `creation-c2-v1` | Historical base8/L1 creation with modifier-based resources; existing origins remain immutable |
| `creation-c2-v2` | ENG-ATTR-003 new-character cutover: same base8, race, classless, inventory and progression choices with raw-attribute resources |
| `race-c2-v1` | Six canonical race delta vectors, every attribute explicit |
| `class-c2-v1` | Creation-relevant classless Wayfarer: active, pre-class, not selectable as an Order, HP18/AC10, no growth bonuses |
| `formula-c2-v1` | Historical L1 modifier/full-resource/base-AC arithmetic and server caps |
| `formula-c2-v2` | Raw-attribute L1 HP/CP/MP/base-AC arithmetic and server caps |

The race JSON pins the current canonical source constants: Human1/1/1/1/1/1,
Elf-1/2/-1/2/3/0, Dwarf2/-1/4/0/1/-2, Halfling-2/3/1/0/1/2,
Edain1/0/3/1/1/1, Half-Elf0/1/0/1/2/3, in STR/DEX/CON/INT/WIS/CHA order.
For new requests, read-lock selected race and classless catalog rows, require matching
pinned creation values/status/flags and refuse drift. Calculate from approved pinned
inputs; missing/inactive/different catalog values do not invoke a fallback. Replays
return immutable applied results before current catalog checks.

With raw attributes, no gear, L1:

- HP=clamp(18+CON,1,10000).
- CP=clamp(40+INT,0,5000).
- MP=clamp(100+5×CON,0,5000).
- Base AC=10+floor(DEX/2); currents equal maxima.

Initial materials are salvage40 and one each garnet/topaz/emerald/sapphire/pearl/amethyst.
The existing trigger remains the sole grant. No crafting XP is earned, no inventory
or equipment is inserted and no family is assigned. In Human/Elf/Dwarf/Halfling/Edain/Half-Elf
order, the version-2 HP/CP/MP/AC vectors are 27/49/145/14, 25/50/135/15, 30/48/160/13,
27/48/145/15, 29/49/155/14 and 28/50/150/14.

## Sources and resolved differences

- [Canonical race constants](../../src/shared/formulas/races.ts),
  [creation base8/classless zero bonuses](../../src/lib/game-data.ts),
  [class constants](../../src/shared/combat2/rules/classes.ts) and this immutable manifest.
- [Resources](../../src/shared/combat2/rules/resources.ts) and ENG-ATTR-003 define raw
  attributes directly; no attribute modifier or `(attribute−10)/2` step exists.
- Source registry constants are ordinarily mutable fallbacks; this task's explicit
  owner approval pins these initial values as this creation revision. Runtime registry
  edits still affect their existing consumers, but cannot silently change this origin.
- Schema attribute10/default pools and client-computed legacy INSERT inputs are not
  canonical creation authority. Approved base8/server full-pool rules resolve those
  differences. Ordinary sync clamps current pools; creation intentionally fills them.

Existing version-1 origins are not recalculated or rewritten. Installed rows that disagree
with the approved version-2 manifest stop new creation; investigate and obtain Overlord
approval for a genuine new revision rather than changing historic characters or auto-fixing catalogs.
