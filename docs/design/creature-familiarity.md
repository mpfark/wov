# Creature Familiarity & Bestiary — first version

WOV-DIR-ATTR-001 stage 2, approved by Mik on 2026-12-13. This is the binding design for the first implementation. It adds durable post-victory knowledge progression while preserving combat formulas, the two-second heartbeat, attributes, items and bonds.

## Progression layers

- **Species Familiarity** belongs to the stable Species UUID. Display name, Variant, rank, level, area and Family do not split it. Hound therefore remains one Species across Beast and Undead.
- **Family Familiarity** belongs to the concrete creature's Family. A Beast Hound teaches Beast; an Undead Hound teaches Undead. Family mastery also requires breadth across Species encountered in that Family.
- NULL Species earns no Species progress and never joins an artificial Unknown species. A known Family can still earn Family progress. NULL Family earns no Family progress.
- Test Arena encounters and `ZZ_` test creatures never award permanent Familiarity.

The six ranks are **Unknown, Recognized, Familiar, Experienced, Expert, Mastered**. Rank 0 is the absence of a progress row; earned progress persists per character and survives death.

## Earning and participation

Familiarity uses the existing authoritative `node_reward_claim` boundary. A newly accepted ordinary-world victory claim awards every durably qualified participant independently. Existing damage, healing, absorb, debuff, buff, summon and revive qualifications are reused; last hit and presence at the killing blow are irrelevant. Test encounters do not reach the award.

One reward claim produces at most one Familiarity award. The ledger is unique on reward-claim UUID, while the existing reward claim remains unique per creature/spawn/character. Replays do not add experience, victories or log messages. There is no new timer, browser writer or combat resolver rule.

### Initial configurable values

Values live in `creature_familiarity_config`, so later balancing changes data rather than the storage or award architecture.

Species experience for a same- or higher-level ordinary victory:

| Rarity | Species XP | Family XP |
|---|---:|---:|
| regular | 4 | 2 |
| rare | 8 | 4 |
| boss | 16 | 8 |

Family XP is `max(1, floor(Species XP × 0.5))`. Higher-level creatures give no extra multiplier in this first version. When the character is above the creature, Species XP is multiplied before rounding down, with a minimum of 1:

| Character level minus creature level | Multiplier |
|---|---:|
| 3 or less | 1.0 |
| 4–7 | 0.5 |
| 8–10 | 0.25 |
| 11 or more | 0.1 |

Both Species and Family use cumulative thresholds **10 / 40 / 120 / 300 / 600** for Recognized / Familiar / Experienced / Expert / Mastered. A same-level regular creature therefore takes about 3 / 10 / 30 / 75 / 150 victories. Early recognition is quick; mastery is long-term progression rather than a separate activity.

## Family breadth

Family rank requires both its XP threshold and enough different Species at a supporting rank. Only Species with at least one victory in that concrete Family count toward breadth; their shared global Species rank supplies the supporting rank.

Let `N` be the number of classified Species currently authored in the Family. The required distinct-Species count is capped by `N`, so one-Species families remain completable.

| Family rank | Required Family XP | Distinct Species | Each Species at least |
|---|---:|---:|---|
| Recognized | 10 | min(1, N) | Recognized |
| Familiar | 40 | min(2, N) | Recognized |
| Experienced | 120 | min(3, N) | Familiar |
| Expert | 300 | min(4, N) | Experienced |
| Mastered | 600 | min(5, N) | Expert |

XP continues accumulating while breadth is incomplete; it is not discarded or capped. An unclassified Family has no authored Species breadth requirement, but still uses its XP thresholds.

## Knowledge unlocks

The compact creature row remains unchanged apart from making its name available as the existing inspect action. Exact current/max HP stays hidden from players at every rank; condition words remain the health presentation.

| Rank | Knowledge available in creature details / Bestiary |
|---|---|
| Unknown | Ordinary authored description and current condition words |
| Recognized | Family and Species identity |
| Familiar | Observed level range, victory count, Variant, aggression and humanoid behavior |
| Experienced | Authored non-HP combat characteristics such as AC and actual STR/DEX/CON values |
| Expert | Authored special attack label and targeting/cast/cooldown information, when present; no fabricated weaknesses |
| Mastered | Complete authored tactical detail from the same non-HP fields, with nothing invented when no special attack or resistance is authored |

There are no authored resistance/weakness fields in the current creature catalogue. The first UI therefore does not claim any. Boss specials are shown only from the concrete inspected creature's authored `boss_cast`; Species knowledge never invents a shared boss ability.

## Bestiary and rank messages

Bestiary is a character-owned journal containing only earned Species/Family rows and their observed metadata. It is not a complete world catalogue. It offers Species and Family views, current rank, progress to the next rank, victories and observed level range. The most recently observed concrete creature UUID is retained alongside its display name so duplicate names, ranks and levels cannot mix journal details. Family entries explain missing breadth without exposing undiscovered Species names.

Only a newly crossed rank creates a short structured `familiarity_rank_up` event. A batch trigger appends it to the same committed encounter batch as the victory and marks the award announced atomically. It neither creates another tick nor delays combat. Ordinary kills without a rank crossing produce no Familiarity log line.

## ENG-ATTR-003 WIS learning addendum

The first implementation above contained no WIS scaling. Mik's later ENG-ATTR-003 approval adds learning speed only: `W = max(effective WIS,0)` and multiplier `1 + W/(W+50)`. It has diminishing returns and no hard cap. Exact decimal learning XP is carried as a separate remainder per character and Species/Family row so small WIS investments retain value across victories; visible XP and thresholds remain integers.

The multiplier applies before integer XP settlement, after existing rarity/under-level basis and Family share. Existing progress starts with remainder zero and receives no retroactive bonus. Replay returns the original award/remainder transition. Ranks, unlocks, maximum, breadth, participation, exclusions, Bestiary and hidden exact HP are unchanged.

## Explicit exclusions and future direction

No damage/defense/proc bonus, Class Bond, Player Bond, item change or combat rebalance is included. Real Familiarity combat advantages remain an approved long-term direction whose concrete rules require a later decision. CP changes belong to ENG-ATTR-003's resource model, not this progression system.

Affected canonical sections: **Creatures, targeting and initiation**, **Combat resolution**, **Rewards and unique items**, and **Failure, diagnostics and verification**. Roadmap ID: **ENG-FAMILIARITY-001**. The one-authoritative-world-heartbeat decision and all combat formulas are preserved; this intentionally adds only post-victory persistent knowledge progression.
