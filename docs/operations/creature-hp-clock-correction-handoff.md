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

## Installation result

Exact reviewed source commit `237cfbfd6055056cc53d09079a01f2130234581b` installed after Mik's09:13UTC approval. Tool produced `drizzle/migrations/0053_creature_hp_post_lock_clock.sql`; source/generated bytes match SHA256 `b636105e42ec5048d45390d14605d61fe5f9a8104bdec319af88255dd8442336`. Journal idx53/when1797239637074; ledger row54 has the same hash. Prior53-row prefix MD5 `eeaa9410f31dc96bba3bc888d79f5805` unchanged; journal prefix exact and new snapshot links to0052. Official types regenerated with unchanged SHA256 `6154656a69e681f006d208b196db1e102691ee908256d2d642ac0b2c49438f40`.

Inspection09:13:51.047203UTC / post-install09:14:11.555129UTC: all three after-body MD5s match the table; settlement/coverage pins unchanged; complete ACLs, postgres owner, definer, fixed search_path and anon/authenticated/service effective execution unchanged. Private helpers deny all three application roles; Admin retains authenticated only among them. No permissions/roles/defaults changed. All six data fingerprints identical:

| Data | Before = after MD5 |
|---|---|
| creatures | `5d5dbff494f9e725155026ad3c0ccad4` |
| characters | `e44e347d10d273f0c19097acbb7154ca` |
| character_inventory | `45a0ca4c568da23b7ac578fc4acbb1cc` |
| node_encounter | `78c1da307edc7a6f6e3249010f6b5bab` |
| node_creature | `3949dff310f84236045265e2d4006268` |
| node_reward_claim | `5569de49a63ab9566071661409b391f5` |

Quiet state remained asleep/maintenance/no live claims at installation.207 focused source tests pass:147 departure/party-departure/entry/delivery/movement/golden-master/edge-mirror/raw-attribute,23 delivery-session/visible-log/session-boundary/no-emoji and37 class-primary/catalog/boss-catalog cases, alongside14 native cases. Source build checks pass. A preliminary preservation query guessed the inventory table name incorrectly and failed read-only; corrected `character_inventory` inspection is the evidence. No Edge deployment or frontend publication occurred.


Publication read during this turn confirms Mik manually published source `fe8510a4bc31e45f91571122cb380aa7bd8fd472` at09:08:18.676256UTC, public visibility. No AI publication occurred. The SQL-only correction does not require another frontend publication.


## Bounded runtime verification — ongoing window

The first combined browser check used a60-second job limit including OOC healing and was terminated after a visible first Wolf round, before reload verification finished. World was immediately restored asleep/maintenance via the existing shutdown action. Latencyprobe died during this permitted gameplay window. A follow-up recovery script initially tried character entry while the world slept (selection correctly stayed closed); fixed by observing the completed ordinary wake receipt, not changing game logic. Normal player Respawn committed `001bf20d-9fdb-4ee3-b477-e1f5610e9ada`, cost10gold, restored1HP at the starting square. A second departure script incorrectly awaited only Combat2-prefixed attack RPCs; the actual existing active-encounter action uses `combat_intent`, so that script waited8seconds rather than departing and the character died again. World was closed again; no application fault or clock-refusal is inferred from those test mistakes.

The corrected test uses the actual `combat_intent`/`combat2_engage` response, observes a visible round, and departs immediately. Normal Respawn `20af108d-e7b9-4ff9-abe9-f9279d72dffb` cost9gold; ordinary OOC regeneration reached32/32HP. Three ordinary movement receipts led to Wolf, queued intent `9ab207c5-7f7e-4819-b9bb-e4420e4b3a00`/seq284, one visible round, then immediate departure `dd623163-b7d6-477e-ba33-857d5b60eec0` committed with5MP cost and no backward cutoff. Player screen showed The Western Arch and Peaceful; two ordinary east movements returned the living character to the original starting square. Browser page errors zero. Evidence: `/tmp/browser/hp-clock-depart/out.txt`, `departure.png`, `returned.png`. The historical race is proved by independent local sessions, not claimed observed in Cloud.

Active-fight reload is being checked separately; final cleanup and character/world values will be recorded below. No progression reset, gear grant, role change or other-owner gameplay was used. Total gold so far108→89 consists of the two normal respawns; XP14 unchanged.


## Final acceptance and restoration

The separate active-fight reload check passed: queued intent `c63aa16c-0275-49bb-bdbf-6c39e492044f`/seq285, reload/reentry at the Wolf node omitted earlier visit movement log, then a new visible round arrived. Immediate departure `2998dc67-199c-449b-b3c1-089f3bbf4f05` committed with5MP cost; player screen became Peaceful at The Western Arch. Two ordinary moves returned the living character to the original starting square. No backward cutoff, no page errors. Evidence `/tmp/browser/hp-clock-reload/out.txt` and `/tmp/browser/hp-clock-depart/departure.png`/`returned.png`; both corrected checks exit0. This verifies fresh-visit behavior during an active fight, not a guarantee that every transient transport/lock branch was observed.

At09:23:03.589906UTC after existing shutdown: asleep/maintenance,0 live claims, exactly original retention jobs1209/1226/1350,54 history rows. Latencyprobe living13/32HP,53/53CP,147/147MP,14XP,89gold, original starting square. XP unchanged;19gold total lost in the two earlier normal respawns. No progression/resource reset or equipment grant. The short post-correction departure and active-reload acceptance is complete; full class/high-level balance, rank-up, live equipped-item pulse and multiplayer remain explicitly unverified. Multiplayer is accepted untested by Mik, not a blocker for this scoped stabilization closure. Latencyprobe's transition respec remains for another authorized administrator.

228 selected source tests plus14 native PostgreSQL tests pass (242 total). Platform build OK; documentation generation/check pass. Exact installed0053, generated types, published frontend and bounded gameplay evidence are recorded independently in project state. No Edge deployment or new frontend publication was performed. Next owner-dependent actions are the other-admin token and optional broader balance/gear testing; do not treat them as unresolved defects in this three-caller correction.
