# Tab creature targeting handoff

## Reviewed source and scope

- Request: Tab selects and cycles living creatures on the current node, including peaceful creatures before combat. Same selector as clicking a creature row; no engagement, attack, or queued-intent mutation.
- Engine: Creatures, targeting and initiation; ENG-COMBAT-001/002. Existing rules preserved; no engine or specification change.
- Starting source / local origin/main: ac70b296 (identical). Prior project-state basis 1ae37e0b is an ancestor. Fetch is platform-owned, not performed by this agent. Final reviewed commit is the commit containing this handoff, available through Git history; no moving-branch deployment is authorized.
- Changed files: GamePage composition, useKeyboardMovement and its tests, new cycle-creature-target utility/tests, roadmap, project-state JSON/generated Markdown and this handoff. No unrelated worktree changes or recovery stash.

## Artifacts and local checks

- SQL / Edge / generated types / hosted dependency changes: N/A.
- Frontend: current-node displayed roster with identity-matched combat HP refinements; cycling uses local selection without requiring an active encounter or action readiness. Death and node changes keep existing fences.
- Tab focus is preserved in chat, editable fields, controls and overlays; Shift/modifier Tab retains normal navigation. Native held repeats do not cycle repeatedly. Empty rosters do not consume Tab.
- 34 focused tests pass: keyboard routing (15), node cycling (4), existing target resolution and intent separation (15).
- Isolated Chromium check `/tmp/browser/tab-targeting/check.py` imports the actual keyboard hook, target hook and EngineCreatureRoster from served modules. Confirms idle cycling/wrap/dead exclusion, zero attack calls, chat/control focus, removed selection recovery and empty roster navigation; no page errors. Screenshot inspected. Fixture is not a hosted gameplay test or full styled game view.
- Platform build and project-state checks must be clean before commit; no SQL or Edge artifacts/hashes to install.

## Minimal hosted verification and ordered delivery

1. No Cloud mutation, SQL installation, Edge deployment, scheduler change or live gameplay was performed or required.
2. Mik manually publishes the compatible frontend. Git commit/push is not publication.
3. After publication, optional bounded player acceptance: on a node with two living creatures, press Tab repeatedly outside chat/controls; selection wraps without initiating an attack. Confirm normal chat Tab navigation and skip a dead creature. Actual hosted gameplay remains unverified.

## Authorization, STOP and recovery

- Authorized: frontend keyboard selection request only. No combat rule changes, backend operations or automatic publication.
- STOP on build/test failures; retain server-owned engagement/intent authority.
- Next safe action: Mik's manual frontend publication.
