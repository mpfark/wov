# WoV delivery handoff — Creature Familiarity & Bestiary v1

## Reviewed source and scope

- **Task / outcome:** `ENG-FAMILIARITY-001`, WOV-DIR-ATTR-001 stage 2. Durable six-rank Species/Family knowledge progression, meaningful-participation victory awards, Family breadth, rank-gated authored creature details and a personal Bestiary. Exact HP remains hidden.
- **Rules preserved:** combat formulas, the one authoritative two-second world heartbeat, WIS, CP, items, bonds and existing XP/rewards. No client writer, extra timer or Edge resolver change.
- **Affected specification:** Creatures, targeting and initiation; Combat resolution; Rewards and unique items; Failure, diagnostics and verification.
- **Starting SHA:** `10588d494e8e75de556d4ab7211a76443396086a`. Previously inspected `origin/main=e4f0327807534506eeaea66c0902beec7a667599` was an older ancestor; no fetch was performed in this turn.
- **Project-state basis / ancestry:** `based_on_source_sha=10588d494e8e75de556d4ab7211a76443396086a`; current local main is a descendant containing the reviewed work.
- **Exact reviewed commit:** `8ed692cbe8d7d8b2e6f153a4e17eb9dccb56118c` (includes implementation commit `e4166549` and final specification/roadmap/project-state evidence).
- **Changed scope:** Familiarity SQL artifacts and generated Drizzle migrations/types; native PostgreSQL proof; read-only Familiarity hook/rank helpers; Bestiary and creature-knowledge UI; Character Panel launch; separate creature inspect action; personal rank-event formatting; canonical specification/roadmap/AGENTS/project-state. Unrelated behavior was preserved.
- **Known unrelated baseline failure:** `Combat2 authoritative presentation model > connects authoritative presentation and exclusive execution seams` still expects the old `creatureHpOverrides={presentedCreatureHp ?? mergedCreatureHpOverrides}` GamePage source text. It predates this task and was not used to justify unrelated gameplay edits.

## Artifacts and local checks

Installed in this exact order through the standard managed Drizzle lane; generated migration history and Cloud types were tool-owned.

| Order | Reviewed source | SHA-256 | Result |
|---|---|---|---|
| 0043 | `docs/operations/creature-familiarity-v1.sql` | `acd34c006eb0cd81c69015a7915409301dfdd7497b91e903d955d24a22169c5a` | Config, owner-read progress/breadth, private award ledger, rank helpers, claim trigger and same-batch rank events |
| 0044 | `docs/operations/creature-familiarity-v1-indexes.sql` | `81ff06c4eb7c29eb96dd19238d09a129d815fc77ad0b0034770fc5073d6cb23c` | Five advised FK indexes |
| 0045 | `docs/operations/creature-familiarity-v1-observed-creature.sql` | `5cb1101be6c220b57bdb39a491c495cbbdca519fd3233d622489f5c9c654135c` | Concrete last-observed creature IDs |
| 0046 | `docs/operations/creature-familiarity-v1-event-text.sql` | `d77d422d46f554af0c9b3e972c8062c764dd4727f6c7a406b7f2385ce4520192` | Personal rank text through existing safe-event allowlist |
| 0047 | `docs/operations/creature-familiarity-v1-access-correction.sql` | `18818b439e7cd4061596a8171fbc7436879f933754651dafe6b5853157f55f9e` | Authenticated read-only config/progress; private award authority |
| 0048 | `docs/operations/creature-familiarity-v1-catalog-names.sql` | `684d6f8a2390d9598c4f1e5f9614b354c6f3029f76885cbb963e9e62a2ca694f` | Correct V3 `display_name` catalog columns; restored commits |

- **Native PostgreSQL:** 6/6 integration tests pass against a disposable fixture using the real Family/Species `display_name` schema. Covers exact initial values, rank thresholds, Family breadth, damage/healing/support without last hit, replay, shared Species across Families, unknown/test exclusions and private authority.
- **Focused Vitest:** 78 passed / 1 known unrelated baseline failure. New rank-message, knowledge-unlock, hidden-HP, inspect-isolation, migration-contract and no-emoji checks pass.
- **TypeScript / build / docs:** `oj typecheck -b --noEmit`, `git diff --check`, automatic preview build and `npm run project-state:check` pass; generated Markdown is synchronized.
- **SQL security:** application-facing config/progress/breadth tables are authenticated SELECT only with owner-scoped RLS; anon has no access and authenticated writes are denied. Award ledger is service-role only. Internal functions are not browser-callable; no platform EXECUTE exception was added.
- **Edge:** no function changed or deployed. Existing `combat2-dispatch-once` and `combat2-tick-once` remain the only tick path.
- **Frontend:** ready for Mik's manual publication; preview evidence is not published-frontend evidence.

## Hosted verification already performed

1. Migrations 0043–0048 each returned applied successfully through managed Drizzle; official types were regenerated.
2. Direct ACL reads after 0047 confirmed authenticated read-only progress/config, no anon access, no authenticated writes and service-role-only award writes.
3. A temporary authenticated test character walked the ordinary route `S,S,SW,E` and fought Rat at King's Pastures.
4. The first implementation's rank-event function used `name` instead of the installed catalog's `display_name`; commits failed closed with `42703`, without HP or progression changes. After 0048, encounter `16ca9a18-614c-47b6-979a-fd23912a6201` committed ticks 53–59 and ended normally.
5. The verified victory produced reward claim `a06efdb8-936e-4f1a-b4ac-5ff36dd1b20e`, exactly one Familiarity award, **4 Species XP / 2 Family XP / 1 victory each**, one Family-Species breadth row and concrete last-observed Rat ID `772232cd-54c0-4bf3-abe5-45d1c7a18192`.
6. Browser Bestiary showed **Rat — Unknown — 1 victories** and its authored description, with no exact HP. No rank message was expected at 4/2 XP.
7. Test cleanup did not bypass lifecycle guards: UI soft deletion returned `lifecycle_not_quiescent` because stale test presence remained, and physical cleanup returned `lifecycle_physical_purge_not_authorized`. The disposable test character remains; no ordinary character was altered.

## Authorization, STOP and recovery

- **Authorized now:** Mik may manually publish the reviewed frontend and verify a first ordinary-world victory in Bestiary.
- **Not authorized by this handoff:** Attribute Redesign, WIS scaling, combat bonuses, CP changes, Bonds, Itemization/Balancing, worker changes, automatic publication or broad multiplayer claims.
- **STOP** on unexpected catalog/function drift, new commit refusals, non-owner journal visibility, duplicate awards, exact-HP exposure or any change to heartbeat/combat authority.
- **Remaining acceptance:** a natural rank crossing and multiplayer participation are covered by native tests but not observed in hosted multiplayer play. They are bounded follow-up checks, not evidence of failure.
- **Next safe action:** Mik publishes manually, wins an ordinary classified creature and checks Species/Family progress. Later stages require their own scoped owner decisions.
