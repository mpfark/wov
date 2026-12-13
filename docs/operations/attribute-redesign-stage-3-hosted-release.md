# ENG-ATTR-003 hosted continuation

## Reviewed source and scope

Starting source: `0d4d6000fba16de457e2f5a60ccb2e34bd2e1c7e`, also the locally observed `origin/main`. Recorded `based_on_source_sha` is an ancestor. No fetch was performed because this environment leaves repository synchronization to the platform. Prior reviewed implementation: `f3be160494b51e334dd10ea5b6b1f9aca3ad3748`.

This continues the [preparation handoff](attribute-redesign-stage-3-handoff.md). Engine sections and roadmap IDs are unchanged: Resources and attributes; Raw attributes; Combat resolution; Effects and stances; Progression and rewards; Rewards and unique items; Failure, diagnostics and verification; ENG-ATTR-003/ENG-FAMILIARITY-001/WOV-DIR-ATTR-001. No additional engine rule or heartbeat change is introduced.

Mik authorized the original SQL transition at20:22UTC, matching combat-worker deployment after verified SQL at20:24UTC, and cohort installation/one-time respec awards after verified SQL at20:26UTC. Mik approved the exact corrected candidate20:29UTC, private-backup ACL correction20:32UTC, existing Steward grant action and bounded own-character test window20:35UTC. No approval is inferred for different bytes.

## Artifacts and local checks

| Artifact | SHA-256 | Purpose |
|---|---|---|
| `attribute-redesign-stage-3-cutover.sql` | `25cb98df8e5b988ccc252d6bbdc627cc2acbfa7861b9e0b7eed2482a723ea92f` | Original preserved reviewed candidate; rejected atomically by live catalog guard |
| `attribute-redesign-stage-3-cutover-hosted.sql` | `c0e3fccc6be3b4cfb4c169757763d3b2d4d31eee89f20917062068321ae19717` | Separately reviewed candidate against observed catalog; installed0050 |
| `attribute-redesign-stage-3-respec.sql` | `2f98a2767cf903ca7d24dd6c926104b35e3bf8cb3df09c347d3fa7f4c039a1cc` | Unchanged approved cohort artifact; only after verified cutover |

The hosted derivative changes ten expected fields on existing patch rows (Grand Finale amount note; Consecration description/tooltip; Battle Cry ability description/tooltip/config; Rend description/tooltip; Grand Finale base amount note; Rend base description). It also adds one missing guarded Battle Cry base reconciliation from the observed `applies_crit_reduction:true` and generic description to the already reviewed canonical `crit_chance_reduction_pct:0.1` and description. Every existing post-image, class/resource formula, function MD5 guard and preservation/access rule is unchanged. Original files/fixtures and migration history are preserved.

All36 abilities and28 referenced bases were read and compared semantically with the preparation fixture. Numeric JSON scale differences are not semantic drift; MD5 of JSON text is unsuitable for this comparison (e.g.0.250000 versus0.25). Meaningful differences are confined to the four identities above. The new hosted fixture is public catalog data, not player data. Nine native PostgreSQL17 tests pass against it, including exact canonical catalog equality, character preservation, resource settlement/gear, Force Shield, WIS−5/0/1/10/25, replay and private access. The harness additionally verifies rollback on an unreviewed Grand Finale note. This is local proof, not hosted gameplay.

## Minimal hosted verification and ordered delivery

Read-only20:23:14UTC: Cloud reachable; world asleep; zero live claims/fighting players; Familiarity config1. Read-only20:24:13UTC: maintenance, soak off; only three daily retention jobs, no combat scheduler;8 character rows;36 active assignments; expected class bindings and poison stack before-image; all seven definition MD5/owners/security/settings/ACL match preparation.

Before-preservation fingerprints:
- Character attributes/level/XP/discretionary pools/respec/BHP/Renown: `c28273cc5097db62107bb1caf34b3b4d`.
- Full inventory: `b7f37674243f29ef3d154a0f4336f115`.
- Creation origins: `ba4d631115b2b736f5f839422f064481`.
- Invested progression: `2bba6e1bdfd482ac83dd32ee781d9938`.
- Species progress: `8c15f59637c8aba3f9bf093fa6310c13`.
- Family progress: `313f228ab50c65f708f84fec02ed1046`.

Original standard Drizzle invocation rejected at Grand Finale (`6fd94057-a79d-46b4-a939-2e68f0cf5823`) with `ability before-image mismatch`. Read-only20:24:29UTC confirmed rollback: no backup table; config remains1;50 history rows; character and inventory fingerprints unchanged. Tool reports failed migration/history removal; worktree shows no generated migration/type changes. No retry with altered bytes was attempted.

## Installed SQL, access and preservation

At20:29:41UTC the world remained asleep/maintenance, zero fights/claims, history50 and all seven MD5 guards matched. Standard Drizzle installed0050 from exact approved bytes; generated file and history51 hash equal `c0e3fccc6be3b4cfb4c169757763d3b2d4d31eee89f20917062068321ae19717`. Prior history50/49 hashes unchanged. At20:30:10UTC all six listed preservation fingerprints still matched; config2/denominator50; initial remainders zero; backup counts38 abilities/35 bases/8 classes/5 statuses/7 functions. No attribute/investment/XP redistribution occurred.

All six patched definition hashes match locally reconstructed exact definitions; new Familiarity prosrc MD5 `393cf5f8da957e985f9e169d937972cf` matches exact candidate. Owners/DEFINER/search paths/previous function ACLs preserved. Application-role graph had zero privileged inheritance paths. Private Familiarity remains anon/authenticated denied and service allowed; inherited pre-existing platform function grants were unchanged, not expanded.

Backup table initially inherited direct extra SELECT/INSERT grants to platform roles despite RLS/no player access. Activation stopped for explicit disposition. Mik approved removing only those grants.0051 installed exact correction SHA256 `3d350443989c4a9abda7b02f136b66e250e2554f4073681270ad056b5ed9614a`; resulting ACL only postgres+service_role, RLS on/no policies/anon and authenticated denied. Ten native tests now pass, including grant-removal/replay/unchanged backup rows.

Independent gear-aware read checked eight characters: zero MaxHP/CP/MP formula mismatches or over-cap rows. All36 abilities/28 referenced bases semantically match canonical post-images. Existing hosted validator synchronizes effect_config.accuracy_stat to explicit accuracy_stat; Power Strike's raw source still had dex despite explicit str. Corrected only that stale raw field to str, regenerated publication; runtime records unchanged except sourceHash. Added authoring regression and observed accuracy-normalizer dependency double to native fixtures.189 focused semantic/mirror/golden tests pass; no additional SQL required.

0052 cohort installed exact SHA256 `2f98a2767cf903ca7d24dd6c926104b35e3bf8cb3df09c347d3fa7f4c039a1cc`; table postgres-only, RLS/no player access; wrapper postgres/service-only, anon/authenticated denied. Final official types SHA256 `6154656a69e681f006d208b196db1e102691ee908256d2d642ac0b2c49438f40`.

## Deployed workers

Actual existing Edge entrypoints are `combat2-tick-once` and `combat2-dispatch-once`, not abbreviated names in the earlier preparation/card. Deployed only those two after SQL verification. Platform reported success; submitted source SHA256 tick `628b09fae578a0eb734c5b8d99b6c873d3de6fe1d686eaba7068323acb369e7a`, dispatch `9807fe76876df9095c8c0d0e4720f87c4b70281d75659457b03ac03745b0c1e7`. Both GET405 and explicit invalid-auth POST401 exercised deployed boundaries. These are submitted source hashes, not an independently downloaded live bundle hash. Scheduler/auth configuration unchanged.

## Respec and bounded live results

Self-session resolved to a verified-email Steward owning Latencyprobe, not Overlord or Calikon owner. No roles were changed. Tool calls without preview auth returned401 and awarded nothing. Mik approved the existing Steward action instead of role elevation. Signed-in browser then submitted the eight frozen stable request IDs through existing admin-users award-respec-token. Seven committed, seven repeats replayed, balances remained exactly1. Latencyprobe refused self_reward_denied, balance0. Seven installed admin award logs/progression receipts joined exactly by character/request/actor/amount and were recorded as complete in cohort; Latencyprobe remains pending with refusal. No automatic attribute rewrite, respec-use or guard bypass. Another authorized administrator is needed for that one grant; the installed Overlord wrapper was not invoked.

Mik approved brief wake/open and restoration. The wake command creates its existing maintenance jobs plus existing2s scheduler; no new timing system. Own-character desktop test had transient selection after wake and stale location presentation during rapid movement. Ordinary server movement receipts committed, but presentation did not establish smooth end-to-end play. Switched to the same authenticated combat2_depart/combat2_engage commands, no raw character writes. Wolf engagement accepted in encounter `da1331b8-c428-4475-ab22-1668f5c1ef66` at20:43:31UTC. Four new rounds1751–1754 committed20:43:31.773/33.928/35.723/37.905UTC (intervals2.154/1.795/2.182s). Unarmed L1 Wayfarer hit6/1/1/miss, Wolf killed tester at round1754. An immediate departure probe during active fight returned backward cutoff; not resolved or classified as unrelated from insufficient evidence.

The server-check script's async wait_for_function produced an early result (HP27/XP38); it is explicitly not accepted as fight-completion evidence. Fresh read later confirmed four batches and HP0. Player-facing death/Respawn browser test then passed, no raw recovery: returned Hearthvale with1/27HP,49/49CP,135/145MP,XP38,12gold loss. Peaceful screen visible, no stuck awaiting-state notice; later eligible regeneration reached5HP/145MP.

At20:44:28UTC verified restored asleep/maintenance, zero combat scheduler/live claims, exactly original three daily retention jobs; tester alive at Hearthvale. Shutdown used existing function after mode closure; no progression rewind. Full smooth combat display, multiplayer, high-level/class-ability balance, WIS victory/rank-up and optional respec-use remain unverified. Frontend remains ready for Mik manual publication, not published by Lovable.

## Authorization, STOP and recovery

STOP occurred as required on catalog mismatch. There was no data rewind, guard weakening, permission repair, historical replay, Edge deployment or frontend publication. The original artifact remains rejected; approved derivative0050 and approved access correction0051 are installed/verified,0052 cohort installed, two workers deployed. One self-reward refusal and broader gameplay acceptance remain open. Subsequent approvals did not waive SQL verification. Any unknown current role/dependency/runtime state needs its narrow fresh check rather than inferred source evidence.
