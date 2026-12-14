# Shared AI operating instructions

Before changing this repository, first read the approved [project understanding and document map](docs/design/project-understanding.md), then `docs/operations/project-state.json`, `docs/operations/project-state.md`, and `docs/operations/ai-operating-guide.md`. For gameplay or engine work, also read the canonical [engine specification](docs/design/game-engine.md) and [engine roadmap](docs/roadmap/game-engine-roadmap.md). The project understanding is an entry point, not a competing rules, evidence or backlog source.

Fetch and inspect `origin/main`, preserve unrelated work, and validate Git ancestry from `based_on_source_sha`. A newer descendant is not a conflict. Keep pushed source, installed migrations, generated Cloud types, deployed Edge Functions, and manually published frontend as separate states. Never infer Cloud state from repository files; unknown remains unknown, and volatile runtime facts require fresh timestamped evidence.

Update the project-state JSON whenever work materially changes a tracked state, regenerate the Markdown view, and run `npm run project-state:check`. Use `docs/operations/handoff-template.md` for handoffs.

Never claim that a Git push published the frontend. AI agents and Lovable must not publish it or instruct automatic publication. Mik performs frontend publication manually.

Gameplay/engine tasks must identify affected specification sections and roadmap IDs, and state whether they preserve or intentionally change engine rules. Update the specification and roadmap in the same commit when rules or planned work change; keep operational evidence in project state. Never silently reinterpret an unresolved rule. The specification's one-authoritative-world-heartbeat decision remains binding unless Mik explicitly changes it.

## Delivery handoff

Use the [handoff template](docs/operations/handoff-template.md) and [Lovable/Supabase operating contract](docs/operations/lovable-supabase-operating-contract.md) for Codex → GitHub → Lovable delivery. Name the exact reviewed commit, artifacts/hashes, affected files, relevant checks, minimal hosted verification and authorized next action. Required SQL verification precedes matching Edge deployment, then compatible frontend activation and Mik's manual publication; each needs its scoped authorization.

Lovable's standard custom-SQL Drizzle tool owns migration registration and the outer transaction. Prepare SQL outside automatic migrations without top-level BEGIN/COMMIT; preserve PL/pgSQL blocks. Do not pre-generate registered migration files/history, journal/snapshots or Cloud-derived types, replay historical migrations, or silently rewrite reviewed bytes for a runner. Link existing valid evidence; repeat audits/tests only for changed assumptions, failures or unresolved requirements. Use documentation checks for documentation-only work. Do not bundle unrelated fixes or turn a handoff into another broad audit.

## Modernization (approved 2026-11-09)
Ability editor reference previews use the canonical ability composer/evaluator at a fixed level and raw attribute score; label hit/defense/proc and weapon/context assumptions so authoring estimates never masquerade as live combat results.
Gameplay rules move to one pure TypeScript engine; SQL keeps storage, ownership and atomic commits, and new player actions go through one generic command pipeline instead of per-action request tables — this keeps routine features to a few files. Engine-only TypeScript changes are verified by tests (including the Combat2 golden master in `src/shared/combat2/__tests__/golden-master.test.ts`), not per-change hash/ACL preflights; schema and privilege changes keep the full handoff process.

Generate Combat2 Edge modules from canonical src/shared/combat2 with only Deno import-extension rewriting; the edge-mirror test prevents tested and deployed rules from diverging. Combat formulas live in src/shared/combat2/rules and authored status rules in src/shared/combat2/status-contract; legacy paths are re-export shims. Workers delegate catalog preparation and resolution through engine.ts; the full worker import graph permits only engine modules and HTTP/auth infrastructure, preventing leftover combat rules from entering deployed bundles.

Combat screen presentation registries live in src/features/combat2/ui; legacy locations re-export the same instances to prevent divergent loadouts. Player controls consume the authoritative Combat2 session and never run the resolver; admin operations reuse the installed arena and authoring APIs, not legacy trace controls.
Engine creature targeting and spellbook presentation live in the same UI module; legacy entry points delegate to them, and admin authoring navigation selects one engine workspace tab, preventing parallel controllers or competing screen implementations.
Player entry attempts and completion are keyed by character/arena generation with explicit error retry; stale resource-sync responses cannot ready a newer session. Arena-admin relocation requires the installed admin lane plus server-verified tester destination access; markers alone never grant ownership.
Combat presentation has no alternative creature/death/timing/trace screens: node views always use engine UI, and old audit entry points delegate to the engine workspace. Respawn readiness can use owner-read HP without an encounter snapshot, while active projections and arena recovery exclusions retain precedence.
Character rows arrive by realtime; the browser poll is a 15 s safety net (4 s only while realtime is down) and unchanged rows keep object identity, preventing whole-game re-renders every few seconds.
Combat workers reuse a warm-isolate HTTP connection pool and privileged RPC client; diagnostic lookups and writes never gate claim/resolve/commit or the dispatch response, so observability cannot delay gameplay.
Phones (device short side under 768 CSS px) are refused at the app root before login, registries or routing load; no phone layouts are maintained, keeping UI work to tablet and desktop sizes.
Formulas read raw attributes times their own coefficient and round once; no attribute bonus/modifier helper exists, so authors work with one number per attribute (ENG-ATTR-002).
Combat rounds are shown through `round-pacer.ts` at the two-second rhythm; pacing never alters round content, so server jitter is hidden without changing authority (ENG-RT-001 step 1).
Combat2 delivery keeps a read-only `combat2_sync` safety-net poll (2.2 s without a sync) beside realtime notices, so delayed notices cannot pile rounds into bursts; it never drives ticks. Round dividers are added at the visible-log layer, not in the presentation model.
Browser round prediction (ENG-RT-001 step 2) is display-only: workers publish post-commit state best-effort after commit, the browser runs `engine.step` on it, and committed rounds always replace predictions; prediction never writes game state. Steps 3–5: browsers play up to two rounds ahead and a Presence-elected host broadcasts rounds to same-encounter peers; no client commit path exists, so the server heartbeat stays the only writer.
Combat2 delivery starts a fight view from the last 10 rounds (one latest-tick probe, then a window) instead of paging the encounter's whole history; long-lived node encounters made the first round arrive seconds late and the current fight's rounds land at once. On first sync, older fights show at once and the current fight (rounds about 2 s apart) is paced.
The player log is current-session only; the on-device archive and scrollback were removed because Mik found old history irrelevant.
Creature Familiarity writes join the accepted reward-claim transaction, one award per claim, and rank-up events append to the same committed batch; no client writer or extra timer owns progression.

Empty ground-loot gem arrays normalize only when picked up; the combat decoder and exact equipment fence stay strict, preventing silent changes to claimed gear.

Creature rows use a native full-row target button beside separate Attack/Inspect buttons; keep them siblings so target selection never submits a combat command.

Class-primary attack selection belongs to the canonical class helpers, including classless highest-effective STR/DEX/INT; resource ownership stays independently INT/CON/WIS so offense never silently replaces universal functions.
Familiarity learning fractions belong to the accepted SQL reward transaction and durable progress rows; never add a browser XP writer or retroactive learning recalculation.

Creature HP clock proofs run with `node --test scripts/proofs/creature-hp-clock/postgres.test.mjs` on a disposable localhost cluster and exact accounting/settlement source, so concurrency evidence cannot mutate Cloud or weaken its guards.
