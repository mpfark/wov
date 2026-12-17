# ENG-BONDS-001 Player Bonds delivery handoff

Prepared 2026-12-17T11:15:36Z by Lovable. Local implementation only. This handoff grants no installation, deployment, publication or gameplay authority.

## Reviewed source and scope

- Outcome: implement Mik's approved ten-level Player Bonds progression, strongest-only whole-party aura, resource/lifecycle integration and owner-only party presentation. Affected specification: Player Bonds, Resources and attributes, Combat resolution, Rewards and unique items. This intentionally adds social progression while preserving one authoritative world heartbeat and server-owned commits.
- Starting / cached `origin/main` SHA: `59ac7c830299c41ed93d368be4ce30842f1a443a`. Prior `based_on_source_sha` `237cfbfd6055056cc53d09079a01f2130234581b` is an ancestor; no fetch, push, rebase or history rewrite occurred.
- Exact reviewed implementation commit: `e7a29f9cef81f55f0308252e2ab404785ee70183`. Intermediate local Bond commits `2c92ff2a` and `d9aa0909` are preserved. The later handoff/project-state documentation commit contains no runtime-source changes.
- Changed scope: canonical Bond rules/types/decoder/resolver and generated Combat2 mirrors; presence heartbeat/logout; party Bond API/panel; five guarded SQL candidates and native proofs; specification, roadmap and project state. No unrelated work was included. Worktree was clean at the reviewed implementation commit.
- Existing approved design: `docs/design/player-bonds.md`. Fresh checks were run because this task added the executable rules and integration. No hosted state is inferred.

## Artifacts and local checks

Install these exact files separately and in this order through Lovable's standard custom-SQL Drizzle tool. They contain no top-level transaction control and are outside migration discovery.

| Order | Artifact | SHA-256 | Purpose |
|---:|---|---|---|
| 1 | `docs/operations/player-bonds-v1.sql` | `fdd82f38d21f3b8680f4d7216ed97fc23655209f8a83b7f20ad71c4faa0251e2` | Pair storage, accepted-claim snapshots, exactly-once awards and level events |
| 2 | `docs/operations/player-bonds-aura-v1.sql` | `a675f1915d4b9e60756d059802d926696d83524434c7dfd41910069875e18a24` | Presence lease/logout, claim projection and commit fence |
| 3 | `docs/operations/player-bonds-resources-v1.sql` | `897b9b670aac3c0953ebc70e002d812abb25efaca91d0ba1e39ce608353c0bc6` | Ordinary/derived/out-of-combat resource integration |
| 4 | `docs/operations/player-bonds-lifecycle-v1.sql` | `2128d9204d13745e55c98ae0e5c0a954b54b07e138e7fa32dd96b99163af434c` | Child fences, soft-delete preservation and final-purge removal |
| 5 | `docs/operations/player-bonds-ui-v1.sql` | `78f1eb72e3fe2a08fc0a20eeb16e5233cdc979cab8c98ef2b9384dbf109081f5` | Owner-only Bond/aura presentation |

Local verification at the reviewed source:

- 57 focused Bond rules/aura/presence/presentation/no-emoji tests passed.
- 80 golden-master, strict-roundtrip and browser-prediction tests passed.
- 15 native disposable-PostgreSQL progression tests passed, including two-connection first-claim racing, exact fractional carry, private writes and atomic rollback.
- 12 native disposable-PostgreSQL aura/resource/presentation tests passed: 29/30-second boundary, immediate logout, provider death/party/node fallback, commit fencing, no free resources and owner-only provider/pair display.
- Two native lifecycle tests passed for soft deletion/restoration and endpoint-aware authorized final purge.
- Generated Edge mirrors were regenerated from canonical source. Preview typecheck/build ended `build OK` at 2026-12-17T11:15:24Z. No multiplayer or hosted runtime claim is made.

SQL authority expectations:

- New pair progression is written only by the existing accepted reward-claim transaction. Pair/award/snapshot storage is private apart from owner-scoped pair SELECT through the security-definer visibility helper.
- Aura projection/commit and resource integration remain server authority. Browser prediction never commits attributes or resources. Logout and presentation are owner-only authenticated RPCs; private helpers revoke PUBLIC/anon/authenticated/service_role execution as specified in source.
- Every patch has exact-definition anchors and owner/config/ACL preservation checks. Failure must roll back the containing migration; no historical migration is replayed or edited.
- Hosted default privileges and role inheritance are unknown until inspected. No platform EXECUTE exception is accepted for these new objects. Any unexpected grant, including a sandbox-like principal, stops activation for explicit disposition; the two unrelated owner-accepted exceptions do not carry over.

Edge and frontend:

- After all five SQL artifacts are installed and verified, deploy only `combat2-tick-once` with the generated shared mirror from the reviewed implementation commit. Leave `combat2-dispatch-once` and unrelated functions unchanged; no new secret, cron or configuration is required.
- Required RPC/data dependencies are the patched claim/commit functions, presence heartbeat/logout, resource helpers and `player_bond_state`. Confirm invalid-auth behavior without invoking gameplay writes.
- The frontend is compatible only after matching SQL and worker verification. The party panel stays hidden while `player_bond_state` is unavailable. Mik manually publishes; Git push and preview success are not publication.

## Minimal hosted verification and ordered delivery

1. **Inspect, only when separately authorized:** verify project identity, UTC, quiet-window/world-control prerequisites, current executed migration prefix, exact target definitions and effective privileges. Check every drift anchor and existing caller dependency. Do not infer Cloud state from these files.
2. **SQL, only when separately approved:** install artifacts 1–5 individually in the table order. After each, verify exact generated bytes/hash, atomic ledger append, unchanged prior prefix, definitions/owners/security/search_path/grants and expected generated types. Reconcile tool-generated files before any next step.
3. **Edge, only after SQL verification and separate approval:** deploy `combat2-tick-once` from the reviewed source. Verify platform success and safe compatibility/refusal behavior. Submitted source hashes do not prove a live bundle identity unavailable from the platform.
4. **Frontend:** after compatible backend verification, report ready for Mik's manual publication. Record Mik's confirmation separately.
5. **Bounded acceptance, separately approved:** use two different accounts and disposable characters. Prove one qualifying shared victory/one pair award and replay safety; strongest-only benefit to an unbonded party member; same-account refusal; logout and 30-second disconnect removal; provider-death same-round removal; resource clamp/no-fill; soft-delete hide/restore. Any final-purge check requires its own explicit destructive approval. Restore authorized world controls and clean up disposable data.

## Authorization, STOP and recovery

- Authorized in the completed local step: source, tests, documentation and local commit. Not performed: fetch/push, Cloud inspection/mutation, SQL installation, Edge deployment, frontend publication or hosted gameplay.
- Next exact owner decisions: hosted inspection and five-artifact installation; then worker deployment; then Mik's manual publication and bounded multiplayer acceptance.
- STOP on source/hash/definition drift, unexpected privileges or role reachability, failed guards, unexpected history/type changes, unsafe world state or unclear transaction/deployment outcome. Do not weaken checks or broaden the audit.
- On failure inspect the tool result, generated files and ledger before retry. No blind replay, persistent-data rewind, receipt/history erasure or forward repair without separate review.
- Current hosted state: unknown. Current runtime behavior: not observed. Next safe action: Mik reviews this exact handoff and authorizes only the desired next stage.
