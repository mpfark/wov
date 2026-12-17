# Consecutive creature combat log handoff

## Reviewed source and scope

- Intended outcome: attacking a second creature on the same node continues the current visit's combat log after the first fight ends.
- Exact reviewed correction commit: `4f07ac68fe89dc83705a64ef183c69c8a0820a02`. Starting local and origin/main reference: `52a458cac6ff5ded8fb242dbf05ffac8d1658585`.
- Recorded prior baseline `cec7c60e62988912d2f2c408b15fe4d5520a388a` is an ancestor of starting HEAD. Local origin/main matched starting HEAD. No fetch was performed: repository transport is platform-owned and agent fetch is prohibited. Remote freshness beyond that reference is unknown.
- Affected engine specification: Engine principles and authority; One authoritative world heartbeat; presentation/delivery boundaries. Related roadmap IDs: ENG-DELIVERY-001 and ENG-RT-001. Rules preserved; no specification or engine roadmap rule change.
- Changed source: Combat2ClientSession.tsx and its tests; delivery.ts and its tests; useCombat2DeliverySession.ts and its tests; useCombat2FleeSession.ts, all under src/features/combat2. Documentation adds this handoff, project-state JSON/generated Markdown and root roadmap. Unrelated work preserved; starting worktree clean, no stash/recovery operation.

## Artifacts and local checks

- No installable SQL/Edge artifact: N/A; hashes N/A.
- 90 focused tests pass across client bridge, entry, delivery adapter/hook, controlled input, flee, presentation, visible log and no-emoji guard.
- Platform build OK after final code changes; git diff --check clean.
- Python Playwright at 1280x1800 exercises the actual session and visible-log hooks against intercepted RPC responses: first fight ends, second engagement reactivates same encounter with higher entry sequence, newly committed attack appears without node departure, second death appears, no page errors. Script `/tmp/browser/second-creature/regression.py`; screenshot `/tmp/browser/second-creature/consecutive-fights.png`. These are isolated browser checks, not hosted combat proof.
- Requester-signed-in game entry inspected at localhost; character selection and Hearthvale game screen rendered. No combat/movement/admin test action performed. Owner game state was not modified for a fixture.
- Independent review found first resumed terminal snapshots could detach before queued final rounds. Corrected by publishing every batch with the terminal first snapshot; targeted regression passes. No second review required.
- Presentation identity now includes authoritative entry sequence. Delivery uses encounter-scoped mounted-visit cursors/batches, clears stale snapshot on attachment, ignores disposed callbacks and preserves fresh mounted-visit initialization. Flee retains matching entry identity.

## Minimal hosted verification and ordered delivery

1. SQL and Edge: N/A; both unchanged, no installation/deployment required.
2. Mik manually publishes this compatible frontend correction when ready. Git commit/push does not publish it.
3. Bounded owner gameplay check: with two creatures on one node, defeat one, attack the second without leaving, confirm new attack/death/reward lines appear; also verify flee still releases combat. This actual hosted two-creature flow remains unverified.

## Authorization, STOP and recovery

- Authorized: requested source correction, local tests and isolated preview verification. No persistent gameplay fixture mutation, world controls, SQL, grants, Edge deployment or publication performed.
- Read-only Cloud inspection confirmed reusable encounters retain tick batches and entry sequences, but did not identify the precise reported fight. Do not promote this to a verified historical cause for Mik's specific occurrence.
- STOP on incompatible entry/sync identities, missing rounds, repeated terminal state or build failures; inspect without weakening authority or restoring old logs on reload.
- Next safe action: Mik's manual frontend publication and bounded two-creature gameplay confirmation.
