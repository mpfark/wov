# Future combat salvage correction handoff

## Reviewed source and scope

- Exact correction commit: `1364f23653f24ab1cd7f1f424cf1e055c966cf7d`; starting/local origin/main reference `dedf8929e44b10162b74b0d1158f156a3e593ae5`. Baseline ancestry verified. No fetch performed; platform owns repository transport, remote freshness beyond local reference unknown.
- Mik authorized repair22:23UTC2026-12-17 and explicitly excluded historical recovery.
- Related specification: Progression and rewards; Rewards and unique items; One authoritative world heartbeat. Roadmap ENG-REWARD-001/ADM-025B partial channel restoration only; all other reward-channel blockers remain. Existing gameplay rules, XP/gold, eligibility, amounts and authority preserved; no redesign/specification rule change.
- Changed files: guarded SQL and tool-generated0054/journal/snapshot; local exact-body PostgreSQL proofs; Combat2ClientSession, event-message, presentation and tests; material-rewards selector/tests; project-state and root roadmap.
- Worktree initially clean; no unrelated changes, stash or recovery operations.

## Artifacts and checks

| Artifact | SHA-256 | Outcome |
|---|---|---|
| docs/operations/combat-salvage-correction.sql | 467364aa79ea429a3e06def6f92025f615adaa93dfd45a797b4f6fc6f8dd2a71 | Reviewed future-only correction |
| drizzle/migrations/0054_combat_salvage_award_correction.sql | 467364aa79ea429a3e06def6f92025f615adaa93dfd45a797b4f6fc6f8dd2a71 | Tool-generated, installed exact bytes |

- Before core MD5 `d8f51f22e47930b0edbd01eb03713554`; after `bb70b1d950fdad58b9ff2b3994b11dd0`. Function: node_tick_commit_without_bounded_failure(uuid,uuid,integer,integer,bigint,uuid[],jsonb).
- Existing add_material(uuid,text,integer) unchanged MD5 `48d7ef378210fbea03d16ba0e753229e`.
- Complete private owner/ACL/DEFINER/search_path unchanged. No new function/table/role access. Existing public wrappers delegate through the same core; no Edge release needed.
- Journal54->55; new0054 when1797546351474; earlier0053 hash remains b636105e42ec5048d45390d14605d61fe5f9a8104bdec319af88255dd8442336. Managed migration owns transaction/history/types. No net generated types delta.
- Existing material rows fingerprint `8e4c899e70b5f25447f13044de10bf95` and71 reward claims unchanged before/after; no backfill or gameplay mutation.
- Seven native disposable PostgreSQL tests exercise exact inspected source repair and extracted reward block with reduced tables/progression recorder: amount1/2/4, first/replay, zero/missing,old claims unchanged,atomic rollback and independent-session replay; not full hosted combat execution.
-136 focused source tests pass; one targeted committed one-line rendering test passes. Platform build OK; git diff --check clean. Independent review clean.
- Python Playwright actual session/visible-log/useMaterials hooks with intercepted responses verify40->41 pouch update and personal salvage line without reload. `/tmp/browser/combat-salvage/check.py`, screenshot `/tmp/browser/combat-salvage/salvage.png`; no page errors. Not a hosted victory proof.

## Rule and checked surfaces

Rule: each newly accepted qualifying victory must add its salvage once, display it as the character's own reward, and refresh every material balance; settled old rewards stay untouched.

- Canonical resolver and generated Edge resolver: read; propose existing salvage amounts1/2/4, unchanged. Exact accepted-claim SQL core: read, patched, installed and metadata/security verified.
- All node_tick_commit wrapper delegates: read in Cloud; unchanged chain reaches repaired core. No alternate timer or writer.
- Character material pouch/MaterialsSection, character Equipment/Gem section, Blacksmith, Jewelcrafter and Forge upgrade/sale balances: read; use shared useMaterials refresh listener. Combat2 lacked its notifier; now personal committed batches trigger that shared refresh. No new realtime subscription/poll.
- Combat log and predicted log: read and tests; salvage event now visible and folded into the own combined victory line. Prediction never triggers material refresh/write.
- Character model: read; intentionally does not mirror retired salvage column.
- Legacy combat driver: read; already notifies material changes. combat-tick/combat-catchup endpoints: read;410retired, left retired. Shared legacy pure resolver is not reactivated.
- No actual hosted victory, sale or crafting operation executed. Browser verification uses isolated network responses; screens listed as read are not claimed live-tested.

## Ordered delivery and authorization

1. SQL installed and verified under Mik's repair authorization, no prior migration replay.
2. Edge N/A; source/RPC shape unchanged. No world controls, schedules, permissions or example data altered.
3. Frontend refresh/wording ready for Mik's manual publication; AI did not publish.
4. Minimal owner gameplay acceptance: defeat a salvage-enabled creature and confirm pouch gain and victory line, optionally use the updated balance at a crafting service. Hosted gameplay remains unverified.

STOP on guard/source drift, changed permissions or replay duplicate; no history rewrites, retroactive reward recovery or persistent-data rewind. Next action belongs to Mik: manually publish frontend and verify a normal victory.
