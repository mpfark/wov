# Whole-row creature targeting handoff

## Reviewed source and scope

Reviewed source commit: `528808b9813e097404b820dfe153f267afa850b4`. Starting source: `e6fc197e`. Recorded baseline `10588d494e8e75de556d4ab7211a76443396086a` is an ancestor of the starting source. Local origin/main reference was `c6b2538dc6599901c5d36601d31e8fc35cfeba12`; fetching is platform-owned and was not performed. No unrelated worktree changes existed.

Presentation-only: whole creature row selects a target via a native button. Independent Attack and Inspect controls remain siblings, not nested controls. No engine rule, authority, tick, database or Edge change; engine specification/roadmap IDs N/A.

Affected files: `src/features/combat2/ui/EngineCreatureRoster.tsx`, `src/features/combat2/ui/engine-screens.test.tsx`, `AGENTS.md`, `roadmap.md`, and project-state JSON/generated Markdown.

## Artifacts and local checks

Source SHA-256 for `src/features/combat2/ui/EngineCreatureRoster.tsx`: `55b31ce08b4f6e2e591f05744e2140377f97d064279b693244323efe795a14c0`.

24 focused tests passed (engine screens, creature condition, target state, no-emoji). Platform build OK after changes; project-state check and diff check passed.

Signed-in preview at 1280×1800: Calikon selected Wolf by clicking empty space around 70% across its row; target pressed and Judgment enabled while peaceful. Enter activated the native target button. No attack submitted. Character returned from The Whispering Thicket to The Western Arch. Screenshot inspected. First script failed only on a guessed return-node heading; corrected script passed. Attack/Inspect separation and dead-creature restrictions exercised by focused tests, not live combat.

## Minimal hosted verification and ordered delivery

SQL, derived types and Edge stages N/A. Preview verified at 2026-12-13 approximately 09:03 UTC; published frontend unchanged/unverified. Source commit is not publication. Mik manually publishes this frontend change when desired.

## Authorization, STOP and recovery

Authorized: requested presentation change and bounded preview target-selection check. No gameplay rules, private data repairs, attacks or Cloud configuration changes. No outstanding task-specific blocker. Worktree source preserved; Git fetch/push remain platform-owned. No persistent data rollback or competing writer introduced.
