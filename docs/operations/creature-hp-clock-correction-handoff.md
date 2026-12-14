# Creature HP clock correction — scoped handoff

## Reviewed source and scope

Starting source `fe8510a4bc31e45f91571122cb380aa7bd8fd472`; locally available `origin/main` is `99d8fde506d5ccebcb4061de74d26c8f45cc49ae`, an ancestor. Project-state basis `99d8fde5` is an ancestor too. No fetch/push is performed here; repository transport belongs to the platform. No unrelated worktree edits existed.

ENG-ATTR-003 stabilization and existing ENG-LEGACY-001 creature HP composition; specification sections Approved creature HP contract, Approved Creature Admin contract, Engine principles and authority, One authoritative world heartbeat, Failure/diagnostics/verification. Rules are preserved. No combat resolver, progression, rewards, catalog values, ownership, default privileges, role, job or frontend change. Mik accepts multiplayer untested for completion of the current stabilization, 2026-12-14 09:07UTC; publishing statement is intent, not completed-publication evidence.

The reproduced failure and preceding player movement/victory/WIS evidence remain in [bounded live acceptance](attribute-redesign-live-acceptance-2026-12-14.md). The historical competing live transaction remains unknown.

## Artifacts and local checks

| Artifact | Purpose | SHA-256 |
|---|---|---|
| `docs/operations/creature-hp-clock-correction.sql` | Exact forward replacement of three callers, standard Drizzle outer transaction | `b636105e42ec5048d45390d14605d61fe5f9a8104bdec319af88255dd8442336` |

Signatures: `creature_hp_account(jsonb)`, `creature_hp_maintain()`, `admin_creature_mutate(text,uuid,jsonb,jsonb)`. Accounting explicitly acquires its existing coverage before sampling current time. Maintenance samples once after all discovered locks and revalidation. Current V3 Admin samples after coverage/row locking and uses one timestamp for settlement and the associated cursor reset; create uses one timestamp for both initial cursors. Metadata-only/refusal/no-op branches remain unchanged.

The artifact pins all three before/after bodies plus unchanged `creature_admin_cover` and `creature_regen_settle`. It requires asleep/maintenance/no live claims and verifies unchanged OID, owner, complete ACL, SECURITY DEFINER, fixed search_path, volatility, arguments, return type and language inside the same transaction. No top-level BEGIN/COMMIT, registered migration/history or generated types are prepared manually.

| Function | Before prosrc MD5 | Expected after prosrc MD5 |
|---|---|---|
| account | `8d57c37f9dda692ffdad621a301f21bf` | `613ac8fc65466a97ff2bde3130717609` |
| maintain | `9bb73601df0a069beee48413c113ef37` | `add1475423f93ee14ab3382aa89cf14c` |
| Admin V3 | `b32cef31cf8a5876539bb102ad023b4b` | `1c8e8ad643d24b0967378dde8839bb41` |

Unchanged settlement MD5 `06d257c8a67354a4e2bb3b961dbcc978`; coverage `24fda70c8450f8488b8493205e8cfbbe`. Keep explicit NULL/infinite/backward cutoff refusal; do not clamp stale cutoff or restore historical credit.

`node --test scripts/proofs/creature-hp-clock/postgres.test.mjs`: 14/14 pass. Original race is reproduced before applying the complete exact artifact to a disposable localhost cluster. Corrected accounting, maintenance and protected Admin each pass an observed `pg_blocking_pids` wait. Tests cover max/rate missing-HP preservation, old-rate settlement/fraction discard, no-op replay, generation/quiet initialization, four-second boundaries/fraction carry, projection/claim fencing, dead creatures, create cursors, unchanged ACLs and deliberate late-failure rollback. Actual source functions are loaded; dependent Auth/authorization/blocker/catalog tables use disclosed local doubles. Full production trigger/party/teleport/commit composition and hosted concurrency are not proved by this fixture. Clusters stop in test cleanup.

## Minimal hosted verification and ordered delivery

Read inspection at09:09:37.952536UTC: all five pinned bodies match; postgres owner, SECURITY DEFINER and `pg_catalog, public, pg_temp` paths. Three helpers retain postgres and existing project-internal platform EXECUTE only; Admin additionally retains authenticated EXECUTE. This task preserves those installed grants, introduces none and does not extend earlier exceptions. World asleep/maintenance,0 live claims,53 history rows; tail53/52/51 hashes match cohort/private-backup/cutover artifacts. Existing retention jobs1209/1226/1350 observed. Two preliminary inspection queries used incorrect settings table/column names and failed read-only; corrected single-result JSON inspection is the evidence.

1. Before approved installation, refresh those pins, quiet controls, complete ACL/effective application denial, executed history prefix and preservation fingerprints of creatures, characters, inventory and Combat2 state.
2. Install exact artifact once through the standard Lovable custom-SQL Drizzle lane only after Mik's explicit artifact approval. Compare generated SQL bytes/hash, one appended ledger row and unchanged previous prefix; verify all expected bodies/security and unchanged data fingerprints.
3. Edge/frontend N/A: no new deployment or publication is needed for these SQL-only caller corrections. Mik handles frontend publication independently.
4. Under existing bounded gameplay permission, verify player movement/departure and an active-fight reload, then return the character safely and restore asleep/maintenance/original three daily jobs/no live claims. Do not reset progression, grant test gear, impersonate another user or change roles.

## Authorization, STOP and recovery

Preparation and read inspection are authorized. Mik approved the exact-artifact installation at09:13UTC via the question card; installation and bounded departure verification are authorized, not yet executed. STOP on source/hash drift, failed guard, unexpected ACL or history/data change; inspect outcome before any retry. Do not replay historical migrations, weaken guards, change global roles/default privileges or repair history. No persistent rewind. Any forward repair needs its own review.

Remaining limitations: multiplayer explicitly accepted untested; class/high-level balance and equipped-item live feedback need appropriate independently controlled characters/gear. Latencyprobe's transition respec still needs another authorized administrator, preserving self-reward refusal. Active-fight reload and post-correction departure are not yet checked in this handoff.