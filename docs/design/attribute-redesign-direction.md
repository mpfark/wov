# Attribute Redesign — design direction (WOV-DIR-ATTR-001)

Owner direction recorded 2026-12-12 (Mik); stage 3 revised and approved 2026-12-13. Creature Identity and the first Familiarity version are complete; [ENG-ATTR-003](attribute-redesign-stage-3-proposal.md) is now the approved attribute implementation baseline. Cloud installation, deployment and Mik's manual frontend publication remain separate gates.

## Guiding sentences

Level tells how far the character has come. Gear tells what the character has found. Familiarity and Bonds tell what the character has experienced.

**A class defines what the character is good at. The player's attribute choices define how the character is good at it.**

## Ambition

Simplify class scaling and later itemization while preserving meaningful individual builds and all six attributes. Build on existing systems where sensible instead of replacing them automatically.

## The six attributes (all retained)

| Attribute | Universal role | Class-specific role |
|---|---|---|
| STR | Carrying capacity | Warrior, Templar |
| DEX | Armor Class and critical hit chance | Ranger, Assassin |
| INT | Max CP, magical power and healing | Wizard, Healer, Bard |
| CON | HP/HP regeneration, MP/MP regeneration | Survival and defensive abilities for all classes |
| WIS | CP regeneration and Creature Familiarity | Future Class Bond progression |
| CHA | Existing economic functions | Future Player Bonds and NPC Relations |

Formulas continue to use raw attributes, never modifiers. Class combat scaling converges on STR/DEX/INT with CON for survival, but CP remains INT/WIS-based rather than moving to class primary.

## WIS and CHA — clearly separated

- **Wisdom** supports CP regeneration, Creature Familiarity and later Class Bond progression.
- **Charisma** retains existing economic functions and later supports Player Bonds and NPC Relations.

WIS and CHA primarily raise the rate at which knowledge and relationships are built, not direct combat power or maximum potential. ENG-ATTR-003's WIS Familiarity curve has diminishing returns and no hard cap; ranks, unlocks and breadth stay unchanged. Bonds are not implemented in stage 3.

## Development order (one stage at a time)

1. **Creature Identity & Naming** — approved V3 taxonomy and names implemented.
2. **Creature Familiarity** — first knowledge-only progression and personal Bestiary implemented; natural rank-up and multiplayer acceptance remain separate checks.
3. **Attribute Redesign** — approved ENG-ATTR-003 class/resource formulas, composed ability bindings and WIS learning; source implementation and release evidence are tracked separately.
4. **Class & Player Bonds** — future stage using WIS and CHA respectively.
5. **Itemization & Balancing** — future stage for items, gems, loot and crafting.

No stage 4 or 5 mechanics are introduced by stage 3. Existing character attributes, invested points and earned progression remain protected; historical automatic growth may only be redistributed with reliable provenance and separate approval.

## Relation to existing records

- Supersedes the open-ended investigation in [attribute-model-followup.md](attribute-model-followup.md) as the intended direction for ENG-BALANCE-001's attribute work; that file stays as history.
- ENG-ATTR-002 raw attribute × coefficient remains the mathematical basis; ENG-ATTR-003 intentionally changes the approved coefficients and bindings documented in its baseline.
