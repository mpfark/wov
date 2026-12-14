# ENG-ATTR-003 bounded live acceptance — 2026-12-14

## Reviewed source and scope

Mik authorized investigation, ordinary gameplay and temporary opening/restoration at08:49UTC. Reviewed source and locally observed origin/main: `99d8fde506d5ccebcb4061de74d26c8f45cc49ae`. Project-state basis `10579c09d89f4a16f1cf50643a613698da107a75` is an ancestor. No fetch/push was performed: repository synchronization belongs to the platform. No unrelated worktree changes existed.

Related IDs: ENG-ATTR-003, ENG-MOVE-001, ENG-RT-001 and ENG-FAMILIARITY-001. Specification sections: Engine principles and authority; One authoritative world heartbeat; Movement and party movement; Resources and attributes; Rewards and unique items; Failure, diagnostics and verification. All engine rules preserved. This task changes operational evidence only; no SQL definition, migration, Edge source, frontend logic, permission or publication change.

Reuse the installed/deployed evidence in [hosted continuation](attribute-redesign-stage-3-hosted-release.md). No historical migration, cutover or respec award was replayed.

## Minimal hosted verification

At08:50:49UTC: world asleep, maintenance, three daily retention jobs, acting owner has one live character, Latencyprobe, level2,32HP/53CP/147MP,5XP,108gold, at starting square. These values differ from the previous day's report; no rollback to that report's values was attempted.

Signed-in browser uses the requesting owner. Initial test scripts mistook the temporary disappearance of “Awaken the Realm” during its loading label for completed wake and looked for a tablet-only movement pad at1280px. Those failed checks are not application-failure evidence. A fresh wake receipt at08:55:14UTC returned awake and a separate world read confirmed awake. Corrected checks use completed wake/character entry and documented keyboard movement.

### Movement and active departure

Ordinary keyboard movement produced committed receipts and correct node descriptions/headings. Two different nodes both have the authored name “Hearthvale Square” (`b0000000-0000-4000-8000-000000000001` and `08b74a2d-0c80-439b-8557-bc4742252baa`); their descriptions and connections change correctly. No content rename was made.

Latencyprobe entered the ordinary Wolf node and Attack submitted the existing owner-validated attack intent. Accepted request returned queued, seq282, reentered, encounter `da1331b8-c428-4475-ab22-1668f5c1ef66`. A visible committed round showed a miss and9damage from Wolf. Keyboard east then committed immediate departure, cost5MP, request `8c8fc937-fbed-4fcb-9995-82cf4ed369cd`. The player screen showed The Western Arch,23/32HP, and Peaceful. No backward-cutoff failure occurred in this window.

The earlier backward-cutoff incident remains a concurrency defect candidate, not a confirmed fix. Fresh installed reads show `creature_hp_account(jsonb)` uses transaction-start `now()` after coverage locking, and `creature_regen_settle` rejects a cutoff older than its durable cursor. Three isolated PostgreSQL tests now reproduce the older-transaction/newer-commit failure with the actual source helpers, verify a fresh transaction succeeds without healing a blocked creature, and preserve explicit backward-cutoff rejection. The historical live competing transaction is still unknown. Fresh caller inspection also found `creature_hp_maintain` and `admin_creature_mutate` use transaction-start timestamps for settlement; any reviewed forward correction must cover those callers and related cursor resets consistently. No guard was weakened and no speculative replacement was installed.

### Natural Rat victory and fresh log

The player walked six ordinary adjacent transitions from Western Arch to The King's Pastures. The aggressive level1 Rat initiated through existing arrival/intent authority. Four visible rounds completed; the log showed exactly one reward/death paragraph: **You killed Rat and gained 9 XP.** No separate gain-XP or creature-death summary appeared. The character survived at2/32HP; gold remained108, XP moved5→14. No invented gold/renown was displayed.

Committed claim at08:58:51.565294UTC: `5091c772-fb17-44b5-8c27-3206c58ecf21`, encounter `16ca9a18-614c-47b6-979a-fd23912a6201`, creature `772232cd-54c0-4bf3-abe5-45d1c7a18192`, spawn3,9XP/0gold, killer true. Refresh returned character selection without old lines. Re-entering the same character/node still showed no old Rat reward, then ordinary movement returned to the starting square. Active-fight reload is not covered by this completed-fight check.

### WIS learning

Exactly one linked private award row `48dc1630-311c-4fd8-aa28-c21c4f59f265` exists for the new claim, config2, effective WIS9, multiplier1.152542372881356. Species exact4.610169491525424, whole4, remainder0→0.6101694915254238. Family exact2.305084745762712, whole2, remainder0.3050847457627119→0.6101694915254238. Durable journal last-creature/last-at match Rat and the claim time. No rank was crossed; rank-up and multiplayer learning remain unverified.

## Restoration and checks

Existing shutdown RPC refuses direct owner-browser execution; its permission was not changed. Authorized world-control restoration used the supported Cloud data-mutation lane and the existing shutdown action, as in the previous bounded test. At08:59:36UTC: asleep/maintenance, zero live claims, exactly the original three daily retention jobs, no combat scheduler. Latencyprobe alive18/32HP,53/53CP,147/147MP,14XP,108gold, back at starting square. HP recovery was ordinary settlement, not a raw character write. No progression or equipment reset.

Local checks on reviewed source:63 movement/entry/resource/delivery/equipment-routing tests;133 raw-attribute/golden-master/Edge-mirror tests;15 reward-focused presentation tests. All211 selected tests passed. Three permanent local PostgreSQL clock tests also passed via `node --test scripts/proofs/creature-hp-clock/postgres.test.mjs`; the initial Bun invocation was incompatible with node:test hooks, its disposable cluster was explicitly stopped, and the corrected Node run stopped its own cluster. The44 other presentation cases were not run by the focused name filter; the earlier known static creatureHpOverrides expectation is not claimed repaired. Platform build checks and project-state generation/validation accompany this documentation commit.

## Authorization, remaining work and next action

- Equipment flash not live exercised: the requesting character has no equipped items. Earlier component/routing proof remains valid; no test gear was granted or crafted.
- Class abilities/high-level balance need suitable characters; multiplayer needs independently participating players. No other account was selected or impersonated.
- One respec still needs another authorized administrator; Steward self-reward restriction remains intact. No role elevation or self-award bypass.
- One successful departure does not prove all lock races. Local independent-session clock failure is reproduced; a consistent forward correction still needs exact artifact review/approval. Active-fight reload remains open.
- Frontend publication remains Mik's manual action. No publication or new deployment occurred.

This bounded ordinary-flow acceptance is complete; full ENG-ATTR-003 release acceptance is not. The safe next action is an exact reviewed clock correction across the three settlement callers, followed by separately approved installation and bounded verification; remaining gameplay acceptance needs the characters/participants above.
