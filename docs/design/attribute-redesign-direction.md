# Attribute Redesign — future design direction (WOV-DIR-ATTR-001)

Owner direction recorded 2026-12-12 (Mik). **Status: direction only — no implementation authorized.** No changes to attributes, combat, items or bonds until each stage below is separately started. Current rules (ENG-ATTR-002 raw attributes, [game-engine.md](game-engine.md)) remain binding until then.

## Guiding sentence

Level tells how far the character has come. Gear tells what the character has found. Familiarity and Bonds tell what the character has experienced.

## Ambition

Simplify combat scaling and itemization while adding depth to long-term character development. Build on existing systems where sensible instead of replacing them automatically.

## The six attributes (all retained)

| Attribute | Identity | Primary users |
|---|---|---|
| STR | Physical power | Warrior, Templar |
| DEX | Finesse and precision | Ranger, Assassin |
| INT | Magical power and healing | Wizard, Healer, Bard |
| CON | Robustness and survival | All classes |
| WIS | Ability to learn, understand and master | Supports knowledge systems |
| CHA | Ability to influence and build relationships | Supports relationship systems |

Class combat scaling is meant to converge on STR, DEX and INT (CON for survival).

## WIS and CHA — clearly separated

- **Wisdom** primarily supports: Creature Familiarity, Creature Family Familiarity, Class Bond.
- **Charisma** primarily supports: Player Bonds, NPC Relations; potentially faction reputation, trade and special Bard abilities.

Core principle: WIS and CHA raise the **rate** at which knowledge and relationships are built, not necessarily direct combat bonuses or the maximum potential. The accumulated Familiarity and established Bonds are what grant advantages afterwards, so benefits reflect lived experience in the world rather than worn equipment.

## Development order (one stage at a time)

1. **Creature Identity & Naming** — review and simplify creature naming; coherent structure for families, species, ranks and variations. Names describe *what* a creature is, not how strong it is.
2. **Creature Familiarity** — evolve the familiarity system so experience with creatures and their families becomes meaningful progression.
3. **Attribute Redesign** — consolidate class scaling on STR/DEX/INT and introduce the new WIS/CHA roles; review existing dependencies including CP.
4. **Class & Player Bonds** — evolve these systems with WIS and CHA respectively as supporting attributes.
5. **Itemization & Balancing** — adapt items, gems, loot tables and crafting to the combined structure.

Each stage needs its own scoped specification, roadmap entry and owner approval before implementation. Mik authorized preparation of the [stage 3 before/after proposal](attribute-redesign-stage-3-proposal.md) on 2026-12-13 after the creature stages. This authorizes the formula/dependency review only; proposed values and gameplay implementation still require approval. Stage 4 bonds and stage 5 itemization remain outside this preparation.

## Relation to existing records

- Supersedes the open-ended investigation in [attribute-model-followup.md](attribute-model-followup.md) as the intended direction for ENG-BALANCE-001's attribute work; that file stays as history.
- ENG-ATTR-002 (raw attribute × coefficient) is kept as the formula basis.
