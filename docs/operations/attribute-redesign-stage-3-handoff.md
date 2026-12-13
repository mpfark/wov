# ENG-ATTR-003 preparation handoff

## Reviewed source and scope

- Exact reviewed source commit: `f3be160494b51e334dd10ea5b6b1f9aca3ad3748`; initial request source `0a9c4175`. The intermediate source checkpoint `840aad381e48c0f3a158eda73eaa84aef8a03584` contains the canonical engine, mirrored workers, approved design, creation manifest v2 and numeric/golden tests. This reviewed descendant completes manual/copy, guarded SQL and respec preparation.
- Recorded `based_on_source_sha` ancestry was verified. `origin/main` was observed at `840aad381e48c0f3a158eda73eaa84aef8a03584`; no fetch/push, Cloud installation, types generation, Edge deployment or frontend publication was performed during this continuation.
- Scope intentionally changes class primary/growth, basic accuracy/damage, INT CP, CON MP and WIS learning. Preserves six selectable attributes, race bonuses, existing investments/progression, DEX AC/crit, WIS CP regeneration, CHA economy, ability identities/mechanics/costs/cooldowns/statuses/procs and one authoritative world heartbeat.
- Specification: Resources and attributes; Raw attributes; Combat resolution; Effects and stances; Progression and rewards; Rewards and unique items; Failure, diagnostics and verification. Roadmap ENG-ATTR-003, ENG-FAMILIARITY-001 and WOV-DIR-ATTR-001.

## Artifacts and local checks

| Artifact | Exact SHA-256 |
|---|---|
| `docs/operations/attribute-redesign-stage-3-cutover.sql` | `25cb98df8e5b988ccc252d6bbdc627cc2acbfa7861b9e0b7eed2482a723ea92f` |
| `docs/operations/attribute-redesign-stage-3-respec.sql` | `2f98a2767cf903ca7d24dd6c926104b35e3bf8cb3df09c347d3fa7f4c039a1cc` |
| `src/shared/combat/inventory/ability-publication-source.json` | `6d15bfff55aa44822ee52d9833467f0db01964d908c5ff7f64e016fc0dc19c7a` |
| `src/shared/combat/inventory/active-abilities.json` | `08daf1e4301de5bf2fe3146177ca4ca9352f328beee806bcd7db26a2ae0b4aaf` |

- 851 focused engine/formula/progression/catalog/creation/no-emoji tests passed. Final affected character/catalog/mirror/no-emoji run: 187 tests passed. Golden masters and generated Edge parity passed; expected numeric changes were reviewed, not accepted as gameplay balance proof.
- Exact cutover and respec candidate: 9 native PostgreSQL tests passed. Tests use seven byte-identical observed live function fixtures and the prior catalog, execute the candidate in an outer transaction, verify hash-drift rollback, class/ability/base/status equality, preserved character attributes/progression, clamp-only gear-aware resources, settlement, Force Shield, WIS −5/0/1/10/25 learning, low-level Family minimum, replay and private access.
- Campaign wrapper test uses a disclosed D4 dependency double for commit/replay/refusal; it is not independent verification of installed D4 runtime. Existing D4 authority remains unchanged. Native PostgreSQL 16 was used because system PostgreSQL lacks dict_snowball; no production workaround was introduced.
- Broader character/combat UI sweep: 598 passed, 5 failed in four existing presentation/diagnostic/retired-arena tests. These assert retired UI seams or precise creature HP. Their source assumptions already disagree with request-start source; unrelated code/tests were not changed. Final affected character tests all pass.
- Latest platform build entry after source changes: build OK. Signed-in browser at 1280×1800 opened Admin Manual and verified `40 + (level − 1) × 4 + max(INT, 0)`. No combat, resource writes, creation or respec was exercised in Cloud. Character panel/live balance and multiplayer acceptance remain unverified after cutover.

## CP and balance decisions

Max CP baseline is `40 + 4×(L−1) + INT`, versus old `30 + 3×(L−1) + INT + WIS`. Difference is `L + 9 − WIS`: at INT10/WIS10, L1/10/20/42 pools are 50/86/126/214. High-WIS low-level characters may have smaller capacity; level adds four CP per level without compulsory INT investment. WIS recovery, diminishing returns, milestones and four-second cadence are unchanged. INT classes naturally combine offense and capacity but still need WIS for recovery. Costs/reservations remain tactical and unchanged.

Eagle Eye combines the former equal DEX/WIS inputs into 0.25×DEX with cap1–5; Barrage uses DEX thresholds16/18; Grand Finale uses INT burst/crit edge; Envenom uses DEX proc/stack ceiling; Orbs/Ignite use INT; Force Shield separates CON pool and INT reformation. The approved before/after table documents all36 assignments and five statuses.

Familiarity keeps existing integer basis awards and Family minimum before WIS scaling. Remainders persist independently per character/Species/Family, with a 1e−12 integer-boundary representation tolerance to avoid losing exact rational totals. Existing experience, ranks, breadth and unlocks receive no retroactive change.

## Minimal hosted verification and ordered delivery

1. Fresh read-only inspection of only affected function definitions/ACLs, catalog before-images, config version1, character provenance and executed Drizzle prefix. Seven expected definition MD5s are pinned in fixtures/candidate. STOP on drift; do not silently rewrite reviewed bytes. `apply_crafting_xp` is a retired helper: no current source/Edge callers or installed SQL callers were found; active crafting delegates to canonical progression. Do not reactivate or patch a competing writer.
2. After Mik's separate SQL approval and a quiet gameplay window, install exact cutover using standard Lovable Drizzle. It owns the outer transaction and generated history/types; never replay historical migrations. Verify expected appended history, definitions, compatible catalog, unchanged character attributes/XP/investments, clamp-only current pools, remainder defaults and effective permissions. Six replaced functions retain their existing ownership/security/search_path/ACL; private Familiarity authority explicitly denies PUBLIC/anon/authenticated and grants service_role. Private backup has RLS and no player access.
3. After separate approval, install the cohort artifact only after verified cutover. It freezes all retained character IDs at that moment. A service-only wrapper verifies Overlord actor and calls the installed `admin_respec_award` with stable per-character request ID, one token, fixed reason and frozen actor per pending row. Existing safe lifecycle/provenance checks can defer dead/unsafe/deleted characters; retry never duplicates a completed grant, and no timer or attribute redistribution is added. Verify custom/inherited ACLs; no platform exception is assumed. An explicit authorized actor invocation is still required; installation alone grants no tokens.
4. After matching SQL verification and separate deployment approval, deploy only `combat2-tick` and `combat2-dispatch` with reviewed generated shared modules. Confirm function names against reviewed source at deployment. Maintain existing auth and scheduler; no new heartbeat or client writer. Browser prediction, server catalog and formulas must activate together, never mixed during fights.
5. Compatible frontend, including creation revision2, requires verified matching backend. Mik manually publishes. Do not publish this preparation early. Existing creation revision1 origins/replays remain immutable; new creation uses revision2.
6. Separately approved acceptance: bounded L1/10/20/42 class/Wayfarer scenarios, CP exhaustion/reservation/regen, gear/broken gear, Force Shield, death/respawn, two-node/shared-node multiplayer, Familiarity low/high WIS and actual optional respec. Current native/engine evidence does not substitute for hosted acceptance.

## Authorization, STOP and recovery

Authorized now: design, canonical source/catalog, regression tests, local native preparation and read-only affected Cloud evidence. Prohibited now: Cloud mutations, migration registration/types refresh, deployment and frontend publication. Next owner decision is scoped approval of the exact SQL artifacts and ordered backend release, with safe gameplay verification separately described. No attribute redistribution, bonds, familiarity combat bonuses or itemization redesign is included.

STOP on failed guards, source/hash drift, unexpected privileges, active-world incompatibility, uncertain transaction outcome or preservation differences. Keep before-images and immutable receipts/history; any forward correction needs new review. Do not rewind player data or restore retired writers.

Evidence recorded 2026-12-13T14:12:34Z. Source saved is distinct from installed, deployed and manually published state.
