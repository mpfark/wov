# Roadmap — WoV Classic Modernization

## Tab creature targeting — Mik 2026-12-23
- [x] Cycle living current-node creatures through the same local selector as row clicks, including peaceful idle nodes; no engagement, attack or queued-intent changes.
- [x] Preserve normal Tab focus in chat/forms/controls/dialogs and empty nodes; ignore held repeats.34 focused tests and isolated Chromium checks pass. Source only; Mik manually publishes.

## Directional travel feedback — Mik 2026-12-23
- [x] Show the traveled compass direction instead of repeated destination names; preserve party results, queued flee and teleport wording.
- [x] Verify input and map-click connection direction with39 focused tests and platform build OK. Presentation only; no hosted movement check or publication performed. Mik manually publishes.

## Creature Family/Species safeguards — Mik 2026-12-17
- [x] Filter editor Species by approved Family compatibility; clear incompatible choices and preserve shared Hound/Unclassified identities.
- [x] Prepare an exact SQL CHECK constraint outside migration discovery; 18 source tests plus no-emoji and five disposable PostgreSQL tests pass, including every approved and rejected pair.
- [x] Mik approved installation; managed0055 installed exact reviewed SQL and validated the constraint. All459 creature rows, security and prior history unchanged; five native proofs pass. No hosted invalid-save mutation or frontend publication performed.
- [x] Complete real-editor browser verification and delivery evidence; Mik publishes manually. Independent review Dragon identity collision corrected before installation; all native tests re-pass.

## Future combat salvage awards — Mik 2026-12-17
- [x] Install narrowly guarded0054 salvage grant inside the newly accepted reward claim; preserve replay/XP/gold/security, no historical recovery.
- [x] Refresh the material pouch and crafting consumers on personal committed salvage, include salvage in the single victory line;136focused tests, one targeted committed-line test and seven native PostgreSQL tests pass. Browser40->41/log check passes with intercepted responses, independent review clean. Frontend awaits Mik manual publication; no real hosted victory exercised.

## Consecutive creature combat log — Mik 2026-12-17
- [x] Correct reused-encounter entry identity, resume current-visit delivery, fence detached callbacks and preserve flee behavior.
- [x] Retain all final rounds before terminal detachment; 90 focused tests and isolated real-hook browser checks pass. No gameplay rules, SQL or Edge changes; actual hosted two-creature gameplay remains unverified and Mik publishes manually.

## Player Bonds — ENG-BONDS-001 approved local implementation, Mik 2026-12-15
- [x] Record owner direction and the approved ten-level design: +1 through +10 to all attributes, strongest-only whole-party aura, both partners online/alive/same party/node, different accounts, no daily cap and no separate resource bonus.
- [x] Mik approved thresholds 10/30/70/150/300/600/1,200/2,500/5,000/10,000, qualified-victory/lower-base-CHA progression, exact fractions, WIS/CHA feedback protection and automatic level-0 pair formation.
- [x] Mik confirmed 2026-12-17: 30-second server-presence lease plus immediate logout removal; provider death removes the aura before later actions in the same round; soft deletion preserves inactive Bonds until final purge.
- [x] Implement canonical pure Bond rules and 19 concrete tests for every threshold, challenge/CHA inputs, exact fractions, eligibility and strongest-only selection.
- [x] Prepare authoritative pair/award SQL in the existing reward-claim transaction, with owner-scoped reads, private writers and 15 native replay/concurrency/ACL tests; keep SQL outside migration discovery and do not install it.
- [x] Integrate authoritative aura projections, 30-second presence/logout behavior, combat/resource behavior and generated Edge mirrors; preserve committed authority and one heartbeat. Twelve native aura/resource/presentation tests pass; current resources never fill when capacity rises.
- [x] Integrate soft-delete invisibility/restoration and final-purge removal with lifecycle dependency fences and two native tests; pair endpoints are removed only by authorized final purge.
- [x] Add owner-scoped Bond inspection, provider names, per-pair condition status and active party-aura presentation with focused decoder/API tests; the panel stays hidden until its backend function exists.
- [x] Update golden master, handoff, hashes, project state and all affected tests; reviewed implementation commit e7a29f9cef81f55f0308252e2ab404785ee70183 and five exact SQL hashes are recorded. SQL installation, Edge deployment, Mik’s manual publication and multiplayer live acceptance remain separate approvals.

## Creature HP clock correction — ENG-ATTR-003 continuation, Mik 2026-12-14
- [x] Prepare an exact guarded forward artifact for accounting, maintenance and V3 Admin; sample time after coverage locks, reuse Admin settlement time for resets, retain finite/backward-cutoff guards and all installed privileges. Fourteen disposable PostgreSQL tests pass, including three observed blocking sessions and atomic rollback.
- [x] Mik approved this exact artifact at09:13UTC; installed0053 once, verified exact source/generated/ledger hashes, unchanged six data fingerprints/ACLs/prior53-row history prefix and correct three bodies.147 focused source tests pass. No Edge/frontend change is required.
- [x] Two corrected player checks pass: active Wolf departure, active-fight reload with fresh visit log/new round and departure, living return to start. Restored asleep/maintenance/three original daily jobs/zero claims;228 source plus14 native tests pass. Multiplayer is accepted untested, not claimed verified. Suitable class/high-level/gear checks and the other-admin respec remain owner-dependent limitations, separate from this completed correction.

## ENG-ATTR-003 bounded live acceptance — Mik 2026-12-14
- [x] Verify ordinary movement and active Wolf departure through the player screen; correct premature-wake/tablet-pad assumptions in the test, not game logic. Different authored nodes share the Hearthvale Square name, while descriptions/connections update correctly.
- [x] Natural Rat victory yields one “You killed Rat and gained 9 XP.” line; completed-fight reload/reentry stays fresh. Verify the exact WIS9 award and carried fractions. Return character to start and restore asleep/maintenance/original three daily jobs/zero live claims.
- [x] 211 selected source regressions and three isolated PostgreSQL clock tests pass; record evidence in docs/operations/attribute-redesign-live-acceptance-2026-12-14.md. The older-transaction/newer-commit backward-cutoff failure is locally reproduced with actual helpers; guard retained, no speculative Cloud repair.
- [x] Approved forward clock correction installed0053 across accounting, maintenance and V3 Admin;14 native tests and two corrected player checks pass, including active-fight reload. Historical live competitor remains unknown. Mik publicationfe8510a4 confirmed09:08:18UTC; no further publication needed for SQL-only correction. Multiplayer is accepted untested; class/high-level/rank-up/live gear and other-admin self-respec remain separately recorded limitations.


## Creature death and reward line — Mik 2026-12-14
- [x] Merge creature death and the current character's actual reward into one polished line: killing blow says “You killed … and gained …”; other participants say “… died, you gain …”. Omit zero/missing reward parts and suppress only the matching duplicate rows, including predicted rounds.
- [x] Cover killer/non-killer, XP/gold/optional-renown combinations and predicted rounds; 90 focused tests pass with the known unrelated static creatureHpOverrides expectation still failing, TypeScript/no-emoji pass, and the real browser component renders both exact gold lines without page errors. Current Combat2 supplies XP/gold, not renown; no payout, combat-resolution, ownership or heartbeat rule changes. Specification sections: Engine principles and authority; Progression and rewards; Failure, diagnostics and verification. Related ENG-RT-001 presentation is preserved.

## Creature condition text at name size — Mik 2026-12-13
- [x] Show the creature health description at the same font size as the creature name; no other roster, targeting or engine rule changes.
- [x] 11 focused roster tests pass, including a real-component assertion that condition text and name share the same size. Frontend only; Mik manually publishes frontend.

## One polished creature reward line — Mik 2026-12-13
- [x] Combine own committed XP/gold events and the matching reward claim into one line; remove killing-blow wording without changing payouts or other recipients' lines.
- [x] Give the combined line a restrained gold reward treatment; 91 focused tests, typecheck and real-component browser rendering pass. Frontend only; no live combat or engine rule changes.

## Fresh event/combat log on each game visit — Mik 2026-12-13
- [x] Start each mounted game visit at the latest committed combat round; do not restore earlier combat rounds or reward lines.
- [x] Keep newly arriving events for the current visit only, with reload/browser close/crash discarding the in-memory log; 89 focused tests and typecheck pass, and authenticated entry shows a fresh log. No gameplay or server-delivery rule changes; active-fight reload remains live-unverified.

## Equipment durability feedback — Mik 2026-12-13
- [x] Replace routine durability-loss log lines with one brief red pulse on the exact equipped item; retain the distinct break warning.
- [x] Verify committed-event routing, repeated hits on one item, 18 focused tests and isolated real-component browser presentation without changing durability rules. No live combat opened; Mik manually publishes frontend.

## Attribute Redesign stage 3 — approved implementation, Mik 2026-12-13
- [x] Review current engine, composed abilities, class configuration and affected live resource definitions without changing gameplay.
- [x] Write and review the before/after proposal covering CP, class scaling, defensive exceptions, WIS learning, progression/provenance and all 36 class abilities plus five statuses.
- [x] Mik approved ENG-ATTR-003 with revisions: INT Max CP, WIS CP regen and diminishing-return learning, DEX AC/crit, CON MP, Wayfarer highest STR/DEX/INT, preserved progression and no broad respec.
- [x] Update canonical documentation and implement class/resource/combat rules with focused numeric, golden-master and mirror tests.
- [x] Rebind and calibrate the composed 36-ability/five-status catalog without changing identities, mechanics, costs, cooldowns, statuses or procs.
- [x] Document CP balance and prepare guarded forward SQL/native tests; no Cloud installation or deployment before separate approval.
- [x] Prepare exactly one additional respec token per existing character through the existing provenance-safe authority; never auto-rewrite attributes or refund undocumented growth.

- [x] Mik authorized the next Cloud inspection and original SQL cutover; inspection found healthy Cloud, asleep/maintenance, zero live claims/fighting players, matching seven functions and 50 executed migrations.
- [x] Original SQL stopped on a Grand Finale before-image mismatch; verified rollback, unchanged character/inventory fingerprints and no appended migration.
- [x] Compare all 36 abilities/28 bases, prepare separately hashed hosted-catalog correction and rehearse it: nine native tests pass; original reviewed artifact remains unchanged.
- [x] Install approved hosted-catalog correction (0050); verify exact bytes, seven definitions, 36 abilities/28 bases, all eight resource formulas and preserved progression. Install separately approved private-backup ACL correction (0051).
- [x] Deploy only the existing combat2-tick-once/combat2-dispatch-once after verified SQL; both GET405 and invalid-auth POST401 verified; 189 focused parity/golden tests pass.
- [x] Install reviewed cohort (0052), verify private ACLs; Mik approved existing Steward award action20:35UTC; seven committed grants and stable-ID replays verified and reconciled to cohort.
- [x] Bounded live combat after Mik test-window approval: Latencyprobe vs Wolf, four committed rounds1751–1754 at1.795–2.182s intervals; death, player-facing respawn and resource caps verified. Restored asleep/maintenance/no combat scheduler at20:44:28UTC.
- [ ] One transition respec remains pending: Latencyprobe belongs to the acting Steward; installed self_reward_denied must be handled by another authorized administrator, never bypassed.
- [ ] Full release acceptance: multiplayer/high-level/class-ability/WIS victory paths and smooth player combat display remain unverified; test exposed transient location display and one backward-cutoff departure refusal. Mik manually publishes compatible frontend.

## Whole-row creature targeting — Mik 2026-12-13
- [x] Make the entire creature row select the target; preserve independent Attack/Inspect controls and dead-creature restrictions.
- [x] Verify focused UI tests and signed-in browser clicks on empty row space plus Enter; no attack submitted, character returned to starting node.

## Combat start blocked by empty gem arrays — Mik 2026-12-13
- [x] Reproduce snapshot rejection from Calikon's Worn Circlet; verify correcting only the empty gem representation passes strict decoding.
- [x] Correct the one affected inventory row after Mik's scoped approval; preserve equipment and combat fences.
- [x] Correct pickup's empty-gem expression after separate approval; preserve ownership, uniqueness and all nonempty gem data (0049).
- [x] Run regressions and verify authoritative rounds in the running game; record scoped evidence and handoff (15 contract tests, six native tests; Wolf defeated at tick1750,27XP; browser Peaceful readback).

## Creature Familiarity & Bestiary — Mik 2026-12-13
- [x] Document the approved six ranks, configurable earning values and knowledge unlocks without changing combat, WIS, bonds or items.
- [x] Add durable per-character Species/Family progression with exactly-once victory awards for meaningful damage, healing or support; exclude test encounters and preserve all existing progression.
- [x] Add a personal Bestiary and unlocked creature details while keeping the compact creature row and hidden exact HP.
- [x] Test progression, participation, replay and UI; install the database change and verify a bounded real fight (0043–0048; no worker change required).
- [x] Update engine rules/roadmap and operational evidence; leave frontend publication to Mik.

## Creature Identity & Naming — Mik 2026-12-13
- [x] Verify name/identity dependencies and preserve existing Familiarity/progression (no executable Creature Familiarity existed).
- [x] Add stable Family, Species and optional Variant identities; apply approved V3 names by creature ID with a reversible change record (0041–0042).
- [x] Make display name, Family, Species and Variant editable in creature administration; unchanged rewards no longer trigger a separate write.
- [x] Run 46 focused tests, typecheck and authenticated browser save/readback on a temporary row; verify hosted data/access, clean up and update documentation. Awaiting Mik's manual frontend publication.


## Ability editor completion — Mik 2026-11-15
- [x] Direct creation from the selected base; open the saved draft automatically (persistence test passes).
- [x] Front-page level-10 / attribute-14 magnitude preview using canonical formulas.
- [x] Canonical editor examples, 68 focused tests and authenticated desktop/mobile preview verification.
- [ ] Hosted create/readback: existing abilities RLS refuses requester Steward session; needs separately scoped permission review, no bypass.

## Live combat latency — Mik 2026-11-14
- [x] Remove non-gameplay database waits and reuse worker HTTP connections; preserve two-second cadence.
- [x] Test and deploy both combat workers; measure live phase timings against the 150ms target (127 tests; ten rounds, 113–537ms, median203ms, no skipped rounds).
- [ ] Every round under150ms: blocked by measured hosted claim/commit transport variation; direct database pool credentials are unavailable in Lovable Cloud. No gameplay shortcuts or extra timers introduced.
- [ ] Remove disposable Latencyprobe: normal lifecycle deletion refused; left alive16/16HP at Hearthvale, no guard bypass.
Plan: .lovable/plan/wov-classic-architectural-modernization-plan-2026-11-09.md

- [x] Phase 0a: repository-based inventory draft (docs/architecture/modernization-phase0-inventory.md)
- [x] Phase 0b: dependency check done — 23 unreachable functions marked DEPRECATED (0032); tables and other functions still live (docs/architecture/modernization-phase0b-dependency-check.md)
- [x] Decisions 1–3 approved by Mik (2026-11-09)
- [x] Phase 1a: golden master — 37 class abilities x 4 seeds + basic attack + catalog rejections recorded
- [x] Phase 1b: all 37 abilities resolve (targets/shield fixed); 8-round fights per class with DoTs/auras recorded
- [x] Phase 1c: same golden master runs on the Edge worker copy — identical output (46/46)
- [x] Phase 0c: static reachability map (docs/architecture/modernization-unreachable-files.md)
- [ ] Phase 1d: golden scenarios for fixed-reservation stances, shared creature statuses, boss windups (the known mirror differences)
- [x] Decide: deploy newer tested combat source to Edge — approved by Mik (2026-11-10)
- [x] Synchronize Combat2 mirror, run focused combat/worker tests, deploy only both Combat2 workers, record refusals and release evidence (613 tests; live GET405/POST401)
- [ ] Phases 2–8 per plan

- [x] Phase 2a: engine entry point `src/shared/combat2/engine.ts` (step / applyTick / advance); golden fights now run through it (2026-11-10). Worker copy generated, not deployed.
- [x] Phase 2b: live workers switched to engine.step and deployed (2026-11-10); GET 405, unsigned POST 401.
- [x] Live full-fight check (2026-11-10): Proving Ground arena, F10-Leader vs low creature, 7 rounds committed by new engine, encounter ended (character died, creature 80->71). World closed: maintenance, asleep, scheduler off.
- [x] Phase 2c (2026-11-10): combat formulas moved into `src/shared/combat2/rules/`; old formula/Combat1 paths are re-export shims; workers import only engine files (+ status contract), enforced by edge-mirror test. Workers redeployed.

- [x] Phase 2d: move authored status rules and catalog preparation into the engine; enforce complete worker dependency isolation, test, deploy both workers and record evidence (Mik 2026-11-10).
- [x] Phase 3a source: engine-owned player action bar, ability/stance presentation registry, admin engine workspace and live-session inspector; server authority preserved, 211 tests pass, build OK. No SQL/Edge release or frontend publication.
- [x] Phase 3a admin acceptance: Mik's verified account granted Steward; authenticated engine workspace and configured ability screen opened. Manual publication remains Mik's action.
- [x] Phase 3a bounded player/live fight acceptance: 0033 repairs enrolled admin reset/relocation; authenticated tester enters engine screen, automatic fight ends after six rounds with death. Tester restored16/16HP at staging; world asleep/maintenance, scheduler off. Classless tester does not verify class-ability loadout gameplay.
- [x] Phase 3b source/admin acceptance: engine-owned creature targeting and spellbook, unified admin entry points and mobile ability editing; 132 tests pass, authenticated desktop/mobile admin navigation verified without saving configuration. Build OK; player live acceptance remains the Phase 3a blocker above, not claimed.
- [x] Engine integration: guarded arena-admin recovery installed, player entry repaired and tested, isolated full fight completed, tester and safe world controls restored. 140 source tests plus eight native trigger cases pass; publication remains Mik's.

- [x] ENG-MODERNIZE-005: alternative combat presentation retired; engine controls tested; real-world Sharp-Tooth Rat fight ended tick12; reconnect respawn repaired and verified16/16HP Hearthvale. World asleep/maintenance/scheduler off.126 tests pass; no publication.

## ENG-ATTR-002 Formler med attributten direkte
- [x] Ny formeltabel godkendt af Mik (docs/design/attribute-formulas-eng-attr-002.md)
- [x] Kampregler, abilities (database + reservedata), databasens egne formler og skærme
- [x] Tests og golden master genereret
- [ ] Udrul kampserveren og spil testkampe
- [ ] Balancejustering efter testkampe (Mik)

## ENG-ATTR-001 Attributes i stedet for modifiers
- [x] Fase 1: formeltabel (docs/design/attribute-formulas-eng-attr-001.md)
- [x] Godkendt af Mik
- [x] Motorregler, skærme og tests (ability-formler beholder koefficienter; stat-led bruger nu attribute-bonus)
- [ ] Udrul kampserveren (venter på Miks godkendelse) og live testkamp
