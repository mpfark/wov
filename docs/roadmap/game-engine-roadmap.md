# Wayfarers of Varneth — Engine Roadmap

This is the canonical backlog for engine authority, correctness and stabilization. Rules live in the [engine specification](../design/game-engine.md); installation and verification evidence lives in [project state](../operations/project-state.md). Status vocabulary: `decision_needed`, `planned`, `ready`, `in_progress`, `implemented_source`, `installed`, `live_verification_pending`, `live_verified`, `blocked`, `deferred`.

Current E/F rollout (2026-10-22): owner and published Lovable reports confirm 0028 installed, matching frontend manually published and first Join/Allocation/Respec enabled; Switching/Renown remain refused. See [activation evidence and separate ability/teleport follow-up](../operations/templar-ability-and-admin-test-teleport.md). Residual caller isolation was explicitly accepted for controlled testing, not proven; earlier preparation-only reports remain historical. No activation/control change by this task.

## Current execution sequence — owner agreed 2026-10-22

[Status reconciliation and evidence](../operations/roadmap-status-reconciliation-2026-10-22.md): selective first Class Join/Allocation/Respec → focused gameplay integration evidence → equipment/resource coherence → remaining crafting/gem/admin acceptance → deferred authority/content. Existing IDs and priority numbers remain; this is the current execution sequence, not implementation/activation authorization. Class Switching/Renown stay deferred. Historical checkpoint paragraphs below retain their dated scope; later project-state evidence governs current rollout.

## Now — engine stabilization

### ENG-RT-001 — Realtime-first combat play with async server validation

- **Engine area / status:** combat delivery and authority; steps 1–2 `implemented_source` (step 2 workers deployed 2026-12-01), steps 3–5 `planned`.
- **Outcome:** combat feels like a steady MUD heartbeat regardless of server or network jitter. Owner direction (Mik, 2026-12-01): play in the realtime layer and validate against the server continuously; a lighter trust model is accepted.
- **Steps:** (1) steady 2-second presentation pacing of committed rounds in the browser (`src/features/combat2/round-pacer.ts`) — done, no authority change; (2) client-side round simulation with `engine.ts` from a client-readable node snapshot; (3) async batched commit RPC with round idempotency keys and sanity bounds; (4) node broadcast of rounds between same-node players with Presence-elected node host for shared creatures; (5) retire the waiting server tick path for display, keep the database snapshot as recovery authority.
- **Specification sections:** One authoritative world heartbeat. Step 1 preserves it. Mik authorized changing it on 2026-12-01: step 2 adds browser prediction of the next round from a participant-readable post-commit snapshot (`combat2_prediction_snapshots`, migration 0039, `useCombat2Prediction.ts`); the server heartbeat stays the only writer and replaces each prediction. Steps 3–5 still need their own specification text.
- **Verification / release:** pacer unit tests and delivery-session test; live feel check pending. Frontend publication remains Mik's manual action.

### ENG-ABILITY-EDITOR-001 — Simple base-to-specific authoring

- **Engine area / status:** admin ability presentation; `implemented_source`.
- **Outcome:** direct creation from a selected base opens the saved specific draft; front-page level-10 / attribute-14 reference uses canonical role binding, dice and scaling; existing optional Status Application and advanced formulas remain available.
- **Specification sections:** Effects and stances — Ability editor examples. Formula ownership, combat rules, CP costs, class assignment and the single two-second heartbeat are preserved; no catalogue rebalance or backend release.
- **Verification / release:** numeric reference and creation tests, authenticated editor checks; exact evidence in project state. Frontend publication remains Mik's manual action.

### ENG-MODERNIZE-005 — Retire alternative combat screens

- **Engine area / status:** combat presentation and reconnect recovery; `implemented_source`.
- **Outcome:** all node creature screens use engine roster; pending abilities, active attack target, commit timing and reservations read Combat2; alternative legacy death/timing screens removed and audit entry delegates to engine workspace. Owner-read dead HP enables existing respawn after reconnect without an encounter snapshot, preserving arena exclusion.
- **Verification:** engine command/recovery and node integration tests; ordinary-world walk, natural fight through terminal death, normal respawn and safe shutdown. Exact installed/runtime evidence in project state.
- **Preserved / remaining:** rules, one heartbeat, database, workers, stored history and shared-domain orchestration unchanged. No generic-command migration, class-ability/multiplayer acceptance, broad legacy directory/table deletion or automatic publication claimed.
- **Specification sections:** Engine principles and authority; Character ownership and lifecycle; Creatures, targeting and initiation; Failure, diagnostics and verification. Rules preserved.

### ENG-MODERNIZE-004 — Player entry and arena recovery integration

- **Engine area / status:** player entry and bounded arena-admin recovery; `implemented_source`.
- **Outcome:** declarative unselected-player redirect; generation-fenced preparation with refusal/retry; enrolled other-owner arena relocation/reset through existing admin authority; dead-player attack controls fenced.
- **Verification:** mounted route tests, real disposable PostgreSQL guard cases, authenticated reset/relocation and full arena-fight observation. Installed/runtime details belong in project state.
- **Preserved / remaining:** all formulas, heartbeat, ordinary ownership and stored player data preserved; legacy controller removal and generic-command migration remain separate work, not implied complete.
- **Specification sections:** Engine principles and authority; Character ownership and lifecycle; Failure, diagnostics and verification. Rules preserved.

### ENG-MODERNIZE-003 — Engine-owned admin and player screens

- **Engine area / status:** frontend composition; `implemented_source`.
- **Outcome:** engine-owned player action bar, creature targeting/effects/telegraphs and spellbook with shared ability/loadout/stance/CP presentation registries; admin Game Engine workspace reuses installed arena and configured authoring screens through all existing entry points; compact ability editing retains base/ability/configuration navigation. Active player inspector reads accepted session projections instead of legacy timing. The old Combat Audit navigation opens the engine workspace without legacy trace RPCs.
- **Verification:** command/readiness/stance/registry identity tests, existing player integration and arena API tests, recorded-fight preservation; publication and hosted gameplay evidence remain separate in project state.
- **Preserved / remaining:** all combat rules, heartbeat, ownership, bootstrap fallback, loadout RPCs, backend and configuration unchanged. Remaining fenced legacy hooks, general production audit API, prose/manual integration (ENG-ADMIN-001/ENG-MANUAL-001) and generic command migration remain later work.
- **Specification sections:** Engine principles and authority; Creatures, targeting and initiation; Effects and stances; Failure, diagnostics and verification. All rules preserved.

### ENG-MODERNIZE-002 — Engine-owned combat worker rules

- **Engine area / status:** combat worker consolidation; `implemented_source`.
- **Outcome:** authored status contract and player/boss catalog preparation join the canonical engine; worker transport imports the engine entry point, with no external combat-policy dependency in the full deployment graph.
- **Verification:** recorded fights, catalog refusal preservation, worker claim/commit tests and exact generated-module parity; operational deployment evidence belongs in project state.
- **Preserved / remaining:** no balance, heartbeat, SQL, progression/lifecycle authority, configuration or frontend change. Database rule migration and the generic command pipeline remain later phases; this does not close them.
- **Specification sections:** Engine principles and authority; Combat resolution; Effects and stances. All rules preserved.

Owner-approved bounded test support: [WOV-IDEA-025 scoped test teleport candidate](../operations/idea-025-test-teleport-handoff.md), `implemented_source`, review branch only. Existing gameplay login and private UUID approvals; no general teleport unlock, progression-control change or hosted activation. SQL/parity/enrollment → matching admin-users → Mik manual Publish remain separate gates. This reuses025/ADM-015 and does not replace the execution sequence or close material-grant acceptance.

### ENG-COMBAT-HIT-001 — Creature grazing hits

- **Engine area / status / priority:** Combat2 direct creature attacks; `implemented_source`; normal.
- **Approved change:** margins -5 through -1 graze for floor(25% of normal magnitude after outgoing reduction), without a cap or minimum damage. Natural 1 misses; natural 20 always lands with existing critical suppression and 1.25x critical damage. Other landed hits retain full normal magnitude.
- **Coverage:** ordinary attacks, supported opportunities, instant direct abilities and boss primary/secondary casts through `applyCreatureDamage`. Existing RNG, evasion, mitigation, ward accounting, reactive restrictions and reward ownership remain intact; movement and opportunity generation are unchanged. Player hit mechanics and balance formulas are unchanged.
- **Contact decision:** Holy Shield reacts to non-evaded landed contact, including grazing and fully prevented hits. Future Frost Armor follows that policy; no Frost Armor implementation. Positive-HP-damage triggers remain distinct.
- **Evidence / remaining gates:** focused resolver, defenses, presentation, formula and server regression suites; [local handoff](../operations/combat-hit-001-grazing-handoff.md). Matching Edge deployment, Mik's manual frontend publication and bounded live verification require separate authorization. No schema or Cloud changes in this task.
- **Specification sections:** Combat resolution; Effects and stances. This intentionally changes only the approved creature grazing/contact rules.

### ENG-ABILITY-001 — Ability publication and semantic parity

- **Engine area / status:** ability authority; `implemented_source`.
- **Outcome:** publish configured abilities through shared composition and validated assignment overrides; retain ratio precision and consume authored next-hit effects. Preserve resource formulas, costs, unlocks and percentage stance lifecycle.
- **Evidence:** [publication contract](../design/ability-publication-and-semantics.md), deterministic generated source/Edge catalogues and seven-class regression coverage. Fresh read-only configured export replaces the reconstruction, with classified differences and eight-stance source-SQL parity. No deployment.
- **Remaining gates:** installed SQL/bundle parity; synchronization of the approved local numeric/presentation edits to configured authoring before release; deferred Rend initial weapon-hit balance formula; separate review/publication/deployment. Battle Cry chance reduction, no Grand Finale die and Consecrate node scope are decided and implemented locally.
- **Specification sections:** Effects and stances; One authoritative world heartbeat; Resources and attributes. No CP-economy redesign.

### ENG-ABILITY-WIZARD-001 — Wizard role redesign

- **Engine area / status:** Wizard ability design; `planned` implementation, mechanics agreed in ENG-ABILITY-WIZARD-001B. No new priority or execution-sequence promotion; implementation is not started or authorized by the documentation task.
- **Approved target:** [five role pairs and contracts](../design/wizard-redesign.md): fixed Wizard stance CP, shared Fireball/Orbs caster-owned Ignite, shared Chilled, Conflagrate consumes only on landed hit, direct-only Surge, Focus/Overload CP and Frost Armor/Weakened. Current runtime and all other-class rules remain unchanged.
- **001D local checkpoint2026-10-27:** Fire foundation prepared in canonical Combat2 source behind explicit authored policies, selected only by test fixtures. Shared Fireball/Orbs owned-stack identity, WIS damage/duration, soft Orb magnitude and landed-only consumption are locally tested. Production catalogue/authoring, SQL, CP prices/reservations and Edge mirrors remain unchanged; parent release status stays planned. Not deploy-ready; no activation, commit/push or Cloud action. Operational test evidence is in project state; no priority/dependency or ENG-BALANCE-001 change.
- **001E local checkpoint2026-10-27:** shared Chilled, non-consuming Grasp and Armor/Weakened prepared behind explicit authored opt-in; local fixtures only. Later direct hits in a tick see shared working state. Direct ordinary/opportunity/instant/telegraphed primary/secondary paths covered; generic character-targeted effect-pulse outgoing reduction remains a bounded F/G acceptance gap. Production catalogue, SQL/persistent stance/CP contracts, UI and Edge mirrors unchanged; no activation/release or other-class/default policy change. Test evidence in project state; parent status/priority/dependencies and deferred attribute work unchanged.
- **001F local checkpoint2026-10-27:** [Arcane/CP foundation and exact integration gates](../operations/wizard-001F-local-foundation.md): authored Focus and automatic Overload, typed extra_cp and fixed reservation claim projection; Surge and SQL-owned ward retained. Only local fixtures opt in; percentage defaults and production catalogue/SQL/UI/Edge mirrors unchanged. SQL mode/storage/preflight/claim/commit/lifecycle/Arena and publication remain gated; no deploy readiness or parent release closure. Weakened generic effect-pulse gap remains OPEN. Existing priorities/dependencies and deferred attributes preserved.
- **001G3A local checkpoint2026-10-27:** [effect source identity](../operations/wizard-001G3A-effect-source-identity.md) prepares immutable definition/instance/generation capture and strict optional decoding. Owner approves current modifiers only from the original living source life; after death/removal baseline pulses continue without new source modifiers, with no replacement-spawn fallback. This rule is documented, not a pulse-damage implementation. Producer/persistence and Weakened coverage remain OPEN; no SQL, catalogue, Edge or UI changes. Existing priorities/dependencies preserved.
- **Dependencies:** existing ENG-ABILITY-001 publication, ENG-STANCE-001/002 character ownership/availability, ENG-COMBAT-HIT-001 contact semantics and matching SQL/config/worker parity. Deferred ENG-BALANCE-001 attribute research is not a prerequisite; retain existing modifiers/soft profiles.
- **Approved implementation baseline (owner2026-10-27):** [001B paired correction](../operations/wizard-001B-balance.md), landed-only consumption, existing damage-soft profile for direct Orbs, existing WIS-based Ignite duration30–45s and corrected001B coefficients. Later tuning must be based on tests/gameplay. No remaining Orb/duration/calibration decision; implementation and release gates remain.
- **Acceptance / release gates:** design's32 loadouts, caster/shared ownership, hit/miss/grazing, CP/ward lifecycle, defensive contact and other-class regression requirements; separate local implementation instruction, commit/push approval, SQL/config verification, matching Edge deployment and Mik manual Publish/live acceptance. No runtime/catalogue/SQL artifact changed by001B.
- **Specification sections:** Resources and attributes; Combat resolution; Effects and stances; Character ownership and lifecycle; Failure, diagnostics and verification. Approved future Wizard rule changes only; world heartbeat and current shared attribute math preserved.

### ENG-COMBAT-003 — Present-fighter equipment fencing

- **Engine area / status / priority:** combat snapshot/commit; `implemented_source`; 1.
- **Problem or decision:** installed claims include current equipment for absent historical fighters while commit requires every fenced owner to be present, causing permanent `stale_equipment` refusals after equipped fighters depart.
- **Intended outcome:** project and derive equipment only for fighters present at the frozen claim boundary; retain the complete fence for any such fighter who later dies or departs in the same resolution; preserve historical participation, frozen offscreen effects and qualified rewards.
- **Dependencies:** install `20261001100000_combat2_present_equipment_fencing.sql`, regenerate official types only if the installed tool reports a type-surface change, deploy every proven Edge consumer of the regenerated resolver mirror, then perform bounded live recovery checks.
- **Evidence/current state:** Lovable's read-only investigation reports node `f974068d-c8e6-4224-a3c9-d7b066ae1b8d` / encounter `ca32f2fb-7d4c-4504-b889-ef5cd0e3d8c8` stuck at tick 48 plus the same symptom at node prefixes `f45a8b21` and `f7c5881a`. Source correction and focused tests are authored; no Cloud action or manual repair occurred.
- **Acceptance criteria:** rollback-only full migration compilation; installed claim projection/owner/security/search-path/ACL and wrapper-chain inspection; changed/forged/omitted present equipment still refuses; absent equipment no longer fences; normal processing recovers all three reported nodes without manual row repair; exactly-once tick/durability/resource/reward evidence; Test Arena parity.
- **Specification sections:** Combat resolution; Movement and party movement; Failure, diagnostics and verification.

### ENG-MOVE-001 — Immediate serialized Combat2 departure

- **Engine area / status / priority:** movement/concurrency; `live_verification_pending`; 1.
- **Problem or decision:** approved semantics require ordinary combat departure to resolve immediately without an exit attack or any combat tick.
- **Intended outcome:** one synchronous authoritative transition serialized with encounter processing: departure-first excludes the fighter from the next tick; tick-first commits then a surviving fighter departs; MP, relocation and non-damage cleanup occur exactly once.
- **Dependencies:** bounded solo/party race and live verification.
- **WOV-IDEA-034 source follow-up2026-10-23:** [city/personal-party teleport correction and handoff](../operations/idea-034-player-teleport-handoff.md), `implemented_source` for the bounded repair only. Same RPC/receipt,0024 early coverage, discovery authority and account-scoped replay; owner retains22/regional CP pricing. Owner approved reusable personal off-point marks and logout/20-minute inactivity expiry; local session-bound candidate and tests prepared. Fresh Auth parity and live acceptance remain required;034 stays IN PROGRESS. SQL then Mik manual Publish, no Edge deployment; installed parity/live acceptance outstanding.025 and normal adjacent movement/progression controls unchanged.
- **Evidence/current state:** repository migration SHA-256 `11b2778…77fdb` is recorded installed once as ledger version `20260929093442`; the exact Git artifact is retained separately. Installed-definition/grant/lock-order inspection passed. Mik reports the first frontend reconciliation published and confirms minimap movement is immediate and error-free. Source tracing found the remaining keyboard-only lag in an obsolete 500 ms browser cooldown, introduced historically only to prevent spam; it did not delay the first RPC but discarded a prompt next key press after an already completed move. The latest frontend correction removes that timer, rejects native held-key repeats and retains the shared authoritative single-flight lifecycle. It awaits Mik's manual publication. Keyboard, coordinated party movement, multiplayer races and the latest presentation corrections remain live-unverified. Server movement remains request-transaction work; destination-less `combat_flee` fails closed.
- **Acceptance criteria:** executable departure-first/tick-first concurrency tests; replay/conflict/death/MP/destination/solo-party/encounter-end races; follower-first/leader-last; remaining participants continue; no duplicate event, charge, relocation, release, cleanup or completion; no catch-up burst; installed and bounded live verification.
- **Specification sections:** One authoritative world heartbeat; Movement and party movement; Combat resolution.

### ENG-COMBAT-001 — Targeting and combat-initiation audit

- **Engine area / status / priority:** targeting; `implemented_source`; 1.
- **Problem or decision:** selected, queued, engaged and dead targets and first-action timing are not yet proven as one coherent contract; intermittent delay remains operator-reported.
- **Intended outcome:** one documented, stale-fenced initiation flow with expected heartbeat latency and multiplayer first-hit order.
- **Dependencies:** bounded diagnostics and preserved live evidence.
- **Evidence/current state:** repository audit and matrix are recorded in `docs/design/combat2-targeting-initiation-audit.md`; Basic Attack engagement, target freezing/retargeting, action-slot ownership and resolver CP validation were source-proven. Spendable-CP client and public-RPC preflight corrections are authored but not installed/published. Exact live initiation timing remains unmeasured.
- **Acceptance criteria:** trace UI → RPC → entry/intent → heartbeat → presentation; answer every open question in the targeting section; focused source/installed/live evidence; no legacy fallback.
- **Specification sections:** Creatures, targeting and initiation; One authoritative world heartbeat.

### ENG-COMBAT-002 — Authoritative arrival and generic hostile first action

- **Focused integration follow-up2026-10-23:** [evening checklist and local evidence](../operations/gameplay-evening-test-checklist.md). One frontend source correction fences creature HP/alive overlays by spawn generation so an old dead projection cannot hide a new respawn. Two regressions reproduced before correction; existing same-generation/target/resource behavior retained. No SQL/Edge dependency or live incident-root-cause claim. Owner review/merge/manual Publish and checklist acceptance remain; all historical observations/limitations preserved.

Current bounded follow-up: [hostile ability idle-readiness correction](../operations/templar-ability-and-admin-test-teleport.md) locally permits first enemy intention from healthy idle/peaceful no_engagement through the existing authoritative RPC; active/gap/movement/ownership and ability gates remain. Shared source bug, not proven Templar-specific or caused by progression activation. Frontend-only, pending merge/manual Publish/live acceptance.



- **Engine area / status / priority:** entry/targeting/concurrency; `live_verification_pending`; 2.
- **Problem or decision:** the source and installed contract now cover authoritative arrival, generic hostile first action and newest-entry tank priority; bounded live behavior remains unverified.
- **Intended outcome:** solo and coordinated movement invoke one idempotent authoritative entry check in follower-first/leader-last order; reconnect attaches without duplication; one generic server-authored hostile-action boundary atomically enters and queues a validated hostile ability or Basic Attack; tank fallback becomes newest valid entry globally.
- **Dependencies:** bounded live arrival, hostile-initiation and multiplayer tank-order verification; preserve `ENG-MOVE-001` serialization.
- **Evidence/current state:** forward migration `20260928100000_combat2_authoritative_arrival_hostile_initiation.sql` authors movement-completion entry, generic server-classified hostile initiation, newest-entry-only tank order and one documented lock order. Project state records direct installation evidence, and Mik reports the dependent frontend manually published. Arrival, hostile initiation and multiplayer tank order remain live-unverified.
- **Acceptance criteria:** executable solo/party/reconnect concurrency tests, action-payload replay conflict tests, invalid-first-action rollback, follower-first/leader-last entry generations, unrelated newcomer tank, no duplicate encounter/fighter/intent/reward qualification, installed and bounded live proof.
- **Specification sections:** Creatures, targeting and initiation; Movement and party movement; Combat resolution.
- **Re-entry observation (2026-10-21):** a previously engaged passive creature did not act aggressively after node re-entry; original encounter active/ended state unknown. Cross-reference ENG-COMBAT-001 and G4 lifecycle, not an approved aggression-rule change or confirmed defect. [Evidence](../operations/combat2-owner-log-lifecycle-observations.md).
- **Revised owner rule2026-10-23:** valid committed hostile attempts, including misses/zero damage, provoke life-scoped aggression; this supersedes the initial direct-damage-only candidate. [Candidate, resolver contract and handoff](../operations/combat2-persistent-aggression-handoff.md) use a server-resolved exact-spawn proposal plus guarded SQL. Standalone DoT/proc/retaliation and non-hostile actions do not provoke. SQL installation then matching combat2-tick Edge deployment remain separately authorized gates; no frontend change or permanent encounter. Local PostgreSQL proof passed; hosted/live acceptance pending. Reuses ENG-COMBAT-001/002 and G4, preserving earlier closures.

- **Focused frontend follow-up2026-10-26:** [targeting and HP presentation](../operations/combat2-targeting-hp-presentation.md) separates enemy targets from saved ally selection, preserves refusal codes and hides cached HP until current-node roster confirmation (valid combat overrides retained). Source-only; review/merge/Mik manual Publish and live checks pending. No backend, combat or regeneration rule change; a separate live Judgment refusal remains unproven.

### ENG-HB-001 — Explicit global heartbeat identity

- **Engine area / status / priority:** scheduling; `live_verification_pending`; 2.
- **Problem or decision:** current two-second scheduler is semantically shared, but encounter ticks and settlement buckets lack a common observable heartbeat identity.
- **Intended outcome:** a durable monotonic scheduler-invocation identity carried as correlation metadata to settlement, selected nodes, claims, commits and bounded diagnostics without changing local encounter tick semantics or delaying immediate transactions.
- **Dependencies:** bounded observation of the remaining ineligible, retry, failure and catch-up branches; no further source implementation dependency.
- **Evidence/current state:** [the approved design note](../design/world-heartbeat-identity.md) maps the distinct identities. Project state records migration `20260929130000_combat2_world_heartbeat_identity.sql` installed exactly once, official types regenerated, only `combat2-dispatch-once` deployed and Mik's frontend publication as operator-reported. Lovable's bounded read-only window correlated heartbeats 94–106 with settlement, dispatch and encounter ticks 526–531; it did not exercise every acceptance branch. Encounter ticks, settlement buckets, request UUIDs and delivery cursors remain independent.
- **Acceptance criteria:** strictly increasing durable ids with documented gaps; one fire can correlate zero/many nodes and zero/many settlement steps; retries get new ids while existing domain fences prevent duplicate effects; commits advance only local ticks; immediate transactions remain immediate; maintenance/sleep do not bank work; fields and retention are bounded; installed and diagnostic proof.
- **Specification sections:** One authoritative world heartbeat; Failure, diagnostics and verification.

### ENG-HB-003 — Two-second encounter schedule phase correction

- **Engine area / status / priority:** combat timing; `live_verification_pending`; 3.
- **Problem or decision:** commit-time `next_due_at` progression drifts behind the two-second scheduler and currently makes an encounter resolve on roughly every second fire by accident.
- **Intended outcome:** preserve one encounter tick per eligible two-second heartbeat by advancing from the previous authoritative server deadline, while skipping obsolete opportunities after delays and never replaying combat debt.
- **Dependencies:** bounded live verification; no gameplay decision or further source dependency remains.
- **Evidence/current state:** Lovable's earlier read-only 10:13:03–10:13:59 UTC window found healthy ~2.016-second heartbeats but ticks 526–531 only on alternating fires. Source proved `greatest(now(), next_due_at) + 2 seconds` plus dispatch latency as the cause. Lovable reports migration `20260930130000_combat2_encounter_schedule_drift.sql` installed exactly once from source `c5c2e0de…`; rollback compilation and installed definition/owner/ACL/wrapper inspection passed, protected gameplay fingerprints were unchanged, and no types were regenerated. Live consecutive-fire behavior remains unverified. Heartbeat id remains correlation-only, and all CP/effect/boss timing is unchanged.
- **Acceptance criteria:** 2.016-second fire/0.4–0.5-second latency reproduction; consecutive eligible commits after correction; varied latency without drift; delayed/missed fires skip debt; failed/retried/duplicate claims commit once; even-tick CP unchanged; entry/reactivation, completion, immediate departure and Test Arena parity; rollback compile, installed contract inspection and bounded live proof.
- **Specification sections:** One authoritative world heartbeat; Resources and attributes; Effects and stances; Combat resolution.

### ENG-DIAG-001 — Limited latency and jitter measurement

- **Engine area / status / priority:** diagnostics; `ready`; 4.
- **Problem or decision:** small intermittent delay is operator-reported but not separated into scheduler, claim, commit, delivery and render latency.
- **Intended outcome:** bounded, sanitized measurements with no gameplay mutation beyond a controlled run.
- **Dependencies:** existing bounded diagnostics.
- **Evidence/current state:** prior automatic ticks and short sync transitions were operator-reported; current delay is not measured. [Resource capture extension](../operations/combat2-resource-diagnostics-handoff.md) is locally tested and ready for Mik's manual publication; browser observations are explicitly separated from server evidence. Live resource inconsistencies and latency remain unverified. [Focused recording review](../operations/combat2-session-log-hp-review.md) identifies a terminal resource-display handoff defect and disconnects browser log archival; frontend correction is locally prepared, manual publication/live confirmation pending.
- **Acceptance criteria:** report distributions and outliers for each boundary; no credentials/fixture details; distinguish expected ≤heartbeat wait from defects.
- **Specification sections:** Failure, diagnostics and verification; Creatures, targeting and initiation.

### ENG-DIAG-002 — Distinguish world heartbeat and encounter tick

- **Engine area / status / priority:** diagnostics/presentation; `planned`; 5.
- **Problem or decision:** local tick labels can be mistaken for global scheduler time.
- **Intended outcome:** diagnostics and admin presentation label both concepts unambiguously.
- **Dependencies:** ENG-HB-001.
- **Evidence/current state:** encounter tick is committed locally; settlement has a separate cursor.
- **Acceptance criteria:** types, logs and UI cannot conflate the identifiers; reconnect preserves both; documentation examples match.
- **Specification sections:** One authoritative world heartbeat; Failure, diagnostics and verification.

### ENG-LEGACY-001 — Remaining gameplay-writer audit

G4A2 design assessment (2026-10-15): [coherent creature HP/OOC options and staged plan](../operations/legacy-001G4A2-coherent-creature-hp-design.md) recommends a transitional synchronized projection protocol toward durable creatures.hp authority. Recommendation only; owner approval of combat blockers, gradual regeneration timing/rate, durable accounting and sleep policy remains pending. WOV-IDEA-007/008/010 not marked implemented; no runtime/schema change. G4-R1/E13/G/parent OPEN, G3 deferral/G3D BLOCKED and prior dispositions unchanged.

G4A3 superseding direction: [owner-approved HP contract/configuration readiness](../operations/legacy-001G4A3-creature-hp-contract-readiness.md) records durable creatures.hp, persistent wounds, 60 seconds uninterrupted OOC eligibility, eligible sleep accounting, no retroactive credit, ordinary dead respawn and active-attachment reassignment refusal. Per-creature configuration required; 5%/minute is provisional, not universal balance. Rate bounds/default initialization, fractional accounting, exact blockers and edit policies require decisions before separately authorized local model/implementation. No runtime/schema change; G4-R1/E13/G/parent OPEN, G3 deferred/G3D BLOCKED.

G4A4 current direction: [accounting/transition proof](../operations/legacy-001G4A4-creature-regen-accounting-proof.md) records approved default 5%, decimal 0–100%, zero-disable, existing-creature default without historical credit, fractional carry and active-attachment rate-edit refusal. Isolated exact-rational model tests accounting and transition/version scenarios only; no production/schema/SQL or real concurrency proof. Next: separately authorize exact transition-hook/synchronization design after remaining fractional-edit/maxHP/persistence decisions; G4-R1 remains OPEN, G3 deferred/G3D BLOCKED/E13 OPEN.

G4A5 integration design: [source-backed transition hooks and synchronization protocol](../operations/legacy-001G4A5-creature-hp-transition-integration.md) maps common validated entry/hostile intent/stance, early claim, new-commit/departure, retained seed and respawn hooks plus protected Admin writers. Passive helper alone or UI-only change insufficient. Requires sorted early coverage, atomic refusal handling and coherent legacy-heal cutover; policy recommendations on fractional credit, maxHP, exact precision and quiet-ended reassignment are NOT approved. Next: owner decisions then separately authorized coherent local candidate/native tests. No production/SQL or rule changes; G4-R1/E13/G/parent OPEN, G3 deferred/G3D BLOCKED.

G4A6 local candidate: [SQL/accounting and independent-session evidence](../operations/legacy-001G4A6-local-creature-hp-candidate.md) implements the selected two-decimal0–100% rate, combat fractional discard, exact missingHP max edits with default refusal below living1, and guarded quiet-ended reassignment in a disposable fixture namespace.26 PostgreSQL18.6 tests pass including4 real lock-observed session races; Auth/party/lifecycle/scheduler/reward composition is doubled/omitted, not verified. Floor1 remains test-only pending confirmation; rate-edit credit policy proposed. Next: owner policy confirmation and separately authorized local source adapters/native integration, not installation. Production/UI/SQL history untouched; G4-R1/E13/G/parent OPEN, G3 deferred/G3D BLOCKED.

G4A7 source adapters: [local source integration and exact boundaries](../operations/legacy-001G4A7-source-adapter-integration.md) records approved living floor1 and rate-edit fraction discard after old-rate settlement.24 native PostgreSQL18.6 tests PASS, including6 session-blocking cases; ten pinned source bodies/identities with full selected entry/hostile/seed/heal/respawn bodies, partial claim/commit and labeled doubles. Live-lease entry accounting edge corrected in local wrapper only. No production schema/runtime/SQL changes. Next: separately authorize source-bound arrival/departure/guarded-writer completion before coherent production authoring/install gate; G4-R1/E13/G/parent OPEN, G3 deferred/G3D BLOCKED.

G4A8 local adapters: [arrival/departure and guarded-writer evidence](../operations/legacy-001G4A8-arrival-departure-guarded-writers.md) records six complete selected source bodies over reduced schema and explicit doubles;21 PostgreSQL18.6 tests PASS including8 independent-session lock cases. Quiet release respects retained DoTs; private rate/max/reassignment and raw-payload/deletion refusals tested. Full movement/party request creation, lifecycle, raw-DML authority and production composition remain unproven. Next: separately authorize local predecessor/trigger/early coverage composition, not installation. Rules unchanged; G4-R1/G4-R2/E13/G/parent OPEN, G3 deferred/G3D BLOCKED.

G4A9 local composition: [movement request, party lifecycle and coverage](../operations/legacy-001G4A9-movement-party-coverage-integration.md) records25 PostgreSQL18.6 tests PASS, including12 independent-session cases. Real request creation/frozen movers and selected source triggers run with explicit fixture substitutions; twenty additional pinned identities include the historical F9-matching F6 body. OPEN G4A9-R1: original party-result cost ambiguity refuses locally; qualified result aggregate is local-only. Next: separately disposition/prepare the narrow compatibility correction, then remaining full claim/commit/effect/stance/authority integration. No production/runtime change or rule change; G4-R1/G4-R2/E13/G/parent OPEN, G3 deferred/G3D BLOCKED.

G4A10 compatibility: [local party-result correction and explicit compiler tests](../operations/legacy-001G4A10-party-movement-sql-compatibility.md) records23 native PostgreSQL18.6 tests PASS including3 independent-session cases. Original error causes42702/refusal; use_variable can misreport member costs despite correct MP deduction. Fixture-only qualification preserves metadata, response keys, actual costs, replay and F6 serialization across settings. Correction required for reviewed source determinism; hosted applicability unverified. Next: separately authorize exact-helper parity preparation before any installable artifact. G4A9-R1/G4-R1/G4-R2/E13/G/parent OPEN, G3 deferred/G3D BLOCKED; no rule or runtime change.

G4A focused source review (2026-10-15): [regen/wake-heal and Combat2 HP ownership](../operations/legacy-001G4A-regeneration-hp-ownership.md) confirms authored-only healing versus retained runtime/claimed HP, including ended same-generation projections. G4-R1 remains OPEN; no hosted occurrence/proof or correction. Owner decision needed on temporary containment of the two healing writers (respawn retained) versus coherent OOC maintenance design before separate implementation authorization. Existing formulas/future ideas, G3 accepted deferral, G2/E13 and previous dispositions unchanged; G/parent OPEN.

G4 source review (2026-10-15): [creature authority/lifecycle map](../operations/legacy-001G4-creature-authority-lifecycle.md) records dual authored/runtime HP ownership, legacy maintenance guards, admin-save overlap and current ACL/runtime evidence gaps. No hosted conflict/exploit or implemented repair claimed; findings OPEN, G/parent OPEN. Proposed next bounded G4A is regen/wake-heal versus Combat2 projection ownership, separately authorized. G3 accepted deferral and all earlier closures/limitations remain unchanged; no creature mechanics or rules changed.

G3E owner disposition (2026-10-15): [World lifecycle investigation COMPLETE WITH ACCEPTED LIMITATIONS; G4 handoff](../operations/legacy-001G3E-owner-disposition-g4-handoff.md). Source-proven READ COMMITTED idle-shutdown/session-activation race is accepted for deferred correction; G3B candidate passed local independent-session tests but is NOT INSTALLED or hosted-runtime-verified. G3D hosted evidence remains BLOCKED (permitted read-only route and actual RPC/pg_cron caller isolation unresolved). Next bounded investigation is G4 creature authority/lifecycle, not started here; [current G audit index](../operations/legacy-001G1-world-creatures-quests-preparation.md#current-bounded-audit-index--g3e-owner-disposition-2026-10-15). G2 bounded acceptance, OPEN E13 transfer, G/ENG-LEGACY-001 OPEN, earlier B–F/progression closures and all previous limitations/deferred functionality remain unchanged. No runtime or engine-rule change.

F12 owner acceptance (2026-10-14): **ENG-LEGACY-001F COMPLETE WITH ACCEPTED LIMITATIONS**, superseding the F11 pending-acceptance checkpoint below. [Closure and OPEN F1 correction tracker](../operations/legacy-001F11-evidence-and-closure-assessment.md) records explicit deferral of ENG-LEGACY-001F-R3-RETRY, NOT FIXED, plus retained caller/Combat1/ACL/concurrency/multiplayer limitations. Parent OPEN; four progression limitations remain OPEN. Next proposed bounded preparation is ENG-LEGACY-001G1 World / Creatures / Quests scope/evidence reuse, including transferred contract/quest findings; not started. Awake empty-encounter lifecycle and future creature HP/DoT/regen direction remain separate NOT IMPLEMENTED follow-ups.

Party F11 assessment (2026-10-14): [bounded evidence/closure proposal](../operations/legacy-001F11-evidence-and-closure-assessment.md) records owner-supplied authenticated acceptance/exact replay/six combat refusals, respawn/cancel/disband cleanup and successful idle shutdown. Local native concurrency and hosted sequential smoke are distinct. Parties remains IN PROGRESS pending explicit closure acceptance, including unresolved F1 retry-UUID weakness; parent OPEN. Next planned domain remains World / Creatures / Quests, retaining transferred contract/quest findings. Empty-encounter lifecycle while awake is a separate unresolved Combat2 follow-up. Proposed persistent creature HP, DoT suppression of ordinary regeneration, completion after effects/actions resolve, sleep-consistent OOC regeneration and joint DoT/regen balance review are agreed future direction, NOT IMPLEMENTED; no mechanics or engine rule changed here.

Bounded batch update (2026-10-12): [001B COMPLETE WITH ACCEPTED LIMITATIONS](../operations/legacy-001B6-combat2-closeout.md); [001C COMPLETE WITH ACCEPTED LIMITATIONS by C7 owner acceptance](../operations/legacy-001C6-resource-domain-acceptance-proposal.md). C4/0018 resource lock and C5C/0019 HP-helper ACL containment installed/metadata verified per owner; reconciliation preserved. Visibility/isolation, multi-session concurrency, AC and privileged/external-caller uncertainties remain accepted limitations, not fixes or runtime verification. Equipment synchronization, callback transactionality and empty-object override semantics were carried into D and remain accepted unresolved follow-ups after its bounded closeout. Further investigation requires separate authorization; overall ENG-LEGACY-001 remains OPEN. Previous closures, four OPEN F limitations and administrative-only XP-grant pause unchanged. [001D COMPLETE WITH ACCEPTED LIMITATIONS (2026-10-13)](../operations/legacy-001D10-closeout.md):0020 and sale Edge installed/deployed per owner; manual frontend/vendor smoke does not verify material-sale runtime. Crafting and level1 combat functional problems and remaining D1 transaction/sync/override findings remain unresolved. Progression-domain [existing-work reuse accepted](../operations/legacy-001-progression-domain-disposition.md). [Economy/Rewards COMPLETE WITH ACCEPTED LIMITATIONS](../operations/legacy-001E13-economy-rewards-closeout.md) by E13; vendor and salvage risks accepted/unresolved, contract/quest authority transferred unresolved to World/Creatures/Quests. Parties is next active planned audit domain, not started; World follows with explicit transferred coverage. Overall ENG-LEGACY-001 OPEN.

- **Engine area / status / priority:** authority boundaries; `implemented_source`; 6.
- **Problem or decision:** legacy hooks and temporary rollout surfaces may still contain dormant mutation paths.
- **Intended outcome:** inventory of every HP/CP/MP/position/effect/reward writer, with active paths fenced to authoritative contracts.
- **Dependencies:** none.
- **Evidence/current state:** [bounded runtime retirement audit](../design/combat2-legacy-runtime-retirement-audit.md) records current production ownership gates, conditional Combat1 writers, legacy entry/ward/broadcast presentation, retired Edge control-flow proof, shared content imports, active SQL predecessors and installed-only uncertainties. Passive browser regeneration and Force Shield writer removals are source-proven; Mik operator-reports the OOC CP presentation fix works. This does not establish other stance, death, Arena or multiplayer behavior. Installed catalogue/schedule/external-caller verification remains pending; this is not a general security or inventory audit.
- **Acceptance criteria:** static guard plus manual trace; every writer classified active/dormant/obsolete; removals separately approved.
- **Specification sections:** Engine principles and authority; Character ownership and lifecycle.

### ENG-VERIFY-001 — Complete installed-schema execution coverage

- **Engine area / status / priority:** verification; `planned`; 7.
- **Problem or decision:** static SQL tests do not prove installed functions, grants and deferred constraints execute together.
- **Intended outcome:** reproducible executable-schema and bounded installed verification for critical chains.
- **Dependencies:** safe non-production fixture policy.
- **Evidence/current state:** coverage varies by migration; project state records direct checks separately.
- **Acceptance criteria:** entry, tick, commit, release, settlement, movement and reward boundaries each have an executable level and named installed check.
- **Specification sections:** Failure, diagnostics and verification.

## Next — complete core ownership

### ENG-STANCE-001 — Character-scoped stance authority
- **Engine area / status / priority:** effects; `implemented_source`; 8.
- **Problem or decision:** stances and reservations are encounter-scoped, but desired persistence crosses encounters/movement.
- **Intended outcome:** one authoritative character lifecycle for stance effect plus reservation.
- **Dependencies:** migration installation, official type regeneration, affected Edge deployment, Mik's manual publication and bounded live verification.
- **Evidence/current state:** source migration `20261001130000_combat2_character_persistent_stances.sql`, claim/resolver/commit integration and frontend projection/RPC routing implement the approved eight-stance character authority. Installation and live behavior are not claimed.
- **Installation policy:** Mik approved one-time reset of exactly identified old stance mechanics/reservations/ward state, with empty new authority and no raw-resource refund. Unknown state fails closed; aggregate bounded cleanup and protected-state checks share the installation transaction. Full PostgreSQL compilation and injected-failure rollback proof remain installation gates; runtime rules/deployment requirements are unchanged.
- **Reconciliation:** Lovable reports full rollback compilation, one installation resetting three mechanics/three reservations, official types and both Combat2 Edge deployments from `09cd8934`. Publication and stance live verification remain pending. ACL-only `20261001230000_combat2_stance_helper_privileges.sql` closes obsolete drop and inherited Stop/Reset helper bypasses without changing runtime rules; its full PostgreSQL/installed-role verification remains pending. Earlier Mik-reported creature recovery/leave-return and bounded cadence evidence remain valid within their recorded limits.
- **Acceptance criteria:** atomic activate/drop, no double reservation, movement/reconnect/death rules, migration and live proof.
- **Specification sections:** Effects and stances; Character ownership and lifecycle.

### ENG-STANCE-002 — Appropriate stance activation outside combat
- **Engine area / status / priority:** effects/UI; `implemented_source`; 9.
- **Problem or decision:** eligible persistent stances cannot be safely prepared out of combat.
- **Intended outcome:** explicit per-stance eligibility using ENG-STANCE-001 authority.
- **Dependencies:** ENG-STANCE-001 and its approved lifecycle decisions; ability matrix in [combat2-ability-availability-and-persistent-stances.md](../design/combat2-ability-availability-and-persistent-stances.md).
- **Evidence/current state:** source routes the eight stances through the authenticated character projection/change RPC outside combat; installation, publication and live verification remain pending.
- **Acceptance criteria:** fail-closed RPC, visible authoritative state, no browser reservation writes, combat entry preserves it.
- **Specification sections:** Effects and stances.

### ENG-PROGRESSION-001 — Canonical character progression authority

- **Engine area / status / priority:** progression; `installed` canonical E/F authority, A–H COMPLETE WITH ACCEPTED LIMITATIONS; commands paused; 10.
- **Problem or decision:** Combat2 raw XP, crafting/admin level math, fenced trainer/respec and conditional Renown/protection interactions have competing ownership. Approved rules now live in the canonical specification's Progression and rewards section.
- **Intended outcome:** one private transactional PostgreSQL progression family with narrow domain entries, future provenance and shared resource synchronization, preserving existing opaque permanent state.
- **Evidence/current state:** [E/F installed authority and deployed Edge closure](../operations/progression-001F-closure.md), [A–H accepted staged closeout](../operations/progression-001H1-legacy-dependency-inventory.md), and later canonical crafting/gem evidence in [current reconciliation](../operations/roadmap-status-reconciliation-2026-10-22.md) supersede the original 001A-only summary. Commands are still paused in source/historical evidence; fresh hosted activation is not established. Four F limitations remain OPEN.
- **Dependencies:** Next bounded work is selective first Join/Allocation/Respec gating, compatible UI and focused enabled-command concurrency/refusal/replay coverage; fresh scoped parity and separate release authorization. No blanket switch/Renown activation or historical-data reconstruction.
- **Acceptance criteria:** exactly-once XP→all affordable levels, configured forward growth, proven-only refunds, atomic Renown/resource state, no dual XP authority and no guessed historical reconstruction. Installed/live proof required after later tasks.
- **Specification sections:** Progression and rewards; Resources and attributes; Character ownership and lifecycle; Effects and stances; Failure, diagnostics and verification. Shared heartbeat and current resource formulas are preserved; approved multi-level/cap/refund policy is target behavior, not a runtime release.

| Checkpoint | Objective/status | Dependency and coherent stopping point |
|---|---|---|
| ENG-PROGRESSION-001A | Contract and decisions; source/reference only | Contracts/tests/handoff ready; all runtime writers/fences unchanged |
| ENG-PROGRESSION-001B | H0 CLOSED; final read-only integrity/freeze evidence accepted by Mik | Existing Drizzle forward lane accepted; no new history/registration or historical repair; each hosted migration separately authorized |
| ENG-PROGRESSION-001C | COMPLETE / INSTALLED; primitives unchanged | Originally dormant; 001D now connects the private accepted Combat2 claim path. Drizzle 0001 and primitive semantics unchanged |
| ENG-PROGRESSION-001D | CLOSED locally; INSTALLED / VERIFIED / ACTIVATED per supplied operator evidence | Exact 0002/journal/snapshot reconciled; Combat2 canonical XP boundary enabled under normal presence/world conditions. NATURAL RUNTIME PATH NOT YET OBSERVED; HOSTED MULTI-SESSION BEHAVIOR UNPROVEN. World asleep intentionally; no manual wake requirement. Crafting/admin ordinary XP remain paused, old APIs fenced. Privileged overrides (001G) / Renown (001F) deferred; F/G/H not begun |
| ENG-PROGRESSION-001E | CLOSED; INSTALLED / VERIFIED / EDGE DEPLOYED per supplied operator evidence; COMMANDS PAUSED / FRONTEND NOT PUBLISHED | Reviewed R1/R2 artifacts and installed 0003/0004 reconciled in project state. Canonical XP body verified per operator; historical artifacts unchanged. HOSTED MULTI-SESSION BEHAVIOR UNPROVEN; NATURAL RUNTIME PATH NOT YET OBSERVED; AUTHENTICATED COMMANDS-PAUSED RUNTIME PROBE NOT EXECUTED |
| ENG-PROGRESSION-001F | CLOSED; INSTALLED / VERIFIED / EDGE DEPLOYED; COMMANDS PAUSED; FRONTEND NOT PUBLISHED | [Closure evidence](../operations/progression-001F-closure.md): locally verified source; operator-reported0005/0006, deployment2026-10-07T21:06:27Z and safe refusal probes/data preservation. HOSTED MULTI-SESSION BEHAVIOR UNPROVEN; NATURAL RUNTIME PATH NOT YET OBSERVED; AUTHENTICATED COMMANDS-PAUSED RUNTIME PROBE NOT EXECUTED; RP EARNING AUTHORITY GAP. Activation/publication separate; no G/H |
| ENG-PROGRESSION-001G | COMPLETE WITH ACCEPTED LIMITATIONS — explicit final owner acceptance2026-10-11; C2/D/E/F accepted, four F limitations OPEN | [Owner-approved O1–O14](../design/progression-001G-B-admin-policy.md), [command contracts](../design/progression-001G-B-command-contracts.md) and [C–F plan/traceability](../operations/progression-001G-B-execution-plan.md). [C1 baseline audit](../operations/progression-001G-C1-creation-baseline-audit.md), [unapproved manifest](../design/progression-001G-C1-creation-manifest-proposal.md) and [prepared metadata request](../operations/progression-001G-C1-hosted-metadata-request.md) establish historical C2 gates, superseded where noted by the [revised no-equipment C2 blueprint](../design/progression-001G-C2-creation-blueprint.md). C1 hosted summary supplied separately (reported metadata, not Codex inspection/runtime proof); [P0 evidence](../operations/progression-001G-C2-P0-evidence.md) and [minimum Lovable request](../operations/progression-001G-C2-P0-lovable-request.md) bound remaining identity/storage metadata and owner contracts; request prepared only; hosted work not authorized. [P1-A storage contract](../design/progression-001G-C2-P1-A-storage-contract.md) reconciles supplied latest H2 summary; materials FK unverified, narrow catalog query prepared only. [Focused simplification review](../design/progression-001G-C2-P1-A-simplification-review.md) recommends two private tables/advisory locks and ordinary name index; owner now prefers that architecture; original P1-A unchanged. [P1-B simplified proposal](../design/progression-001G-C2-P1-B-storage-proposal.md) specifies two private tables, independent replay/history retirement, ordered advisory locks and exact ACL/constraints under approved name/privacy decisions. [S1 local implementation handoff](../operations/progression-001G-C2-P1-B-local-storage-handoff.md): two private empty tables/guards/ACLs; historical22 isolated SQL tests pass. Mik now reports standard-tool0007 installation at011a026d; source5ecc36c7 verifies matching reviewed SQL and generated journal/snapshot/types, not fresh hosted ACL/runtime evidence. [Next implementation preparation](../design/progression-001G-C2-next-implementation-preparation.md) recommends gated S2 name identity then dormant private P2-A creation transaction. [S2 local name handoff](../operations/progression-001G-C2-S2-name-handoff.md): one ordinary unique expression index prepared outside migrations, 10 local isolated tests pass; hosted read-only checks prepared/not executed and no installation. Historical S2 gates retained in its handoff; deletion/raw-writer containment precedes creation activation. S2 installation now operator-reported in P2-A; generated source/hash verified locally, no independent hosted inspection. [Historical P2-A prerequisite handoff](../operations/progression-001G-C2-P2-A-precondition-handoff.md) is superseded by supplied hosted dependency facts and owner approval of initial canonical values/Overlord-only future revisions. [P2-A local implementation](../operations/progression-001G-C2-P2-A-local-creation-handoff.md): one owner-only atomic function prepared outside migrations, four pinned version identities,21 behavioral tests pass. P2-A0009 installation is now operator-reported, generated source f3c357a2 matches reviewed SQL. [P2-B local integration](../operations/progression-001G-C2-P2-B-integration-handoff.md) prepares an owner-only bridge, future-write materials FK and browser grant containment; separate cutover SQL shuts identified legacy writers/hard-delete without enabling new creation. 10 integration tests pass; deletion lifecycle, existing orphans and frontend cutover block activation. P2-B0010 installation is now operator-reported at b9d82b8f, not Codex inspection. [P2-C local lifecycle handoff](../operations/progression-001G-C2-P2-C-lifecycle-handoff.md): separate inactive authority and activation-only fences/UI;36 SQL and11 hook tests pass. Owner-authorized O8 lifecycle split from D; own soft deletion/30-day Overlord restoration and newly approved explicit Overlord purge implemented locally; minimal replay/unexpired receipts survive, complete progression history does not. Separate account deletion, hosted dependency verification and coordinated cutover remain gates. No local task hosted operation or activation. C2 creation → D admin authority/UI containment → E detection/bounded repair → F verification, each separately authorized. Revised creation policies approved; exact dependency metadata, name comparison/collision evidence, deletion containment and separate package authorizations remain gates. Staff/socket work deferred to ENG-ITEMS-001; unrelated D award approval parameters remain open. No hosted work, creation activation, RP earning/equipment repair expansion or publication implied |
| ENG-PROGRESSION-001H | COMPLETE WITH ACCEPTED LIMITATIONS — explicit owner acceptance2026-10-11 | Accepted D–G staged evidence and [H1 inventory](../operations/progression-001H1-legacy-dependency-inventory.md); restricted/uncertain paths retained, physical deletion deferred, four F limitations OPEN |

C2 current closeout: [bounded acceptance review](../operations/progression-001G-C2-closeout-review.md) records owner-reported canonical creation/replay/duplicate prevention, own deletion/retained quota, unauthorized player restoration refusal and reasoned Overlord restoration with identity/resources intact; Calikon unaffected, Canaryone active lifecycle_version2.0014 source matches reviewed timestamp correction. GO; C2 COMPLETE under [explicit P5 owner acceptance](../operations/progression-001G-C2-P5-owner-acceptance.md). Earlier authoritative Calikon origin/receipt/privilege/starting-resource reads are reconciled at owner-reported level; unavailable exact transcript detail remains accepted. Untested coverage stays UNVERIFIED and is deferred as nonblocking follow-up. D1 local containment now implemented under separate owner instruction; wider D/E/F not implemented or authorized. Earlier preparation paragraphs below are historical evidence; current activation/publication status supersedes their inactive wording. All four accepted F limitations remain.

D1 current local status: [legacy admin containment](../operations/progression-001G-D1-legacy-admin-containment.md) explicitly refuses obsolete set-level/reset-stats/raw-respec and protected generic payloads at Edge, reconciles read-only/disabled UI and preserves permitted edits, administrative XP grant pause, DB privileges and completed C2.34 focused tests/typecheck/build pass. NOT DEPLOYED/PUBLISHED; wider narrow admin commands/approval policy remain D work. Four F and accepted C2 limits unchanged.

C2 integrated local preparation: [dependency-ordered handoff](../operations/progression-001G-C2-integrated-handoff.md) connects choices-only creation, retained quota and Overlord lifecycle controls; adds private receipt/account cleanup support and a single transaction containment/runtime/lifecycle/bridge cutover. Approved L10 family founding guard preserves L1 joining. 80 SQL and29 frontend/tracking tests pass. All new SQL remains outside migrations; no installation, deployment, activation or frontend publication. Remaining gates: materials orphan disposition if any, guarded installed dependencies/Auth-trigger/cron prerequisites, hosted verification and separate rollout authorization. Four accepted F limitations remain.

C2 hosted preflight blockers (operator-reported2026-10-10): [bounded resolution](../operations/progression-001G-C2-blocker-resolution.md) corrects target-postgres capability checks and RLS-aware orphan counting.203 rows need narrow complete-visibility classification/owner disposition; later present-fighter correction and Force Shield settlement wrapper must be preserved. Three installed function definitions are required before revising B; old B remains blocked, A remains unchanged/separate. Empty fail-closed cleanup template is not authorized or composed into cutover. Local45 C2 SQL +5 cleanup tests pass; no hosted mutation, privilege change, history edit, deployment or activation.

C2 final local preparation: [corrected handoff](../operations/progression-001G-C2-final-cutover-handoff.md) reconciles supplied 203-row CSV and three hosted settlement definitions. Owner-approved preparation uses exact UTC-microsecond set comparison, not unrecoverable historical MD5. Existing wrapper/present-fighter/Force Shield behavior retained; only tombstone exclusions added, composed guards updated. 91 focused SQL tests pass. A/cleanup/atomic cutover remain separate and unexecuted; hosted verification and four F limitations remain.

C2 one-time reset preparation: [explicit full-reset handoff](../operations/progression-001G-C2-character-reset-preparation.md) applies the latest owner decision that all player data, ALL ground loot and obsolete transit runtime are disposable. The existing 91-candidate inventory yields 72 full targets plus four selective targets; accounts/Overlord/world/definitions and completed Arena archives survive. Exact reset + unchanged corrected B are composed into ONE proposed transaction, with inactive A separate. 57 local lifecycle/settlement/integration SQL tests pass, including synthetic isolated physical checkpoint restoration; actual hosted checkpoint/restore, fresh installed graph/trigger checks and explicit reset/activation approval remain execution gates. Historical provenance investigation is superseded. Owner-reported first combined attempt failed23502 and rolled back; local correction preserves historical issue-report names and clears only nullable character_id. Source-defined issue/Arena/registry constraints and rollback regressions pass; no retry or new hosted action performed. Four F limitations retained.

B–H are not implemented or authorized by 001A. Later task preparation may be divided, but activation cannot leave competing live XP algorithms. H0/H1 package is ready for a separately authorized Lovable task; do not send or begin it from 001A.

### ENG-XP-001 — Max-level XP award verification and correction
- **Engine area / status / priority:** progression/rewards; `planned`; 10.
- **Problem or decision:** Mik reports that a maximum-level Warrior appeared to receive XP from a kill. It is unknown whether this was only a combat-log/presentation message or persisted XP growth.
- **Intended outcome:** characters at the configured maximum level receive no additional persisted XP, and presentation accurately reflects the authoritative result.
- **Dependencies:** separately authorized read-only evidence distinguishing emitted log data from the persisted character row; no reward change is part of the stance design.
- **Evidence/current state:** source audits identify Combat2's increment-only XP path and divergent legacy/craft/admin behavior; installed additional consumers and persisted-versus-presented cap incident remain unverified. ENG-PROGRESSION-001A encodes the approved target cap/receipt contract without correcting runtime behavior. 001B must obtain installed evidence before cutover.
- **Acceptance criteria:** source path traced, persisted-versus-presented result proven, focused cap/replay/reward tests, guarded correction if required and bounded installed/live verification.
- **Specification sections:** Progression and rewards; Failure, diagnostics and verification.

### ENG-FOOD-001 — Authoritative food effects
- **Engine area / status / priority:** resources/effects; `planned`; 10.
- **Problem or decision:** browser-local food lacks persistent amount and expiry and is excluded from settlement/Combat2.
- **Intended outcome:** durable server-owned food effect consumed consistently by both owners.
- **Dependencies:** effect ownership schema.
- **Evidence/current state:** deliberately excluded in current source.
- **Acceptance criteria:** amount/expiry persisted, no client writes, no double application, reconnect/expiry tests and installed proof.
- **Specification sections:** Resources and attributes; Effects and stances.

### ENG-PARTY-001 — Coordinated party movement release verification
- **Engine area / status / priority:** movement/party; `live_verification_pending`; 11.
- **Problem or decision:** source encodes follower-first/leader-last movement, but ordinary installed/live release evidence is incomplete.
- **Intended outcome:** prove per-member outcomes, lifecycle release and reconnect without changing semantics.
- **Dependencies:** safe bounded party scenario.
- **Evidence/current state:** source/migration contracts and focused tests exist; do not infer installation from Git.
- **Acceptance criteria:** installed definitions/grants verified; followers/leader ordering and dead/off-node/non-following outcomes observed; zero residue.
- **Specification sections:** Movement and party movement.

### ENG-REWARD-001 — Complete ADM-025B reward channels
- **Engine area / status / priority:** rewards; `blocked`; 12.
- **Problem or decision:** pending migration preflight conflicts with existing authored data; it is not installed.
- **Intended outcome:** exclusive item source, independent gold/salvage and exactly-once materialization without data loss.
- **Dependencies:** ENG-REWARD-002 decisions and explicit installation preflight.
- **Evidence/current state:** pending source exists; project state records the installation boundary.
- **Acceptance criteria:** compatible migration, resolver/commit/ground/pickup tests, unique identity proof, installed and bounded live verification.
- **Specification sections:** Rewards and unique items.

### ENG-REWARD-002 — Unique-item authoring decisions
- **Engine area / status / priority:** rewards/content contract; `decision_needed`; 13.
- **Problem or decision:** King Aldric needs key plus weapon/multiple unique candidates; Rusty Key is gate access and must not silently become global-unique.
- **Intended outcome:** explicit ordered multi-unique schema and authoring validation with no source fallback.
- **Dependencies:** product decision by Mik.
- **Evidence/current state:** unresolved; no installation authorized.
- **Acceptance criteria:** decisions recorded in specification, admin validation and runtime contract; existing items preserved; migration preflight reports conflicts.
- **Specification sections:** Rewards and unique items.

### ENG-LIFECYCLE-001 — Inactive-character return-home
- **Engine area / status / priority:** lifecycle/movement; `decision_needed`; 14.
- **Problem or decision:** inactive characters should return to a verified default city/start node, not an assumed literal coordinate.
- **Intended outcome:** idempotent authoritative transition after the same configured inactivity duration used by unique-item policy, with future bind-point extension.
- **Dependencies:** authoritative activity evidence; verified destination; party/transaction rules.
- **Evidence/current state:** backlog request only.
- **Acceptance criteria:** no reset during claims, encounters, departures or transactions; party safe; no browser-presence inference; replay safe; installed/live proof.
- **Specification sections:** Character ownership and lifecycle; Movement and party movement.

## Later — refinement

### ENG-HB-002 — Heartbeat performance and scaling
- **Engine area / status / priority:** scheduling; `in progress`; 15.
- **Problem or decision:** future load must not turn one heartbeat into an all-world scan; Mik requested rounds below150ms while retaining the two-second cadence (2026-11-14).
- **Intended outcome:** measured bounded due-work scaling and reduced database transport latency while retaining one authority.
- **Dependencies:** ENG-HB-001 and production metrics.
- **Evidence/current state:** dispatcher is bounded to due nodes.
- **Acceptance criteria:** load targets, backpressure policy, fairness and catch-up bounds proven without competing timers.
- **Specification sections:** One authoritative world heartbeat.

### ENG-DELIVERY-001 — Reduce fallback polling
- **Engine area / status / priority:** delivery; `deferred`; 16.
- **Problem or decision:** fallback polling adds load/latency but protects against unproven Realtime gaps.
- **Intended outcome:** reduce it only after reliability evidence.
- **Dependencies:** measured Realtime recovery and gap visibility.
- **Evidence/current state:** delivery works without tab switching by operator report; intermittent delay remains.
- **Acceptance criteria:** gap/reconnect SLO, no stale overwrite, safe fallback retained.
- **Specification sections:** Failure, diagnostics and verification.
- **New owner report (2026-10-21):** logs absent when fighting the same creature after respawn appeared after node exit/re-entry. Subscription/cursor/generation/presentation cause unestablished; investigate separately, retaining safe fallback and ENG-UX-001 distinction. [Evidence](../operations/combat2-owner-log-lifecycle-observations.md).

### ENG-UX-001 — Combat feedback refinement
- **Engine area / status / priority:** presentation; `deferred`; 17.
- **Problem or decision:** queued/live/sync/historical feedback can be clearer without inventing authority.
- **Intended outcome:** concise state and timing feedback grounded in projections.
- **Dependencies:** ENG-COMBAT-001, ENG-DIAG-002.
- **Evidence/current state:** core logs/resources are delivered.
- **Acceptance criteria:** accessible states, no flicker/duplicate lines, authoritative wording and focused UI tests.
- **Specification sections:** Creatures, targeting and initiation; Failure, diagnostics and verification.
- **New owner report (2026-10-21):** overlapping death/XP/gold/no-drop/Killing Blow feedback and per-round durability log noise. XP amounts were identical; owner verified XP was NOT awarded twice. Durability decreases correctly by 1 per round; requested refinement concerns ordinary-log repetition only. [Evidence and limits](../operations/combat2-owner-log-lifecycle-observations.md). No accounting defect or fix established.
- **Deferred low-priority UI follow-ups (owner2026-10-22):** admin grant receipt/request IDs currently appear as a temporary central notification; prefer concise success feedback and an admin log or expandable details for technical IDs (WOV-IDEA-025). Routine movement processing status currently appears over player inventory; keep it off normal player surfaces while preserving useful errors/debug visibility (ENG-MOVE-001; delivery dependency ENG-DELIVERY-001). Observations only; no cause established, code change or priority change. [Acceptance/follow-up record](../operations/idea-025-admin-material-grant-handoff.md#owner-observed-live-salvage-acceptance--2026-10-22).

### ENG-BALANCE-001 — Broader ability and balance audit
- **Engine area / status / priority:** combat/content; `deferred`; 18.
- **Problem or decision:** formula correctness precedes balance changes.
- **Intended outcome:** evidence-based review without mixing engine repairs and tuning.
- **Deferred attribute direction (owner2026-10-27, ENG-ABILITY-WIZARD-001B):** reuse this task for [common attribute-model investigation](../design/attribute-model-followup.md): every point can contribute, high values retain soft marginal returns, distinct useful functions across attributes and simple rules. Review existing modifiers/soft/DR, progression/races/items/gems and accuracy/damage/CP/HP/regen/ability consequences when separately authorized. This is not an approved formula, new work start or Wizard prerequisite; status `deferred`, priority18 and existing dependencies remain unchanged.
- **Dependencies:** stabilized heartbeat/targeting/rewards.
- **Evidence/current state:** deterministic catalogues exist; no broad audit authorized.
- **Acceptance criteria:** each proposed change names formula, content and regression fixtures; specification updated for rule changes.
- **Specification sections:** Combat resolution; Effects and stances.

### ENG-ADMIN-001 — Admin Roadmap presentation integration
- **Engine area / status / priority:** admin governance; `planned`; 19.
- **Problem or decision:** Admin Roadmap is Cloud `roadmap_items` CRUD and would duplicate this backlog.
- **Intended outcome:** read-only build/import presentation keyed by stable ENG IDs while preserving product/content items.
- **Dependencies:** source/Cloud schema and publication design.
- **Evidence/current state:** `RoadmapManager.tsx` directly reads/mutates Cloud rows; no integration made.
- **Acceptance criteria:** this file remains canonical; no manual dual entry; filters preserve existing items; operational/security detail remains admin-only.
- **Specification sections:** Information layers.

### ENG-MANUAL-001 — Admin Game Manual integration
- **Engine area / status / priority:** admin documentation; `planned`; 20.
- **Problem or decision:** hard-coded React prose can drift from engine rules.
- **Intended outcome:** present selected repository-backed specification sections with revision/date; keep authoring guidance distinct.
- **Dependencies:** safe build-time content pipeline and admin access review.
- **Evidence/current state:** `GameManual.tsx` is independently maintained.
- **Acceptance criteria:** no second editable rules source; status comes from roadmap/project state; sensitive operational detail remains admin-only.
- **Specification sections:** Information layers.

### ENG-LEGACY-002 — Remove obsolete legacy runtime surfaces
- **Engine area / status / priority:** authority cleanup; `implemented_source`; 21.
- **Problem or decision:** obsolete surfaces increase ambiguity after authoritative coverage is proven.
- **Intended outcome:** remove only paths proven unreferenced and superseded.
- **Dependencies:** ENG-LEGACY-001, separate implementation authorization, and installed/live dependency proof for SQL or endpoint retirement.
- **Evidence/current state:** [the audit](../design/combat2-legacy-runtime-retirement-audit.md) records batch A's unreachable tail removal and identical refusal shells, Lovable-reported deployed from 2e202d04 with unavailable readback/runtime proof. Batch B now isolates entry clear, old ward JSON/local-cap fallback, party/creature combat broadcasts and C3 cast hydration throughout Combat2 authority, retaining shared presentation and flag-off compatibility. Party membership/location uses existing RPC delivery plus attached ally HP; OOC ward refresh uses delivered-resource hints, not a gameplay timer. 176 focused frontend and 157 canonical readiness tests, root/app TypeScript, build and Combat2 containment pass; C3 newline-only parity baseline remains untouched. Mik's manual frontend publication and bounded solo/party checks are pending. No SQL, Edge, migration or Cloud change. A read-only installed [SQL dependency audit](../design/combat2-legacy-sql-dependency-audit.md) found the old catch-up transport and `clear_stances` still browser/anon-executable and supports now-authored ACL-only batch C, `20261002190000_combat2_legacy_browser_privileges.sql`. Mik approved browser denial on all five exact signatures, including clear_stances; Combat1 is no longer supported gameplay. Lovable reports successful full rollback practice/restoration and installation with browser denial, retained internal grants and unchanged bodies/metadata. Identical Supabase/Drizzle Git blobs are retained. Lovable's 2026-10-03T10:24:58Z read-only inspection reports the matching Drizzle database row, while Supabase remains at 510/newest 20261001230000 without batch C. That earlier Supabase-canonical choice is superseded by Mik’s approved B1 direction and the B2 platform-native Drizzle recommendation; H0 is now CLOSED after the accepted final read-only executed-prefix/operational-freeze check; no Supabase history alignment is required. The [operating policy](../operations/ai-operating-guide.md) and SQL audit hold the deferred operator checklist. Drizzle tooling/artifacts must not be removed; ability/admin design can proceed without Cloud changes. No reinstallation; stale authored-only test corrected. Abbreviated prior audit hashes are not independent full-definition proof. No Edge deployment/publication is needed for batch C. Wake/watchdog scheduler rearming and further SQL retirement are deferred pending history/routing reconciliation and separate approval; browser module deletion, function/trigger/column retirement, endpoint deletion and full retirement remain separate gates.
- **Acceptance criteria:** reference audit, rollback plan, focused/full boundary tests and no loss of content/admin functionality.
- **Specification sections:** Engine principles and authority.

### ENG-ADMIN-002 — Single-creature reset and despawn controls

- **Engine area / status / priority:** admin/lifecycle; `planned`; 22.
- **Problem or decision:** administrators need bounded recovery controls for one unstartable creature without simulating a kill or disturbing the rest of a node/encounter.
- **Intended outcome:** separately named reset and despawn operations with server-derived admin authorization, transactional claim/state-version fencing, explicit creature effect/target/engagement handling, and durable audit evidence. Reset restores an approved lifecycle state; despawn removes the active instance under a separately specified contract. Neither grants kill credit, XP, loot or death effects.
- **Dependencies:** read-only investigation of supported source/installed states; product decision defining reset versus despawn and allowed encounter conditions; concurrency design preserving unrelated creatures, characters, participation and reward history.
- **Evidence/current state:** request recorded only. Mik reports one unstartable creature at node prefix `f974068d` / encounter prefix `ca32f2fb`; full identities and cause are unknown and await a separately authorized read-only Cloud investigation. No repair or mutation is authorized here.
- **Acceptance criteria:** explicit supported/refused states; admin identity derived server-side; deterministic locks/fences and replay; no rewards/death side effects; effects, targets and engagement resolved explicitly; unrelated state preserved; auditable result; focused installed and bounded live proof.
- **Specification sections:** Engine principles and authority; Creatures, targeting and initiation; Failure, diagnostics and verification.

### ENG-ATTR-002 — Raw attributes in every formula

- **Engine area / status / priority:** rules/balance; `in progress`; owner-approved 2026-11-30.
- **Problem or decision:** Mik wants authors to work with attribute values directly, without an attribute-to-bonus step. Supersedes ENG-ATTR-001.
- **Intended outcome:** every formula multiplies the raw attribute by its own coefficient; approved coefficient table in `docs/design/attribute-formulas-eng-attr-002.md`.
- **Evidence/current state:** engine rules, Edge mirror, authored ability data (database migration 0038 with backup table, inventory JSON, seed), database-side resource/vendor/carry/stance formulas and screens converted; all characters' max HP/CP/MP recomputed; golden master regenerated. Combat workers redeploy and live test fights pending; balance tuning after live fights is Mik's.
- **Acceptance criteria:** no bonus helper remains; table values pinned by `src/shared/combat2/rules/__tests__/raw-attributes.test.ts`; live fights at several levels complete.
- **Specification sections:** Raw attributes (ENG-ATTR-002).

ENG-ABILITY-001 follow-up: fresh configured export and eight-stance source-SQL comparison completed locally; installed SQL definitions remain unverified. Battle Cry removes 10 percentage points of incoming enemy crit chance (separate from critical damage softening); Grand Finale has no bonus die; Consecrate keeps eligible hostile living node scope; Rend initial weapon hit awaits balance design. No CP cost/reservation/resource formula or heartbeat change. See [ability publication contract](../design/ability-publication-and-semantics.md).

D2 current local status: [admin character containment](../operations/progression-001G-D2-admin-character-containment.md) restricts generic edits to active target name/gender and retires seven Edge convenience operations; UI controls disabled. NOT DEPLOYED/PUBLISHED. Direct admin_teleport remains a separately scoped containment proposal; no SQL authored. Regions/nodes/items/creatures unchanged. D remains open, C2 and four F limitations preserved.

D3 local preparation: [direct teleport browser containment](../operations/progression-001G-D3-direct-teleport-handoff.md) prepares exact admin_teleport(uuid,uuid) client EXECUTE revocation, preserving existing service authority/body and ordinary movement. Five isolated SQL tests pass. SQL outside migrations, NOT INSTALLED; hosted privileges/dependencies remain installation gates. D1/D2 not deployed, D open; C2 and four F limitations unchanged.

D1–D3 current rollout supersedes historical preparation statuses above: [rollout and remaining scope](../operations/progression-001G-D1-D3-rollout-and-remaining-scope.md) records owner-reported Edge deployment,0015 installation and Mik manual frontend publication/Admin availability. No comprehensive hosted runtime campaign. Wider D narrow authorities/audit, E legacy detection/bounded repair and F closure remain OPEN. Smallest next implementation candidate: O5 respec-token award after applicable O10/O11 decisions and separate authorization. Convenience inventory/economy/teleport replacements may stay deferred; C2 accepted follow-ups and four F limitations remain.

Current001G-D scope (2026-10-11): [simplified owner-approved policy](../design/progression-001G-D-simplified-admin-policy.md) supersedes approval queues/second-person rules and generalized framework delivery. D1–D3 rollout recorded; remaining mandatory D is a narrow canonical respec-token grant (Steward1/Overlord5, preserved self rules, small private reasoned log/retry protection) plus proportionate known-gap/acceptance review. Disabled conveniences deferred; owner explicitly defers class-access/attribute/resource corrections (not cancelled). Administrative XP grants stay paused; C2 accepted closure and E/F scope/four F limitations preserved. No implementation started.

D4 local implementation: [canonical token award handoff](../operations/progression-001G-D4-respec-token-handoff.md) prepares private authority/service entry, new award-respec-token Edge action and token-only reasoned UI, bounded request replay/canonical progression proof and12-month private reason log. Retired raw grant-respec and all other D1/D2 refusals remain. SQL outside migrations, NOT INSTALLED/DEPLOYED/PUBLISHED; existing cron scheduling and canonical dependencies require installation verification. D acceptance remains open; deferred tools/C2/administrative XP grant pause/four F limits unchanged.

D final bounded review (2026-10-11): [owner-acceptance proposal](../operations/progression-001G-D-closeout-review.md) records D1–D4 rolled out per owner, D4 controls visibly smoke-checked, authenticated awards/runtime/cron unverified. CONDITIONAL GO; D remains OPEN pending explicit acceptance, including retained privileged-delegation uncertainty. Approved convenience/correction/XP deferrals preserved. Next after acceptance: E read-only legacy classifier/bounded individually approved cases, then F final001G closure. C2 COMPLETE and four F limitations unchanged.

Current D closure (2026-10-11): **ENG-PROGRESSION-001G-D COMPLETE WITH ACCEPTED LIMITATIONS**, explicit Mik acceptance in [D closeout/E kickoff](../operations/progression-001G-D-closeout-review.md). Supersedes earlier D-open/conditional wording. D1–D4 rolled out per owner; authenticated token award/refusal/replay, hosted ACL readback, cron execution and v3→v2 uncertainty retained, not PASS. Approved correction/convenience/XP deferrals remain. C2 COMPLETE; four F limitations OPEN; overall001G OPEN. Next existing task E: bounded read-only current-state classification, repair only if individually evidenced/approved; then F closure. No broader security audit prerequisite or repair starts here.

E closeout (2026-10-11): **ENG-PROGRESSION-001G-E COMPLETE WITH ACCEPTED LIMITATIONS**, explicit Mik acceptance. [E2 inventory evidence](../operations/progression-001G-E1-inventory.md):2 current characters, NO ISSUE for checked subset, no provenance/sidecar gaps or flags/anomalies; no repairs required or performed. Separate metadata/inventory snapshots and purged history exclusion accepted. C2/D remain COMPLETE; overall001G OPEN. [Bounded F checklist](../operations/progression-001G-F-closure-checklist.md) prepares final evidence reconciliation/explicit overall owner acceptance, not a new audit or implementation; four F limitations and all accepted/deferred scope preserved.

Final001G owner acceptance (2026-10-11): **ENG-PROGRESSION-001G INCLUDING F COMPLETE WITH ACCEPTED LIMITATIONS**; [final record](../operations/progression-001G-F-closure-checklist.md) supersedes earlier OPEN/conditional phase checkpoints. C2/D/E accepted, E no repairs; four F limitations remain OPEN, v3→v2 uncertainty and all deferrals retained. Administrative XP grants remain paused. Normal gameplay XP earning, including creature kill rewards, is not intentionally disabled by this policy. Its runtime behavior is not established by this closeout. Next proposed001H-H1 is a bounded legacy dependency inventory before removal; uncertain restricted wrappers retained, no broad Authority/Writer Map audit or implementation started.

Progression final staged closeout (2026-10-11):001H COMPLETE by explicit owner retention acceptance; agreed001A–H sequence complete at recorded staged evidence levels, not exhaustive gameplay/runtime/security certification.001G/F/C2/D/E remain COMPLETE; deferred features and four F limitations remain OPEN. [H acceptance/dependencies](../operations/progression-001H1-legacy-dependency-inventory.md) retains legacy restricted/refusal/test-dependent paths including uncertain v3→v2. Future broader Authority/Writer Map entry is existing ENG-LEGACY-001 and its bounded runtime retirement report; no broad audit started. Administrative XP grants remain paused. Normal gameplay XP earning, including creature kill rewards, is not intentionally disabled by this policy. Its runtime behavior is not established by this closeout.

G4A11 preparation: [party movement installed-parity gate](../operations/legacy-001G4A11-party-installed-parity-plan.md) defines three-function catalog evidence and original/already-qualified/divergent disposition. No approved enforced read-only route established; execution and installation not authorized. G4A9-R1/G4-R1/G4-R2/E13 OPEN; G3 deferred/G3D BLOCKED. Rules and runtime unchanged.

G4A12 local integration: [complete source claim/resolver/commit](../operations/legacy-001G4A12-full-claim-commit-integration.md) executes nine full SQL bodies/compositions and actual worker/catalogue/resolver in reduced private fixtures;29 PostgreSQL18.6 tests PASS,12 observed independent-session cases. Full production progression/authority and cross-node commit departure composition remain unproven; adapter refuses those departures before late gates. Next proposed slice: early sorted multi-node commit coverage and arrival callbacks, separately authorized. No rule or production/runtime change. G4-R1/G4-R2/G4A9-R1/E13/G/parent OPEN, G3 deferred/G3D BLOCKED; G4A11 blocked parity gate unchanged.

G4A13 local integration: [in-tick departure/multi-node coverage](../operations/legacy-001G4A13-in-tick-departure-coverage.md) records25 PostgreSQL18.6 tests,11 independent-session blocking cases. Source-generated departures use full commit and arrival under early sorted/revalidated coverage; retained queued-party waiting/parent completion is not invented, and public immediate movement is distinguished. Next proposed slice: canonical reward/progression delegate and required trigger composition, separately authorized; private queued-party support needs explicit disposition before production changes. G4-R1/G4-R2/G4A9-R1/E13/G/parent OPEN, G4A11 BLOCKED, G3 deferred/G3D BLOCKED; no rule/runtime/installation change.

G4A14 local integration: [canonical reward/progression proof](../operations/legacy-001G4A14-canonical-reward-progression-integration.md) records17 PostgreSQL18.6 tests,8 observed independent-session cases. Actual worker death proposal executes full XP/receipt/milestone/resource delegates with real refusal rollback and replay. Reduced fixture, lifecycle, trigger, installed and runtime boundaries remain; no rule or production change. Next proposed slice is guarded creature Admin source/trigger composition, separately authorized. G4-R1/G4-R2/G4A9-R1/E13/G/parent OPEN, G4A11 BLOCKED, G3 deferred/G3D BLOCKED.

G4A15 local integration: [Creature Admin/configuration proof](../operations/legacy-001G4A15-creature-admin-configuration-integration.md) records25 PostgreSQL18.6 tests,8 observed session cases. Complete current Admin handlers and selected role/reward source compose through private guards; full-object healing and partial-save boundaries remain production concerns. Next proposed slice is bounded Admin input/authority contract design and retained-delete/unassignment disposition, separately authorized. No rule/UI/runtime/installation change; G4-R1/G4-R2/G4A9-R1/E13/G/parent OPEN, G4A11 BLOCKED, G3 deferred/G3D BLOCKED.

G4A16 design: [architecture index](../architecture/README.md) and [Admin contract/handoff](../operations/legacy-001G4A16-admin-contract-architecture.md) add two ownership diagrams, source traceability, proposed explicit authoring operations and ordered readiness gates. A-D/replay decisions await owner review; no new policy/rule, code or installation. Next action is owner disposition before separately authorized local work. All G4/G3/E13 OPEN/BLOCKED/deferred dispositions preserved.

G4A17 approved design: [source-to-operation readiness plan](../operations/legacy-001G4A17-admin-implementation-readiness.md) and [canonical Admin policy](../design/game-engine.md#approved-creature-admin-contract--not-implemented) record owner A-D/replay approval. Eight candidate interfaces, one narrow consequential receipt recommendation and five implementation slices remain unimplemented; exact retention/cleanup pending. Next proposed slice is separately authorized local metadata/containment proof, not production RPC activation. G4-R1/G4-R2/G4A9-R1/E13/G/parent OPEN; G4A11/G3D BLOCKED; G3 deferred and all prior limitations preserved.

G4A18 proposal: [simplified Admin/HP plan](../operations/legacy-001G4A18-simplified-admin-hp-proposal.md) replaces the unstarted G4A17 next proof with two implementation slices. One action-based Admin boundary/shared existing HP integration recommended; narrower config/create/delete replay requires explicit approval, so G4A17 policy remains binding. No rule/runtime/status closure; all prior OPEN/BLOCKED/deferred findings preserved.

G4A19 owner-approved change/local implementation: [handoff](../operations/legacy-001G4A19-simplified-admin-implementation.md). New default2% maxHP per4eligible seconds replaces60s/5%-per-minute design; G4A18 simplified replay approved. One action RPC/accounting/DML-containment candidate and gated existing clients implemented locally, not installed/published. Next finish existing transition/projection/boss compatibility, then controlled database-first cutover; G4-R1/G4-R2/G4A9-R1/E13/G/parent OPEN, G4A11/G3D BLOCKED, G3 deferred and prior limitations unchanged.

G4A20 [partial integration](../operations/legacy-001G4A20-shared-hp-integration.md): four-second accounting exercised through existing full-source adapters; projected protected edits, boss acceptance validation, safe-ended transfer and maintenance replacement candidate added.49 native tests pass. Public transition hooks are not fully authored; retained creature engagement prevents the hostile-retreat recovery scenario. Installation/activation NO-GO. Next resolve quiescent ending and promote existing hooks; no new scheduler or HP owner. All prior OPEN/BLOCKED/deferred dispositions preserved.

G4A21 [public-source integration](../operations/legacy-001G4A21-public-hp-integration.md) locally resolves retained engagement after pending work and wires accounting into the actual public entry/hostile/claim/commit/movement/arrival/respawn composition. Consolidated forward candidate replaces uninstalled prior candidates. Native tests exercise direct function identities and complete source bodies with declared fixture substitutions. Next exact candidate/parity review; no automatic installation, deployment or gate enablement. All earlier OPEN/BLOCKED/deferred statuses preserved.

G4A22 [release procedure](../operations/legacy-001G4A22-creature-hp-release-readiness.md): candidate unchanged; installation BLOCKED on the unestablished permitted read-only route, fresh installed/caller/party parity and forward recovery review. Next concrete action is operator route attestation and bounded metadata export. Database-first/Edge-second/compatible gate/Mik manual publication only under later authorization; no implementation or prior risk closure.

G4A23 [Lovable operator handoff](../operations/legacy-001G4A23-lovable-installation-handoff.md) and [inspection prompt](../operations/legacy-001G4A23-lovable-inspection-prompt.md) prepare the existing G4A22 gates for Lovable-native supported read-only inspection. Route/parity remain unestablished; no installation/deployment/activation authorized. Candidate and all existing dispositions unchanged.

G4A24 [artifact preparation](../operations/legacy-001G4A24-artifact-preparation.md): separate guarded party result qualification and consolidated HP candidate with approved wake-healer browser EXECUTE revocation. Local preparation only; no new rules or hosted installation. Existing G4A9-R1/G4-R1/G4-R2/E13 and release gates remain open.

WOV-IDEA-015 follow-up (2026-10-20): [canonical base-crafting restoration prepared](../operations/idea-015-base-crafting-handoff.md); confirmed 503 cutover fence, atomic private XP integration, original tier costs/25XP preserved. IN PROGRESS only for bounded accounting/replay/refusal acceptance: 0025/Edge delivered and Mik reports manual Publish plus production item creation/XP success; [runtime evidence and separate WOV-IDEA-013 equipment fix](../operations/idea-015-runtime-equipment-regression.md). Other crafting, prior ENG-LEGACY-001 closures and open findings are unchanged.

WOV-IDEA-033 (2026-10-21), IN PROGRESS for remaining acceptance:0026 installed and Edge deployed per [delivery evidence](../operations/idea-033-edge-deployment-result.md); Mik reports manual Publish, normal gem application/+1 attribute/XP success and no unexpected HP/CP/MP changes. Exact consumption deltas, UUID replay/conflict/refusal, hosted concurrency and live revision identity remain unverified. [Runtime evidence and blocker investigation](../operations/gem-runtime-and-gameplay-blockers.md). Salvage is intended, not exact accounting verification. No parent/domain closure or unrelated deferral changes.

Gameplay blockers (2026-10-21): [bounded investigation](../operations/gem-runtime-and-gameplay-blockers.md) reuses ENG-PROGRESSION-001E/001F for canonical class-command activation and WOV-IDEA-025 for disabled admin material-grant replacements; new WOV-IDEA-034 tracks ordinary player teleport failure with unknown cause. Shared command activation must not silently enable allocation/respec/Renown. Recommended salvage-first narrow grant then class activation readiness; obtain teleport error evidence in parallel when authorized. No implementation/activation authorization or prior closure change.

WOV-IDEA-025 material-only preparation (2026-10-21): local implementation requested, [policy gate](../operations/idea-025-admin-material-grant-proposal.md) BLOCKED before authoring SQL/Edge/frontend because material-specific per-role caps are not approved. Existing Steward self-denial and flagged Overlord own rewards are settled; retired hybrid gems excluded from initial salvage/six-gem proposal. Other conveniences stay deferred, prior D closure unchanged. Owner cap decision precedes local implementation; no hosted authorization.

WOV-IDEA-025 material slice (2026-10-21): owner approved exact caps/seven keys; previous policy BLOCKED gate is superseded. [Local atomic grant, private audit/retention, existing admin-users and UI retry recovery prepared](../operations/idea-025-admin-material-grant-handoff.md). IN PROGRESS; no installation/deployment/manual publication/live grant.17 PostgreSQL18.6 tests include7 observed independent-session cases; reduced schema/cron double, not hosted proof. Other conveniences/prior closures and limitations unchanged.

WOV-IDEA-025 live evidence (2026-10-22): [owner-observed Admin access and salvage grant to own character in the manually published game](../operations/idea-025-admin-material-grant-handoff.md#owner-observed-live-salvage-acceptance--2026-10-22). Reuses verified0027/admin-users deployment records; PARTIAL acceptance / IN PROGRESS, gem/replay/conflict/refusal and broader runtime gaps retained. Prior preparation-only/publication-hold text is historical, not a current claim that no live salvage grant occurred. Low-priority UI items stay under ENG-UX-001, existing priorities unchanged.
