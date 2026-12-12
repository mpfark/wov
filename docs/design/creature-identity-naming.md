# Creature Identity & Naming — stage 1 review and proposal (WOV-DIR-ATTR-001 stage 1)

Status: **proposal, awaiting owner approval.** No creature data, combat, loot or schema changed. Part of [Attribute Redesign direction](attribute-redesign-direction.md).

## Findings (live catalogue, 2026-12-12)

- 459 creature rows, 435 distinct names; 365 regular, 65 rare, 29 boss.
- No structured identity: `creatures` has only `name`, `is_humanoid`, `rarity`, `level`. Family/species exist only implicitly in free text.
- Near-every name is unique: the same animal appears under many invented compounds (235 hyphenated names, e.g. Amber-Tail Cougar, Veldt-Cat, Shard-Cat, Snow-Leopard, Cloud-Leopard are all big cats). Familiarity cannot be built on this.
- 37 names encode strength instead of kind: Ancient, Alpha, Apex, Great/Greater, Giant, Lesser, Elder, Veteran, Champion.
- Rank words fight `rarity`: "Ancient Verge Buck" is regular, "Gallows Alpha" rare, "Mist-Pelt Alpha" regular.
- Data defects: `Blooted Broodmother` (typo), `Great-Horn ram` (casing), leaked tags `... captive`, `... outdoor`.
- Duplicated rows with identical names (e.g. Bloated Castle Rat x3) are spawn copies — expected.

## Proposed structure

```text
Family    (broad kind, shared lore/familiarity)   e.g. Beast
  Species (the actual creature, shared stats/text) e.g. Cat
    Variant (regional/visual flavour, optional)     e.g. Snow, Sand, Shadow
Rank      (power tier, separate field, never in the name): regular | rare | boss
```

Display name = `[Variant] Species`, e.g. "Snow Cat", "Pasture Wolf", "Castle Rat". Level and rank are shown by UI (level before name, rarity colour), not by words.

**Draft families (~12):** Beast, Bird, Reptile, Insect & Arachnid, Aquatic, Plant, Spirit, Undead, Construct, Elemental, Humanoid, Dragon.

**Rules**
1. Names say what a creature is. No power words (Ancient, Alpha, Apex, Great, Elder, Lesser, Giant, Veteran, Champion).
2. One species name per real kind; flavour goes in the optional variant (max one word).
3. Rank lives only in `rarity`. A rare is the same species, shown in rare colour.
4. Bosses keep personal names (Grothrik, Aureth, Tyz'Balabalaax ...) and additionally get a family and species, so familiarity still applies.
5. Humanoids are named by role/faction (Bandit, Cultist, Deserter, Knight), which is their species.
6. No tags or role leakage in names (captive, outdoor).

## Proposed implementation steps (after approval)

1. Add `creature_families` and `creature_species` catalogue tables; nullable `species_id` and `variant` on `creatures` (existing `name` kept, so nothing breaks).
2. Map all 435 names to family/species/variant in a reviewable table (`docs/design/creature-species-map.md`) for owner review before applying.
3. Apply mapping and rename; fix the data defects.
4. Admin creature editor: pick family/species/variant; name auto-composed, bosses keep custom name.
5. Stage 2 (Familiarity) then builds on species and family ids.
