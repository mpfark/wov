# Player Bonds — stage 4 approved implementation baseline

Owner direction: Mik 2026-12-14. Numeric design prepared and approved by Mik on 2026-12-15 as the local implementation baseline. SQL installation, Edge deployment, frontend publication and live acceptance remain separately authorized steps.

## Owner direction (binding)
- Permanent, mutual relationship between exactly two characters.
- Progress is earned through meaningful shared activity.
- CHA changes progress speed, never the maximum strength.
- An established bond emits an aura for the whole party, not only the pair.
- Aura active only when both bonded characters are online, alive, in the same party and on the same node. Mik confirmed the online requirement on 2026-12-15.
- Every party member on that node benefits, including new players without bonds.
- Player Bonds require characters owned by two different accounts; same-account pairs cannot form or progress. Mik confirmed this on 2026-12-15.
- Only the strongest active bond sets the aura; bonds never stack.
- Ten levels: level N gives a total +N to all six attributes, from +1 through +10. Later levels must be very slow.
- No daily earning cap or calendar-time gate; progress depends on meaningful shared play.
- Attributes only, with no separate flat HP/CP/MP bonus. Existing attribute-derived effects still apply and are assessed below.
- Guard against self-reinforcing progression through aura WIS/CHA.
- Principle: you do not just get stronger by playing together; you get better at playing together, and the whole group benefits.

## Approved earning rules

### 1. One shared victory, one pair award

Bond progress is awarded only inside the existing accepted reward-claim transaction. For each ordinary-world creature spawn, a pair earns at most one award when:

1. both characters have the existing `qualified` participation for that exact spawn;
2. both qualified with the same non-null `party_id_at_qualification`;
3. both have accepted reward claims for that spawn; and
4. the approved challenge test below passes.

This uses existing reward and participation authority. Merely standing nearby does not qualify. Solo victories, Test Arena rewards, excluded test creatures and replayed reward claims give no Bond progress. A party of four can progress all six character pairs from the same qualifying victory, but each pair still needs both members to qualify independently.

The first qualifying victory creates a permanent level-0 relationship automatically; there is no invitation, acceptance step or pair limit. Level 0 has no aura. Mik approved this automatic formation on 2026-12-15.

A character does not need the killing blow and does not have to remain alive until victory to keep earned Bond progress. Death, departure or a later party change does not erase a contribution that already qualified under the ordinary reward rules. The stricter alive/party/node conditions apply to the aura, not retroactively to earning. This replaces the earlier draft's proposal that both had to be alive at victory.

No new timer, browser writer or heartbeat authority is introduced.

### 2. Challenge weight

Use the existing ENG-ATTR-003 XP penalty without changing XP itself:

```text
challenge = min(
  getXpPenalty(levelA, creatureLevel),
  getXpPenalty(levelB, creatureLevel)
)
```

If `challenge <= 0.10`, the creature is trivial for at least one partner and gives no Bond progress. Otherwise the challenge factor is the value above 0.10 through 1.00. Using the lower multiplier prevents a high-level partner from turning trivial farming into full-speed progression.

Examples when the creature is four levels below a character:

| Character level | Existing XP/challenge multiplier | Bond result |
|---|---:|---|
| 1–5 | 0.60 | 60% of a normal victory |
| 6–10 | 0.40 | 40% of a normal victory |
| 11+ | 0.20 | 20% of a normal victory |

At the existing 10% XP floor, Bond progress is zero rather than 10%. Higher-level creatures give no extra Bond multiplier: a normal qualifying victory has challenge 1.00. Regular, rare and boss victories have the same Bond base value, so rarity farming is not a faster social-progression route.

The level inputs must be captured by the accepted victory path, not reconstructed later from a character's changed level.

### 3. CHA speed without aura feedback

Let `C` be the lower of the pair's permanent base CHA values before equipment, Player Bond aura and other temporary effects:

```text
CHA multiplier = 1 + C / (C + 50)
pair gain = challenge × CHA multiplier
```

The lower-pair value makes the relationship's development depend on both characters. Base CHA still includes documented permanent race, growth and earned attribute progression; equipment and the aura cannot accelerate their own progression.

| Lower base CHA | Multiplier |
|---:|---:|
| 0 | 1.0000 |
| 10 | 1.1667 |
| 14 | 1.2188 |
| 25 | 1.3333 |
| 50 | 1.5000 |
| 100 | 1.6667 |

Store exact numeric progress and carry fractions across victories. Do not round each award to an integer. Durable storage uses `numeric(40,18)`, preserving 18 decimal places rather than binary floating-point or integer rounding. The user interface may display whole completed points, but level crossings use the exact stored total. CHA changes only the rate: every pair has the same thresholds and maximum level 10.

### 4. Approved ten-level thresholds

These are cumulative Bond points, not points to earn again after a level reset. Progress never resets between levels.

| Bond level | Total threshold | Additional points from previous level | Aura to each attribute | Full-challenge victories at CHA 0 | Full-challenge victories at CHA 14 |
|---:|---:|---:|---:|---:|---:|
| 1 | 10 | 10 | +1 | 10 | 9 |
| 2 | 30 | 20 | +2 | 30 | 25 |
| 3 | 70 | 40 | +3 | 70 | 58 |
| 4 | 150 | 80 | +4 | 150 | 124 |
| 5 | 300 | 150 | +5 | 300 | 247 |
| 6 | 600 | 300 | +6 | 600 | 493 |
| 7 | 1,200 | 600 | +7 | 1,200 | 985 |
| 8 | 2,500 | 1,300 | +8 | 2,500 | 2,052 |
| 9 | 5,000 | 2,500 | +9 | 5,000 | 4,103 |
| 10 | 10,000 | 5,000 | +10 | 10,000 | 8,206 |

The victory columns are mathematical examples with challenge 1.00 on every victory, not promised calendar times. Lower-challenge victories require more. Levels 6–10 contain 9,700 of the 10,000 total base points (97%), making the later levels deliberately very slow without a daily cap or calendar gate.

## Aura rules

- Level 0 gives no aura. At levels 1–10 the total bonus is +1 through +10 to STR, DEX, CON, INT, WIS and CHA; values are not accumulated once per level.
- Both partners must be online, alive, accepted members of the same current party and on the same current node. Mik confirmed on 2026-12-17 that a correct logout ends the aura immediately; after an unannounced disconnect, the aura ends when the partner's latest server-presence heartbeat is more than 30 seconds old. Browser Presence or `characters.last_online` cannot extend this lease.
- Every accepted party member on that node receives the full aura, including a new member with no Bonds and no participation in the fight that created it.
- Select one strongest eligible Bond for the whole node party. Bonuses never add across pairs. Equal-strength ties have identical effects; use normalized character IDs only as a stable display tiebreaker so the named provider does not flicker.
- Re-evaluate from authoritative online, party, node and alive state whenever that state changes and at each combat round. If a provider dies mid-round, the aura ends before any later action in that same round; Mik confirmed this on 2026-12-17. If a condition breaks, the aura ends. No browser assertion can keep it active.
- The aura is not a durable buff, has no expiry timer and is never written by the browser. It is an effective-attribute contribution selected by the authoritative engine and mirrored for display.
- A higher resource maximum does not fill the new amount: current HP/CP/MP stays unchanged when the aura appears. If the aura disappears, current values clamp to the lower maxima without causing damage, death, healing or a refund. Existing global maxima and formula caps still apply.
- A pair is eligible to form or progress only when its two characters belong to different accounts. The server checks ownership; character names, party membership and client claims are not proof of different owners.

## WIS/CHA and other feedback protection

Player Bond aura is excluded from every progression-rate input:

- Bond CHA uses permanent base CHA as defined above, so aura CHA cannot accelerate Bond earning.
- Creature Familiarity keeps its approved effective-WIS formula and equipment behavior, but its WIS input explicitly excludes the Player Bond aura. No other Familiarity value, rank, remainder or reward rule changes.
- Any future Class Bond, NPC Relation or other learning-rate formula must likewise exclude Player Bond aura unless separately approved.
- Class Bonds remain a separate class-mastery system. Player Bonds never reuse `character_class_bonds`, are not erased by changing class and do not alter the existing class-mastery multiplier.

Aura attributes still affect ordinary combat, resources and non-progression uses: class-primary damage/accuracy and abilities, DEX AC/critical range, CON/INT/WIS-derived resources, carrying capacity and CHA economy. This is intentional and is why +10 needs balance scrutiny.

## ENG-ATTR-003 balance table

The following increments use a starting value of 10 in every attribute to make thresholds visible. Actual accuracy, AC, critical-range and regeneration jumps depend on the character's starting value and existing caps. Basic damage shows the added class-primary term before the existing final floor and other riders.

| Aura | Max HP | Max CP | Max MP | Basic damage term | Accuracy | AC | Crit-range reduction | CP regen |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | +0 | +0 | +0 | +0.0 | +0 | +0 | +0 | +0 |
| +1 | +1 | +1 | +5 | +0.5 | +0 | +0 | +0 | +1 |
| +2 | +2 | +2 | +10 | +1.0 | +1 | +1 | +0 | +1 |
| +3 | +3 | +3 | +15 | +1.5 | +1 | +1 | +0 | +1 |
| +4 | +4 | +4 | +20 | +2.0 | +1 | +2 | +1 | +2 |
| +5 | +5 | +5 | +25 | +2.5 | +1 | +2 | +1 | +2 |
| +6 | +6 | +6 | +30 | +3.0 | +2 | +3 | +1 | +2 |
| +7 | +7 | +7 | +35 | +3.5 | +2 | +3 | +1 | +2 |
| +8 | +8 | +8 | +40 | +4.0 | +2 | +4 | +1 | +2 |
| +9 | +9 | +9 | +45 | +4.5 | +2 | +4 | +1 | +3 |
| +10 | +10 | +10 | +50 | +5.0 | +3 | +5 | +1 | +3 |

Additional direct consequences per +1 aura are +1 carrying capacity, +1 percentage point to the CHA sell multiplier before its cap, +0.2 percentage points to the buy discount before its cap and +0.5% humanoid gold before its cap. CON HP/MP regeneration and all authored attribute-bound abilities also follow their existing formulas. No inactive defense helper is activated.

For an otherwise unequipped level-1 Warrior with CON/INT 10, +10 changes Max HP 34→44 (+29%), Max CP 50→60 (+20%) and Max MP 150→200 (+33%), before offensive and regeneration effects. At level 42 with the same base attributes, the corresponding values are HP 239→249 (+4%), CP 214→224 (+5%) and MP 232→282 (+22%). Thus a veteran +10 aura is intentionally substantial for a new party member; it is not a cosmetically small bonus. The steep level 8–10 requirements and strongest-only rule are the approved containment, not a claim that +10 is combat-neutral.

## Display and lifecycle rules

- The party panel shows the active aura level, exact attribute bonus and the two characters providing it.
- Each character can inspect their own pair list, exact level, progress toward the next threshold and whether each pair currently satisfies the aura conditions.
- Level 0 relationships are shown as developing, not as active auras. No emoji.
- Bonds are permanent and cannot be dissolved or transferred. Mik confirmed on 2026-12-17 that ordinary soft deletion hides and deactivates a character's pairs but preserves their progress during the 30-day restoration window; restoration revives them, and only an authorized final character purge removes them. Changing class or account display name does not remove a pair.
- Ordinary combat log lines are not emitted for every pair award. A level-up for the current character's own pair may produce one concise reward line; the party aura change is visible in the party panel.

## Local implementation evidence — 2026-12-17

The implementation is complete locally but not installed. Five ordered SQL candidates live outside migration discovery:

1. `player-bonds-v1.sql`: private normalized pair/progression storage, accepted-claim snapshots and exactly-once pair awards, level-crossing batch events and owner-scoped pair reads.
2. `player-bonds-aura-v1.sql`: 30-second server-presence projection, immediate owner logout, deterministic claim projection and commit fence. The browser heartbeat is 10 seconds; this does not add a world heartbeat or a gameplay writer.
3. `player-bonds-resources-v1.sql`: strongest-aura additions in ordinary sync, derived sync and out-of-combat settlement. New maxima do not grant current resources; CON/WIS regeneration uses the aura without changing base formulas.
4. `player-bonds-lifecycle-v1.sql`: lifecycle child fences, soft-delete hiding/restoration and endpoint-aware final-purge removal.
5. `player-bonds-ui-v1.sql`: owner-only pair list, per-pair aura-condition status, active aura level and provider names.

The canonical TypeScript resolver composes the aura once from an unchanged no-Bond baseline, re-evaluates it after death/departure and emits the claimed fence for commit comparison. Browser prediction remains display-only. Generated Edge mirrors come from the same source. The party panel shows provider names, +N to every attribute, each own pair's exact level/progress and whether its conditions currently hold; it remains hidden if the backend presentation function is unavailable.

Local verification: 57 focused Bond/presence/no-emoji tests, 80 golden-master/roundtrip/prediction tests, 15 native progression tests, 12 native aura/resource/presentation tests and two native lifecycle tests pass. No multiplayer or hosted runtime claim follows from these checks.

## Approval and release boundaries

Mik approved the complete qualification, CHA curve, ten thresholds and automatic level-0 pair formation on 2026-12-15, in addition to the earlier online and different-account decisions. Local source implementation and tests are authorized. Cloud installation, matching Edge deployment, Mik's manual frontend publication and live acceptance still require their own scoped approvals. Install and verify the five SQL candidates in the order above before deploying the matching Combat2 Edge functions; only then is the frontend compatible for Mik's manual publication.

## Technical implementation outline

- New canonical pure TypeScript rule module for challenge weight, CHA rate, thresholds and strongest-only aura selection, with concrete tests for every threshold and feedback exclusion.
- Separate Player Bond pair and exactly-once pair-award storage with normalized character ordering. Never reuse the class-bond store. Browser reads are owner-scoped; writes occur only inside the accepted reward-claim transaction.
- Preserve accepted reward ids, exact fractional progress and replay identity. A pair award is keyed by normalized pair plus creature/spawn generation, not by whichever member's reward claim happens to commit first.
- Compute the aura from authoritative party/node/alive state in the engine and relevant resource synchronization paths. Browser prediction may display it but never commits attributes, progression or resources.
- Update Combat2 golden master and generated Edge mirrors from canonical source. Prepare guarded SQL locally outside migration discovery; SQL installation, Edge deployment and Mik's manual frontend publication remain separate authorized steps.
