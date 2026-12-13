# Combat start: empty gem data recovery

## Reviewed source and scope

- Starting source/origin-main reference: `c6b2538dc6599901c5d36601d31e8fc35cfeba12`; clean starting worktree. Git ancestry confirms project-state basis `10588d494e8e75de556d4ab7211a76443396086a` is an ancestor. Platform owns remote synchronization; no fetch/push was performed.
- Affected rules: engine sections time/authority, input readiness, resolution and equipment fencing; ENG-COMBAT-002 / ENG-DIAG-001. Rules preserved. No decoder relaxation, timer, combat formula or permission change. No specification/roadmap rule change required.
- User rule: an ordinary equipped item with no gems must not prevent starting combat; actual gems and equipment identity must remain intact.
- Mik separately approved correction of Worn Circlet and the pickup implementation.

## Evidence and all relevant paths checked

| Path | Read evidence / result |
|---|---|
| Player combat entry/status/delivery | `presentation-selectors.ts`, `useCombat2DeliverySession.ts`, `delivery.ts`, `EngineCreatureRoster.tsx`; Synchronizing waits for authoritative state, recent window10 is present. No full-history pagination cause established. |
| Dispatcher/worker | Both source modules/handler read; live dispatcher rejects snapshot immediately after claim acquisition. Shared canonical decoder and deployed mirror read. |
| Equipment decoder/resolver/commit | `decode.ts`, `resolver.ts`; installed commit fence compares gem JSON exactly. Thus coercing [] to {} inside the engine would change the fence, not repair persisted data. Kept strict. |
| Inventory/character display | `useInventory.ts` and live Equipment panel; gem maps feed effective stats. Worn Circlet has WIS1, durability100, nullable override/crafted level. |
| Pickup | `useGroundLoot.ts` calls installed `pickup_ground_loot`; actual function read and hashed. Old fallback [] also copies legacy []. Corrected at transfer, not by weakening combat. |
| Ground/drop | Installed historical drop body read in frozen migration; transfers existing gems and may use []; ground storage isn't combat equipment. No ground/settled-history cleanup needed; pickup now normalizes empty values. |
| Base craft / vendor / searched items / unique acquisition / stonebinder | Installed insert excerpts read: craft explicitly {}, others use inventory default {}, verified actual column default. No change needed. |
| Gem application / stripping | Installed gem function excerpts and forge-strip source read: gem application stores a map; stripping stores {}. No change needed. |
| Ground gem count presentation | NodeView reads array length, while inventory uses a map. This separate pre-existing display issue does not create invalid inventory or block combat; not changed in this combat-recovery scope. |

## Exact artifacts and checks

- `docs/operations/combat-empty-gems-pickup-correction.sql` and tool-created `drizzle/migrations/0049_combat_empty_gems_pickup_correction.sql` are byte-identical SHA256 `b48f629fa04319869e4a0c656053e78c47e3fe1ae9037c69e15342b137c1c472`.
- Old pickup body MD5 `0531786a6603b3a61a4a659b83c787b1`, installed new body `6525dd6ca0e501e7370f5430afd4357e`.
- Exactly one expression replaced, drift/hash guard, metadata comparison. Owner postgres, SECURITY DEFINER, search_path public and complete ACL unchanged. No new function or privileges. Existing platform ACL was preserved, not extended.
- Six disposable local PostgreSQL tests: NULL/[]/{}, preservation of nonempty data and durability/override/level/item identity, ownership/location refusal, uniqueness and ACL preservation. Native binary symlink caused initial local initdb failure; resolved real binary path, six tests then passed. No Cloud credentials used.
- 62 Vitest tests passed: roundtrip contract15, Combat2 golden master46, no-emoji1. Two new contract regressions retain strict rejection and verify corrected head equipment exactly.
- project-state check and diff check passed; latest platform build entry must be read before closing.

## Hosted delivery and minimal acceptance

1. 08:45–08:47UTC read-only reconstruction plus Calikon's actual head equipment reproduced exactly `snapshot.fighters[2].equipment[0].applied_gems: expected object`; same input with {} decoded. This was reconstructed read evidence, not invoking a claim RPC.
2. 08:49UTC guarded data update changed exactly inventory `e698389b-88e1-47a4-b241-f104326ac121`, Calikon character `1d738976-eef4-40cf-94fa-99132ed2ee3d`, item `3273202d-9449-451c-96a8-80c1418075dd` from [] to {}. Return confirmed head/durability100/nullable overrides unchanged. No other data repaired.
3. Managed Drizzle installed0049 at08:51UTC: new ledger50/hash matches, prior ledger49/hash unchanged, journal48→49. Tool-generated SQL/journal/snapshot retained; types regenerated, no net type change.
4. Signed-in browser selected Calikon, moved west from Western Arch and attacked Wolf through ordinary controls. Initial separators included historical rounds, so they were not used as proof of new rounds. Server then committed1745–1750 at08:52:02–08:52:13UTC;1750 contains Wolf death and27XP. The initial1744 event-only batch was already committed at08:45 after the player departed; do not attribute it to the later correction.
5. Subsequent browser check found completed fight (XP492/800), Peaceful state and no Synchronizing lock. A separate active-status check was too late: creature was already defeated; location assertions also became stale while the owner moved. Final check uses reward/state, not a fixed location, and passed. Screenshot inspected.

## Limits and next action

- No Edge deployment, frontend change or publication required. This database correction is already active for both preview and published app.
- Ordinary test fight changed HP/durability and earned27XP as expected; no rollback of completed gameplay. Multiplayer, steady round pacing and rank-up are not certified by this check.
- Existing historical encounter events still appear on initial sync; not a cause of this proven snapshot rejection and not changed here.
- Owner can resume ordinary play; no further authorization pending for this correction.
