# ENG-ATTR-003 hosted continuation

## Reviewed source and scope

Starting source: `0d4d6000fba16de457e2f5a60ccb2e34bd2e1c7e`, also the locally observed `origin/main`. Recorded `based_on_source_sha` is an ancestor. No fetch was performed because this environment leaves repository synchronization to the platform. Prior reviewed implementation: `f3be160494b51e334dd10ea5b6b1f9aca3ad3748`.

This continues the [preparation handoff](attribute-redesign-stage-3-handoff.md). Engine sections and roadmap IDs are unchanged: Resources and attributes; Raw attributes; Combat resolution; Effects and stances; Progression and rewards; Rewards and unique items; Failure, diagnostics and verification; ENG-ATTR-003/ENG-FAMILIARITY-001/WOV-DIR-ATTR-001. No additional engine rule or heartbeat change is introduced.

Mik authorized the original SQL transition at20:22UTC, matching combat-worker deployment after verified SQL at20:24UTC, and cohort installation/one-time respec awards after verified SQL at20:26UTC. The corrected candidate has its own review card; no approval is inferred for different bytes.

## Artifacts and local checks

| Artifact | SHA-256 | Purpose |
|---|---|---|
| `attribute-redesign-stage-3-cutover.sql` | `25cb98df8e5b988ccc252d6bbdc627cc2acbfa7861b9e0b7eed2482a723ea92f` | Original preserved reviewed candidate; rejected atomically by live catalog guard |
| `attribute-redesign-stage-3-cutover-hosted.sql` | `c0e3fccc6be3b4cfb4c169757763d3b2d4d31eee89f20917062068321ae19717` | Separately reviewed candidate against observed catalog; not installed yet |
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

Next, after corrected-candidate approval: freshly recheck quiet-world state, seven definitions and unchanged50-row prefix; apply exact corrected source through standard Drizzle; verify appended identity/hash and prior prefix; verify installed definitions, catalog post-images, character/progression preservation, clamp-only derived resources, learning defaults and effective permissions. STOP on any discrepancy.

Actual existing Edge entrypoints are `combat2-tick-once` and `combat2-dispatch-once`, not the abbreviated names in the earlier preparation handoff/card. They correspond to the intended two existing combat workers; no new function is to be created. Deployment follows verified SQL only; maintain scheduler/auth configuration and verify GET/unsigned POST refusal without gameplay writes. No deployment yet.

Cohort/award and bounded gameplay remain downstream. No world-control, combat, creation, respec-use or multiplayer operation has been exercised. Frontend publication remains Mik's manual action after a compatible backend.

## Authorization, STOP and recovery

STOP occurred as required on catalog mismatch. There was no data rewind, guard weakening, permission repair, historical replay, Edge deployment or frontend publication. The original artifact remains rejected; the separately hashed derivative awaits its exact review approval. Subsequent deployment and respec approvals do not waive SQL verification. Any unknown current role/dependency/runtime state needs its narrow fresh check rather than inferred source evidence.
