# Wayfarers of Varneth — Authoritative Game Engine Specification

This is the canonical description of intended game-engine behaviour. Code and installed Cloud state may temporarily lag behind it. [Project state](../operations/project-state.md) records operational evidence; the [engine roadmap](../roadmap/game-engine-roadmap.md) records unfinished work. Contradictions must be reported, not silently resolved. A task that changes an engine rule must update this specification in the same commit. Speculative ideas must never be labelled implemented.

<a id="approved-future-creature-hp-contract--not-implemented"></a>

<a id="approved-creature-hp-contract--production-integration-not-installed"></a>

## Approved creature HP contract — installed composition, runtime acceptance incomplete

G4A21 locally implements the no-participant quiescent transition: departure preserves pending casts/effects/actions/events until existing resolution/consumption rules finish them; with no living present participants and no relevant pending work, release creature engagement/tank state and end the encounter. Death invalidates only the dead caster's future cast/target state, preserving already resolved consequences. Regeneration starts after committed quiescence, never merely because a player departed. Re-entry interrupts it. The [public-source candidate and native evidence](../operations/legacy-001G4A21-public-hp-integration.md) describe the original local proof. Later [project state](../operations/project-state.md) records 0023/0024 installation and [matching worker deployment](../operations/legacy-001G4A24-edge-deployment-handoff.md); full runtime acceptance remains incomplete. Balance/rewards, party tank selection and the one-heartbeat rule are unchanged.

Owner decision **ENG-LEGACY-001G4A19** supersedes the historical G4A3–G4A18 timing/rate design: default **2% maximum HP per 4 uninterrupted eligible seconds**, individually configurable in Admin from0–100%, at most two decimal places, displayed per4 seconds. The first interval completes after4 eligible seconds; each new uninterrupted OOC period starts a new interval. Use elapsed eligible time (including sleep), not a second heartbeat or an exact-time callback. A75maxHP creature at2% gains1whole HP at4seconds and2more at8seconds; carry fractional HP across eligible intervals.0 disables ordinary regeneration, not respawn.

Durable shared-world creatures.hp retains wounds between players/encounters. Combat2 projections stay synchronized and stale claims must not overwrite newer HP. Active combat attachment, relevant DoTs, pending combat effects/actions and established blockers prevent regeneration; absence of visible players alone is insufficient. Re-entry interrupts/reset eligibility immediately; no blocked-period or pre-initialization credit. Dead creatures use ordinary respawn/generation, never ordinary regeneration. New generations initialize accounting without historical credit. A rate change settles previously completed eligible intervals under the old rate, never retroactively applies the new rate, and starts a new accounting cursor; prior fractional-discard-on-rate-edit policy remains. Max-HP changes preserve absolute missing HP with a living floor of1; dead state/generation and ordinary respawn remain intact. Active attachment blocks protected edits/reassignment; retained projections require safe synchronization/fencing, not deletion. G4-R1 remains OPEN pending explicit disposition; installed containment/composition is not exhaustive runtime verification.

The [G4A19 report](../operations/legacy-001G4A19-simplified-admin-implementation.md) distinguishes approved design, local SQL/client implementation and missing production transition integration. Historical proof results retain their original60second/5%-per-minute semantics; they are not evidence for the new timing model. No hosted installation/runtime claim follows from this rule change.

<a id="approved-creature-admin-contract--not-implemented"></a>

<a id="approved-creature-admin-contract--locally-prepared-not-installed"></a>

## Approved Creature Admin contract — installed SQL, frontend activation gated

G4A19 explicitly approves the [G4A18 simplification](../operations/legacy-001G4A18-simplified-admin-hp-proposal.md) and **supersedes G4A17 consequential-authoring durable-replay requirements** for routine configuration/create/delete. Use one narrow authenticated action-based Admin boundary, no new general authoring receipt/ledger. Existing Steward/Overlord authorization remains mandatory. Admin owns configuration; the engine owns runtime HP, lifecycle, generation, claims and accounting. Browser payloads cannot set those runtime fields or generated stats/AC. Server derives generated maxima/stats from configuration; explicit max/rate edits apply through common HP authority.

- Metadata compares only touched authored fields under a row lock; unrelated HP/accounting/tick changes do not stale it or cause healing. Absolute configuration uses touched/dependency expected values and desired-value no-ops; no historical replay/UUID conflict or original-result guarantee is claimed. Same-value retries must not repeat settlement/fraction discard.
- Creation retains one immutable creature UUID/payload across uncertain responses. Existing identity refuses/requires reconciliation; never automatically mint a replacement or recreate an ambiguously deleted identity. No historical consumed-ID registry is promised. Deletion requires explicit intent/identity and refuses retained combat/reward/other references, never cascades or purges history. Missing means already absent, not proof of the original result.
- NULL-node unassignment remains initially quiet, unprojected and unreferenced only. Retained-state operations fail closed pending safe integration. Configuration and rewards remain separate transactions with honest partial outcomes.
- Existing reward, inventory, progression and other genuinely non-idempotent request/replay protections remain unchanged. Unknown outcomes require explicit retry/reconciliation, not automatic fresh identities. No mandatory approval queue or new receipt-retention decision is introduced for routine authoring.

[Architecture](../architecture/creature-admin-authority.md) describes local implementation versus gated activation; historical G4A17 interfaces/storage are superseded recommendations, not installed objects. Project state records the later 0024 action boundary installation; CREATURE_ADMIN_ENABLED remains false in source. This status reconciliation changes no rules and authorizes no migration, permission change, gate activation or publication.

## Information layers

| Layer | Authority | Must not become |
|---|---|---|
| This specification | Stable rules and target architecture | A deployment log |
| Engine roadmap | Planned, pending, blocked and unresolved engine work | A second rules source |
| Project state | Installation, release and verification evidence | A statement of intended design |
| Admin Roadmap/Game Manual | A presentation/filtering layer over versioned information | Separately maintained truth |

The Admin Roadmap currently reads and mutates `roadmap_items` directly in `src/components/admin/RoadmapManager.tsx`. The Admin Game Manual is mostly hard-coded React prose in `src/components/admin/GameManual.tsx`, with selected imported configuration and live counts. Neither is canonical. Integration is deferred to `ENG-ADMIN-001` and `ENG-MANUAL-001`.

## Engine principles and authority

Combat worker TypeScript rules have one source owner: `src/shared/combat2`, including authored status validation, player/boss catalog preparation, deterministic resolution and formulas. Worker transport delegates preparation and resolution through `engine.ts`; external modules provide HTTP/authentication and database transport only. Compatibility re-exports preserve other consumers without adding a second rule owner. This structural consolidation preserves every gameplay rule, the one heartbeat and installed transactional authority; it does not claim SQL lifecycle/progression rules have been migrated into TypeScript.

Combat screen presentation is owned by `src/features/combat2/ui`: the player action bar consumes session readiness and submits through existing Combat2 commands; ability, loadout, stance and CP presentation registries have one shared instance, with compatibility re-exports for remaining consumers. Admin Game Engine composes existing arena, ability, status and class screens; legacy audit trace toggles and legacy timing are not reachable from that workspace or active game tools. Configured/browser bootstrap values remain presentation only, never proof of the worker catalogue or authoritative affordability. This changes no gameplay rules and does not retire all guarded legacy hooks or migrate SQL authority.

The engine creature roster separates selection from attack, uses the current actionable roster plus accepted HP/effect/tank/telegraph projections, and never infers Combat2 statuses from legacy debuff or cast timers. The engine spellbook renders configured role choices and submits through the existing owner-validated loadout command. Standalone admin authoring and arena navigation select a tab in the same workspace; compact ability editing preserves the base/ability/configuration hierarchy without mounting competing controllers. Legacy player orchestration and general production audit access remain separately scoped retirement work.

Player entry redirects unselected accounts to character selection, fences resource preparation by character/arena generation and offers explicit retry on refusal rather than claiming readiness. Arena admin reset/relocation may move another owner's enrolled tester only through the existing authorized admin relocation lane to that tester's verified active arena destination; ordinary ownership, departure and respawn gates remain unchanged. These are integration corrections, not gameplay-rule or permission-policy expansion.

Combat presentation now has one engine screen path for every node: creature selection, attacks, effects, telegraphs, reservations, pending abilities and active target use engine projections. The alternative legacy creature/death/timing screens are retired; the historical audit entry delegates to Game Engine without legacy trace queries or toggles. A dead owner-read character can reach the existing authoritative respawn command after reconnect even without an active encounter projection or ordinary combat access; arena deaths remain arena-controlled. This preserves server validation and all gameplay/heartbeat rules. Fenced legacy orchestration helpers serving remaining shared domains are not deleted by presentation retirement.

- Gameplay is server-authoritative. Clients submit intentions and render authoritative results.
- Browsers never author persistent HP, CP, MP, position, damage, rewards or effects.
- Resolution is deterministic from a claimed snapshot. Durable request IDs, idempotency, atomic commits and stale-state fences prevent duplicate damage, costs, movement, rewards and effects.
- Validation fails closed. Retries and catch-up are bounded.
- Ordinary gameplay and Test Arena use the same engine unless an explicit isolation boundary is documented.
- Maintenance, world sleep or scheduler absence stops progression and must not create unbounded banked work.
- Presentation state is evidence, not ownership.

The bounded [legacy runtime retirement audit](combat2-legacy-runtime-retirement-audit.md) separates batch A's Lovable-reported refusal-shell deployment from batch B's source-only browser isolation and pending manual publication/live checks. The [installed SQL dependency audit](combat2-legacy-sql-dependency-audit.md) now supports batch C's authored, uninstalled privilege-only denial on five exact obsolete transport/entry-clear functions. Mik confirms Combat1 is no longer a supported gameplay execution path; retained flag-off source is transitional code, not authority to preserve browser SQL access. Full PostgreSQL compilation, installed ACL checks and later scheduling/function/trigger/column retirement remain separate gates. Active Combat2, resources, movement, stances and shared consumers are unchanged; no engine rule changes.

The engine keeps these concepts distinct:

| State | Meaning and authority |
|---|---|
| World | sleep/awake, combat mode and scheduler eligibility |
| Heartbeat | authoritative opportunity to process due world work |
| Node | location, visible creatures, movement topology and due encounters |
| Encounter | local committed tick, claim, participants, creatures, intents and effects |
| Character | resources, position, inventory, equipment and durable lifecycle state |
| Presentation | a client projection that may be loading, live, stale or historical |

## One authoritative world heartbeat

Approved design: the world has one authoritative heartbeat with an intended base cadence of two seconds. Combat does not own an independent wall-clock timer. Active encounters are processed on eligible scheduler opportunities; out-of-combat resource settlement is phase-gated to four-second buckets. Ordinary attacks, queued abilities, AI, periodic effects, combat regeneration and encounter completion resolve through encounter-local claims and commits. Future time-based systems should attach through deterministic divisors/phases, not competing timers. A scheduler opportunity processes only eligible due work, not every node or creature. Maintenance, sleep and scheduler absence halt work.

> No gameplay mechanic may introduce an independent wall-clock loop when it can be resolved deterministically on the authoritative world heartbeat. Any exception must be explicit and documented.

```text
world heartbeat       H(n) -------- H(n+1) -------- H(n+2)
due encounter work       claim/resolve/commit          ...
OOC settlement           phase (every second heartbeat)
client intention      accepted/refused now -> resolves at next eligible H
encounter tick        local k commits      -> local k+1 (only on commit)
```

Target behaviour: direct authoritative transactions do not automatically wait for a heartbeat. Ordinary out-of-combat movement and combat departure/flee are immediate authoritative transactions. Time-based gameplay outcomes still wait for an eligible heartbeat: selecting a target or submitting an attack may have its identity, ownership, shape and obvious static preconditions checked immediately, but a queued combat intent is not finally successful until evaluated against the authoritative heartbeat snapshot. Target death, departure, changed resources or other authoritative changes may deterministically refuse it at resolution. Normal latency may approach one heartbeat. The UI may show queued/prepared state but may not fabricate a result.

Movement/departure serializes against encounter processing through a documented database lock order. If departure obtains ownership first, the fighter is excluded from the next tick. If a tick already owns the relevant state, it commits first and departure resolves immediately afterward. Any exit opportunity resolves exactly once inside that same departure transition. A dead character neither moves nor pays MP; a survivor moves and pays MP exactly once; remaining participants continue. No path may duplicate exit opportunities, relocation, MP charge, cleanup or encounter completion. No missed heartbeat may be replayed as a burst of combat ticks. Requests can arrive between heartbeats without making browser state authoritative.

Each encounter begins and advances its own local successful-commit sequence; a failed commit does not advance it and a new encounter may start at tick one regardless of any future global heartbeat number. The claim token, captured intent cutoff and state version fence exactly one candidate commit. Request UUIDs fence immediate transactions. The delivery cursor orders only one encounter's committed batches.

The installed implementation now has the shared correlation identity without turning it into gameplay order. Each actual `combat2_dispatch_scheduler_fire()` invocation allocates a durable `heartbeat_id`, including an ineligible invocation; no invocation creates no row. The wrapper independently attempts four-second settlement and dispatch, and the deployed dispatcher carries the same id through selected-node and worker diagnostics. Each encounter still owns its own `next_due_at`, candidate tick, claim lease and committed tick. Settlement still owns its locked four-second bucket cursor, the Edge `invocationId` remains per selected node, and `combat2_dispatch_schedule_state.request_id` remains a `pg_net` transport id. Immediate movement and entry can commit between scheduler fires and do not wait for one.

The approved `heartbeat_id` contract and installed-source boundary are specified in [World heartbeat identity](world-heartbeat-identity.md). Migration `20260929130000_combat2_world_heartbeat_identity.sql` retains bounded run evidence for 24 hours and passes the same id to settlement, dispatch and bounded diagnostics. Installation and deployment are recorded. A bounded Lovable-observed live window verifies ordinary eligible fires, settlement, dispatch and encounter commits, while ineligible, retry, failure and catch-up scenarios remain unverified. The identity does not replace existing exactly-once boundaries or make immediate gameplay wait. See `ENG-HB-001` and `ENG-DIAG-002`.

Installed code still schedules an encounter from commit-transaction time with `greatest(now(), next_due_at) + 2 seconds`. Live evidence shows transport latency moves that deadline just past the following scheduler fire, producing an accidental roughly four-second encounter pace despite healthy two-second heartbeats. This is a defect, not an approved timing rule. `ENG-HB-003` authors a forward correction that advances from the previous server deadline, preserves its two-second phase during healthy execution and skips obsolete opportunities after delays. It does not use `heartbeat_id` as a clock and does not change CP regeneration, effect timing, boss timing, claims or immediate transactions. The correction is source-only until separately installed and live-verified. A deliberate three- or four-second cadence remains an unapproved future option.

Sources: `supabase/migrations/20260831133000_combat2_dispatch_scheduler_foundation.sql`, `supabase/migrations/20260923100000_authoritative_ooc_resource_settlement.sql`, `supabase/migrations/20260830064542_10f5dc3d-4931-4a0d-8fd9-2c7faa7bb412.sql`, `src/server/combat2/dispatch-node-ticks-once.ts`, `src/server/combat2/process-node-tick-once.ts`, `supabase/functions/combat2-dispatch-once/handler.ts`.

## Character ownership and lifecycle

| State | Resource/effect owner | Position/participation/reward owner |
|---|---|---|
| Ordinary out of combat | world settlement owns HP/CP/MP; durable character/equipment state owns effects | movement RPC owns position; no active participation |
| Peaceful co-location | same as out of combat until deliberate engagement | node presence only; no Combat2 ownership |
| Queued deliberate or automatic aggressive entry | entry/engagement RPC and next claimed tick | encounter/fighter creation is authoritative |
| Active Combat2 | resolver/commit owns HP/CP, effects, stances and reward proposals; departure owns MP charge | encounter owns participation; movement is fenced/queued |
| Movement pending | current owner remains until atomic departure finalizes | departure request/party request owns transition |
| Absent/departed fighter | no longer Combat2 resource-owned | historical fighter row remains; position is final destination |
| Encounter completed | world settlement becomes eligible for surviving released fighters | encounter/fighter history remains; rewards materialize exactly once |
| Dead | death/respawn contract owns resources and locks intentions | respawn RPC owns relocation/recovery |
| Test Arena | same resolver; explicit arena lifecycle/admin isolation | arena RPCs own setup, reset and stop |
| Offline/inactive | ordinary authoritative rows remain | no return-home rule yet (`ENG-LIFECYCLE-001`) |

Verified lifecycle rule: combat owns a present fighter; after the creature dies and the encounter completes, the surviving fighter is released while historical rows remain. World settlement then becomes eligible, HP/CP/MP regeneration resumes, and movement becomes possible once MP is sufficient. Only **present** fighters may be excluded by a live encounter claim; historical absent fighters must not remain Combat2-owned. The predicate is implemented by `20260924100000_combat2_post_completion_settlement_ownership.sql`.

Mik has operator-reported successful automatic aggressive and deliberate peaceful completion, release, death/reward presentation, resumed HP/CP/MP regeneration, restored movement and delivery without tab switching. This is operator evidence, not direct repository-agent Cloud verification; detailed evidence belongs in project state.

## Resources and attributes

Canonical source formulas are in `src/shared/formulas/resources.ts`; authoritative settlement is in `20260923100000_authoritative_ooc_resource_settlement.sql`.

Owner direction2026-10-27: the [common attribute-model investigation](attribute-model-followup.md) is recorded under deferred ENG-BALANCE-001 (priority18, existing dependencies unchanged). Every-point contribution, soft marginal returns and distinct attractive attribute roles are investigation goals, not an approved replacement formula. Current modifiers, resource formulas and soft profiles remain the mathematical basis for Wizard implementation.

| Resource | Capacity and regeneration | Owner/cadence | Exclusions and status |
|---|---|---|---|
| HP | max = class base + `2 × CON modifier + 5 × (level-1)`, plus valid equipped HP; OOC regen = `2 + floor(sqrt(max(0,effective CON-10)))`, gear regen, HP milestone and Inn +10 | OOC settlement every four seconds; Combat2 commit while active | no passive HP in combat; excludes dead, arena, departures, fresh respawn and active present ownership; installed and operator-reported live |
| CP | max = `30 + 3 × (level-1) + 3 × (max(INT mod,0)+max(WIS mod,0))`; Combat2 regen = effective-WIS regen plus CP milestone | OOC settlement every four seconds; Combat2 on every even candidate tick | CP reservation reduces spendable CP without changing persisted total; no double award; installed and operator-reported live |
| MP | max = `100 + 10 × max(DEX mod,0) + floor(2 × (level-1))`; canonical base rate = `round((5+DEX mod)×0.67)` and four-second settlement applies two base intervals plus Inn | OOC settlement; authoritative departure charges movement | no passive MP in combat; installed and operator-reported live |

Effective attributes include only valid equipped durable gear. Gems contribute emerald/CON, sapphire/INT, pearl/WIS and topaz/DEX. Defensive resource caps are HP 10,000, CP 5,000 and MP 5,000. HP milestones are 2/4/6/8/10 and CP milestones 1/2/3/4/5 at levels 20/25/30/35/40. Inspire is a separate Combat2 effect, not passive CP regeneration. Browser-local food is excluded until amount and expiry are authoritative persistent state (`ENG-FOOD-001`). Settlement advances a locked cursor by at most three short catch-up buckets and only one after long downtime; downtime is not banked without bound.

Movement cost is computed and charged atomically by the departure RPC from authoritative route/character state; the client only presents the returned cost. Death/respawn resources are owned by the respawn contract, not client recovery code.

Player teleport uses designated teleport points: authored public city points are initially available; other points, including designated Class Hall points, require discovery. Personal teleport is source-defined at level22; owner2026-10-23 retained that level and existing pricing for the [WOV-IDEA-034 repair](../operations/idea-034-player-teleport-handoff.md):10 CP within a region, otherwise `min(10 + 2 × abs(region minimum-level difference),30)`, with15 for missing origin-region data. This is regional pricing, not geographical node distance. The local candidate reuses the same authoritative RPC for level22 accepted-party node travel, validating the member's current living/stationary location under locks; it does not follow a moving member or allow arbitrary-node selection. Following/group escape, combat, unresolved claims, pending movement and inactive characters refuse. No installation or live acceptance is implied.

Waymarks (owner-approved2026-10-23): each character has at most one personal mark, created/replaced by qualifying personal teleport from a non-teleport node. Returning is reusable and never consumes, relocates or replaces the mark. It expires on completed logout or20 minutes of inactivity. The034 local candidate binds it to a live Auth session and server-received input; no idle heartbeat or receipt replay revives it. Offline/failed logout cannot promise immediate server revocation; hosted Auth parity/acceptance remains required. Existing personal level22, CP pricing and all combat/movement/party fences apply. Summon remains separate/unmodified; no live installation is implied.

Scoped gameplay test relocation (WOV-IDEA-025) is a separately owner-authorized test exception, not normal travel: exact account/own-character/destination approvals, strictly safe solo state, no resource cost, immutable replay receipt and canonical arrival under early node/encounter coverage. The [local candidate and release gates](../operations/idea-025-test-teleport-handoff.md) do not establish installation or availability. Normal walking, CP-priced player teleport, combat/refusal rules and progression controls remain unchanged; the retired Admin raw relocation is not restored.

## Progression and rewards

Approved ENG-PROGRESSION-001 rules, encoded by **001A contract/reference work only**. These rules define the future authority; they do not assert that current runtime writers implement them. Installed SQL, deployed consumers and historical character state remain separate verification gates. The reference under `src/shared/progression/` has no runtime importers and must not be used as a browser mutation authority.

### XP and advancement

- Gameplay levels are 1–42. Ordinary progression cannot produce levels above 42; historical/admin exceptions require reconciliation.
- The threshold from L to L+1 is `T(L)=floor(50×L²)`, using `formulas/xp.ts:getXpForLevel` in the pure reference. XP is remainder toward the next level, not lifetime XP. The old admin `100×L` formula is not canonical.
- A legitimate award processes **all** affordable transitions atomically, up to 42. L1 XP0 +250 becomes L3 XP0; +260 becomes L3 XP10. Each destination level grants one unspent discretionary point; no L1 grant. Ordinary L1→ 42 grants 41 points.
- At arrival at 42, playable XP becomes0 and overflow is discarded. Canonical L42 XP0 accepts no further usable XP/rewards. Receipts distinguish offered, applied and discarded XP; `offered=applied+discarded` and `oldXP+applied=thresholdsPaid+finalXP`. Cap presentation reflects applied XP, not merely a proposed award.
- Reject negative, fractional, null, nonfinite or out-of-envelope awards and unsafe arithmetic. Zero awards produce no transition or refill. The initial parity reference uses the current signed-integer envelope (2,147,483,647 for award/current XP and their pre-transition sum); the future DB must confirm column widths/checked arithmetic before installation.
- Historical negative/null/out-of-range level/XP, below-cap XP already at/above its threshold, or nonzero XP at 42 require separate reconciliation; unrelated awards, including zero, never normalize them. Validation does not authorize a repair.
- Future trusted callers supply a validated domain event and stable identity. Same identity+payload replays the original historical receipt; conflicting reuse is refused. A pure calculation is not replay protection or proof of a committed award.

### Class growth and level milestones

At each crossed destination level 3/6/…/42, apply the captured `classes.level_bonuses` configuration of the class held at that transition. Validate six-stat nonnegative integer deltas and retain class/config revision plus concrete deltas. No hardcoded CASE growth owner. Current reference fixture: Warrior STR/DEX; Wizard INT/WIS; Ranger DEX/WIS; Assassin DEX/CHA; Healer WIS/CON; Bard CHA/INT; Templar WIS/CON, +1 each. These are configuration evidence/golden fixtures, not fixed runtime balance.

Classless characters gain normal levels/discretionary points but no automatic class growth. Joining later does not backfill missed classless installments. Switching is forward-only: Warrior L3 STR/DEX remains after switching atL4; Wizard L6 grants INT/WIS. Never reconstruct history from current class×current level.

One respec token is earned once at each destination milestone 10/20/30/40, including all previously unclaimed milestones crossed by one event. Durable character/milestone uniqueness is required independently of the XP receipt. Exceptional admin token grants are separate. Historical crafting L40 `soulmarked_ember` and L42 `corebound_fragment` are **not canonical level rewards**; their current crafting-specific behavior awaits a later explicit decision. Do not universalize or silently remove them during 001A. Regen tier benefits remain derived highest-eligible tiers; ring claims/reforges, utility actions, titles and kill-specific prestige keep their own eligibility/authority, not automatic inventory grants here.

### Resources, provenance and trainer

After all level transitions and permanent growth, recalculate final maxima using the existing resource formulas. Refill living HP once to final MaxHP; dead HP stays0. Preserve CP/MP and clamp to final maxima; never refill them for a level. XP without level does not heal. This is fixed event policy, not a caller-selectable refill flag. Capacity calculation and refill are separate. The reviewed 001C resume establishes `classes.base_hp` as authoritative (current classless row 18), the installed empty `{}` stat-override fallback to item stats, usable-equipment/gem aggregation, and caps MaxHP 10000 / MaxCP 5000 / MaxMP 5000. 001C neither recomputes nor writes AC; persisted/effective AC remains deferred. The browser-owned clamp-only `sync_character_resources` is dependency evidence, not the new authority.

Existing characters retain exact materialized attributes, level/XP, class, Renown/ranks, point pools, equipment and resources as an opaque baseline. No inferred historical composition or automatic rewrite. From cutover forward, six counters record currently invested provably refundable discretionary points. Compact event receipts record identity/source, class/config, permanent deltas, allocation/refund, Renown outcome, milestone identity and before/after progression version. This B+C hybrid is not full event sourcing.

Future allocation/respec use narrow server-authoritative owner RPCs; no broad browser UPDATE reopening. Both are prohibited during active combat and require current trainer/location, ownership, safe lifecycle, positive valid six-stat allocation, sufficient pool, locks/version fencing, atomic resource sync and replay checks. Respec refunds only recorded discretionary investment: subtract counters from attributes, return their total to unspent, clear counters and consume one token only for a valid nonzero refund. Empty refund consumes nothing; inconsistent provenance refuses. Preserve racial/opaque base, automatic mixed-class growth, Renown attributes/ranks, permanent rewards, gear and class history. Unproven pre-cutover spending is not refundable without later independent proof.

ENG-PROGRESSION-001F accepts refusal while a canonical stance is active or a stance request remains uncommitted. Training never clears stance or refunds stance CP. Fresh respec/Renown requires a living character at the same nodes.is_trainer boundary and the accepted E combat/movement/lifecycle exclusions. A zero refund consumes nothing, including when tokens are zero; a real refund requires one token and refuses if the resulting unspent pool exceeds200. No clipping or cap expansion. Destructive/downward admin overrides and historical repairs remain separate decisions.

### Selective progression commands — local activation candidate

ENG-PROGRESSION-001E/F now has a [local selective candidate](../operations/progression-selective-handoff.md): default-off first Join/Allocation/Respec controls under the retained master switch, exact committed replay before mutable gates, explicitly disabled Switching/Renown and encounter-before-character serialization. Recruiter/Trainer availability and account/character-scoped retry recovery are authored locally. Existing formulas, first-join bonds, proven-only one-token refunds, clamp-only resources and canonical security are preserved. Later [owner/published Lovable evidence](../operations/templar-ability-and-admin-test-teleport.md) records 0028 installation, manual frontend publication and selective activation. Caller-isolation uncertainty was explicitly accepted for controlled testing, not proven; broad gameplay acceptance is not inferred. Earlier E/F staged closures and all four OPEN limitations are unchanged.

### Transactional authority and integration

001C primitives are installed; the [001D closure](../operations/progression-001D-closure.md) records the canonical Combat2 XP authority as INSTALLED / VERIFIED / ACTIVATED from supplied operator evidence. Combat2 determines legitimate eligibility and amount; progression owns XP→level consequences in the same transaction only for a newly accepted claim UUID. Historical claim conflicts never backfill. The four original wrappers/lock ordering/resource-domain effects remain, and ordinary callers cannot invoke the private adapter/primitives or internal predecessors.

ENG-PROGRESSION-001D is CLOSED locally. **NATURAL RUNTIME PATH NOT YET OBSERVED** and **HOSTED MULTI-SESSION BEHAVIOR: UNPROVEN** remain explicit; neither is a pass or closure prerequisite under Mik's accepted policy. Automatic Combat2 is permitted when normal world/presence conditions allow it; an asleep world is intentional and normal player presence wakes it, with no added manual-wake gate. At the cutover, three crafting entries and ordinary admin grant-xp were paused; apply_crafting_xp and reviewed legacy XP capabilities are owner-only. Privileged set-level/update-character remain noncanonical 001G overrides; train_renown_stat remains 001F. No later domain implementation follows from closure. Rules and the one authoritative world heartbeat are preserved.

WOV-IDEA-015 prepares restoration of base-item crafting only through one server-authorized consume/debit/equipment/canonical craft_completion XP transaction (stable completion UUID, 25 XP; existing tier costs unchanged). See the [restoration handoff](../operations/idea-015-base-crafting-handoff.md). 0025 installation and matching Edge deployment are recorded; Mik reports manual publication and successful production item creation/XP award. Exact cost/XP deltas, replay/conflict and refusal behavior remain unverified; see [runtime evidence](../operations/idea-015-runtime-equipment-regression.md). Gem application/fusion and administrative XP grants remain paused. Normal gameplay XP is not intentionally paused. No legacy XP authority is reactivated.

WOV-IDEA-033 prepares canonical gem application separately from base crafting: one owned-item +1 attribute upgrade, one primary gem, (2+item level) salvage, 2×level gold and25 canonical XP offered in one service-authorized transaction with stable completion UUID. Existing caps/budgets, combat/stance fences and clamp-only equipment resource synchronization are preserved; normal canonical level-up rules still apply. [Local restoration handoff](../operations/idea-033-gem-application-handoff.md): not installed/deployed/published or runtime-verified. Fusion, stripping/trading and legacy XP authorities are unchanged.

001C originally prepared an owner-only dormant SQL payload and [application handoff](../operations/progression-001C-lovable-application.md), outside migration discovery. Three RLS sidecars retain a lazily captured opaque baseline, six initially zero discretionary-investment counters, versioned compact receipts, and unique respec milestones. Installation performs no backfill or character mutation. XP and trusted permanent-delta primitives serialize on the character row; identical stable requests replay the original receipt before current-state/version/config validation, while conflicting identity reuse refuses. 001D subsequently connects only the accepted Combat2 reward branch to these unchanged primitives. Trainer, full respec, class changes, creation, Renown and overrides remain later domain integrations; primitive allocation alone is not trainer authorization.

Class configuration identity is a SHA-256 fingerprint of canonical JSONB semantic values: class key, classless status and all six normalized nonnegative integer `level_bonuses`. Key order, missing zero fields and numeric formatting do not change it; unknown/null/fractional/negative values refuse. Do not use `updated_at` or introduce class event sourcing. Capture `base_hp` separately only when resource synchronization uses it. Historical replay returns captured configuration/deltas even after edits. The private SQL receipt representation is not a new browser API or the published TypeScript DTO; later adapters must preserve the approved 001A semantics.

001E is CLOSED locally and INSTALLED / VERIFIED / EDGE DEPLOYED per the accepted supplied operator evidence recorded in project state. Trainer/Order commands remain paused and frontend is not published. Its authenticated Edge → service-only command → private authority boundary retains one initial node advisory lock before character lock, location revalidation, clamp-only synchronization and refusal of active stance/unsafe lifecycle. Historical R1/R2 artifacts and class-growth proof remain unchanged. F canonical respec/Renown and the R1 ACL correction are installed per supplied operator evidence; service unprotected38 UPDATE is restored and protected15 remain denied. [F closure](../operations/progression-001F-closure.md) records CLOSED / INSTALLED / VERIFIED / EDGE DEPLOYED per supplied operator evidence at2026-10-07T21:06:27Z; commands remain paused and frontend not published. Creation/admin reconciliation remains001G, not implemented. Owner-approved O1–O14 are now recorded in the [001G-B admin policy](progression-001G-B-admin-policy.md); remaining parameters and separate phase authorizations stay explicit. HOSTED MULTI-SESSION BEHAVIOR UNPROVEN, NATURAL RUNTIME PATH NOT YET OBSERVED and AUTHENTICATED COMMANDS-PAUSED RUNTIME PROBE NOT EXECUTED remain explicit. All engine rules and the one authoritative world heartbeat are unchanged.

A small private PostgreSQL function family owns one XP advancement contract, one trusted permanent-attribute primitive and shared derived-resource synchronization. Narrow domain entries validate combat/craft/admin/trainer/Renown events. Browser clients cannot submit arbitrary trusted deltas. Permanent sources include creation/race, class growth, discretionary investment, Renown, explicit admin overrides and future permanent rewards.

Renown retains six independent per-stat ranks: L30+, cost `10×(selected rank+1)`, chance `max(5,95−10×selected rank)` percent, integer roll0–99 and success exactly when roll<chance. Both outcomes spend RP; success grants selected rank+1 and actual stat+1, while failure changes neither. Investment and lifetime RP never change. No gameplay rank cap is introduced; arithmetic/storage overflow refuses. One stable command has one version and one receipt. Approved F uses a persistent private versioned key and HMAC-SHA256 with unambiguous length-prefixed canonical input and bounded unbiased rejection sampling; rollback/retry is deterministic and committed replay reads the receipt without another draw. Neither operation heals/refills or resurrects; canonical non-level sync clamps after a stat change, and a failed Renown leaves valid resources untouched. Historical Renown remains opaque and nonrefundable. RP earning is outside F: the canonical Combat2 path currently awards XP/gold only. The [F-R1 report](../operations/progression-001F-R1-service-update-repair.md) records supplied F/R1 installation evidence; R1 ACL verification passed; E/F commands remain paused; F is CLOSED / INSTALLED / VERIFIED / EDGE DEPLOYED per operator evidence, frontend not published. RP EARNING AUTHORITY GAP remains explicit.

Combat2 invokes progression **inside** its accepted exactly-once reward transaction, only for a newly accepted claim. Duplicate claims apply no XP/levels/points/growth/milestones. Preserve frozen tick/lifecycle ordering, offscreen qualification, party semantics and rollback; a progression refill cannot resurrect a dead recipient or be overwritten by a later stale proposal.

Approved administrative material grant contract (WOV-IDEA-025): only salvage and the six current primary gem keys. Steward caps per action are1,000 salvage or25 of one gem, never to own characters; Overlord caps are100,000 salvage or1,000 of one gem, with own-character grants explicitly flagged. Require server-derived role, positive integer quantity, reason, atomic checked additive material mutation and UUID-bound audit/replay receipt. Detailed audit retention is12 months; minimal completion proof prevents UUID reuse. No daily quota, mandatory second approver, XP/gold/equipment side effect or retired hybrid/material writer restoration. [Implementation/deployment evidence](../operations/idea-025-admin-material-grant-handoff.md) is local-only until separately installed/deployed/published and runtime verified. Other admin deferrals remain.

Crafting/fusion determines a legitimate XP amount but does not own thresholds, levels, growth, resource formulas or ordinary milestones. Prefer atomic completion+XP; a durable outbox written in the completion transaction is the fallback, with pending delivery represented honestly. Admin XP grants/normal upward advancement consume canonical progression; 001G-B bans direct admin level setting in either direction. Incorrect level/XP requires a separately authorized technical repair; attributes and historical adjustments require explicit Overlord approval and separate provenance. See the [owner policy and exact role matrix](progression-001G-B-admin-policy.md) and [narrow command contracts](progression-001G-B-command-contracts.md) for the prospective O1–O14 rules, including atomic server-owned creation, controlled class bypass, grants, normal-semantic revive, soft deletion/30-day restoration, audit/privacy and clamp-only corrections. The [revised C2 creation blueprint](progression-001G-C2-creation-blueprint.md) supersedes starter equipment: no inventory/equipment, gold200/salvage40/six gems, full calculated HP/CP/MP and server AC, familyless Wayfarer; gameplay family joining fromL1/founding fromL10, five characters including soft-deleted, case-insensitive names and Overlord-only delegated creation with reason/audit. Walking Staff/socket work is deferred to ENG-ITEMS-001. These rules are approved design. [P2-A creation manifest](progression-001G-C2-P2-A-creation-manifest.md) pins the approved initial canonical values; future catalog revisions require Overlord approval. The owner-only creation authority is installed (operator-reported0009), not activated. [P2-B integration handoff](../operations/progression-001G-C2-P2-B-integration-handoff.md) prepares an inactive owner-only bridge and materials dependency containment; legacy writer shutdown is a separate cutover-only artifact. Family/deletion/frontend cutover remain separate activation gates. No generic privileged UPDATE or activation is authorized.

C2-P2-C owner-authorized lifecycle preparation implements own-character soft deletion and Overlord-only reasoned restoration within 30 elapsed days locally. Retained tombstones count toward five characters and retain names, resources, equipment, progression and creation provenance; expiry never purges automatically. The [P2-C handoff](../operations/progression-001G-C2-P2-C-lifecycle-handoff.md) separates owner-private inactive storage/authority from activation-only selection/gameplay fences, three predicate-only session/resource exclusions and UI changes. Owner-approved explicit Overlord purge with reason after the window is now implemented locally. It removes the character, lifetime origin and complete progression history; retains only minimal terminal replay/integrity records and already-approved unexpired12-month receipts; actor-account deletion remains separate. No automatic/ordinary early purge is approved. This scope splits O8 from the broader 001G-D phase, preserves the one authoritative world heartbeat and all four accepted F limitations, and does not activate creation/deletion in hosted gameplay. 0010 installation is operator-reported at source b9d82b8f; no Codex hosted operation or frontend publication.


No intentional dual XP authority during cutover: preparation can be split, activation must coordinate all reachable combat/crafting/admin XP writers. Invariant protection must reject invalid transitions rather than silently partially undo a successful-looking RPC. Local Codex never discovers credentials or administers hosted Supabase; Lovable handles later expressly authorized operations. 001B is read-only installed/runner preflight and installs nothing; the existing Cloud migration pause remains until evidence supports resolution. See the [001B handoff](../operations/progression-001B-lovable-preflight.md) and roadmap001A–H sequence.

## Creatures, targeting and initiation

Source correction (ENG-COMBAT-002): [healthy idle hostile-ability readiness](../operations/templar-ability-and-admin-test-teleport.md) permits submission to the existing authoritative initiation RPC before the first snapshot, including peaceful no_engagement. It does not make ordinary encounter actions ready or bypass synchronization, movement, level/CP/target/stance checks. Rules unchanged; local frontend correction, not live acceptance.



Visible node creatures are a location projection. Peaceful co-location does not itself create Combat2 ownership; a deliberate authoritative engage is required. Living aggressive creatures may cause automatic entry. Engaged encounter creatures, not browser list order, define viable combat targets. Client target/session responses are fenced by node, character, encounter and creature identity.

Owner-approved2026-10-23 (revised): any valid, resolved and committed hostile attack attempt against a normally passive creature provokes aggression for that concrete instance and spawn generation until death, including Basic Attack misses and accepted enemy-targeted ability misses or zero damage. This supersedes direct-damage-only provocation. Refused, invalid, cancelled or uncommitted actions, target selection, entry and non-hostile abilities do not provoke. The authoritative resolver records only the exact validated target; current multi_attack mechanics repeat one target, not unrelated creatures. Standalone DoT ticks, stance pulses, passive procs and retaliation do not independently establish a new hostile attempt. Leaving, encounter quiescence, another player's arrival, healing and regeneration do not remove aggression. No fighters, tanks, effects or encounters are retained for temperament. Death clears the life marker; ordinary respawn restores configured default behavior. Existing heartbeat/resolution ordering remains unchanged; a miss adds no instant retaliation. The [candidate and handoff](../operations/combat2-persistent-aggression-handoff.md) are implemented source, not installed/deployed/live evidence.

A basic attack or supported ability intention occupies the character's action slot for the claimed tick. Server-owned autoattack selects the first living engaged spawn by stable runtime ordering when no captured intent owns that slot. Target death causes authoritative retargeting to the next eligible engaged creature; encounter completion occurs only when no living engaged creature and no lifecycle-preserving durable effect remains.

Fighter entry, tank candidates and shared encounters are snapshot authority. Current tank is chosen at resolution from living, present, identity-matched candidates. Installed `ENG-COMBAT-002` makes newest authoritative `entry_seq` the only priority: re-entry gets a new sequence, departure/death falls back by descending sequence, coordinated party movement remains followers first and leader last, an unrelated newcomer becomes the tank, and fighter UUID is the deterministic impossible-tie fallback. Stored party leadership/tank assignments remain party metadata and do not affect encounter targeting. Project state records installation and operator-reported publication; live multiplayer tank order remains unverified.

Targeting states are deliberately separate:

- `visible` is a living creature projected at the node;
- `selected` is immediate local presentation state only and creates no encounter, fighter, engagement or intent;
- `engaged` is server-owned encounter membership;
- `queued target` is the creature identity frozen into an accepted intent;
- `resolved target` is that identity revalidated against the claimed heartbeat snapshot.

Changing local selection never rewrites a queued intent. A paid/manual intent refuses if its frozen target is dead or invalid; it never silently redirects. Server-owned autoattack may retarget, using runtime creature-row UUID, spawn sequence and creature-definition UUID as deterministic server-derived ordering. Browser list order is irrelevant.

Peaceful co-location, selection, non-hostile abilities and stance input do not start combat. The installed `combat2_hostile_action` boundary accepts Basic Attack or an active authored ability whose server-side target contract is `enemy`; it validates the living target and delegates exact ability, target, replay and spendable-CP validation to the existing `combat_intent` authority. Entry plus that exact intent are one subtransaction, so any refusal leaves no fighter, engagement or intent residue. `combat2_engage` remains the compatible Basic Attack wrapper. Movement-authorized location changes invoke an internal service-only arrival helper: a living relocated character joins for aggressive opposition or an active shared encounter with a living engaged creature, independent of browser presence. Peaceful arrival remains idle. Resolution still waits for the next eligible scheduler opportunity. Project state records installation and operator-reported frontend publication; live arrival and hostile initiation remain unverified.

Client authority is limited to input collection, local selection, pending feedback, prepare animation, interpolation, diagnostics and projection of the latest identity-checked authoritative model. A bounded healthy `syncing` transition may retain that model. Realtime, polling and reconnect only deliver server-owned state. The client never authors or predicts final damage, healing, HP, CP, MP, effects, reservations, rewards, death, creature state or completed movement. It may immediately show `sending`, `engaging`, `queued` and prepare animation; hit, damage, healing, death, activated effects and result animation wait for the authoritative result. Gaps, identity mismatch, reconnect uncertainty and actual stale state fail closed. Every update and late response is fenced by character, node, encounter, target, request and version identity.

At one eligible encounter heartbeat the existing finer order is: due pending transitions/effects, valid captured player intents in server order, server-owned autoattack for a fighter whose slot was not occupied by any captured intent, then creature actions. A captured intent owns the slot even if heartbeat validation refuses it, so no replacement Basic Attack is inserted. Ordinary aggression grants no instant attack; first damage waits for the next eligible heartbeat. A future explicitly authored `ambush` mechanic may define a narrower exception.

Spendable CP is authoritative total CP minus active reservation effects. The client disables and blocks pointer and keyboard input when the known spendable amount is below the authored cost and displays required/available CP, but this is only an input filter. The public intent boundary revalidates the current authoritative amount and queues nothing when insufficiency is already provable; the resolver validates again against the frozen snapshot, and commit fencing prevents double spend. If resources change after a valid queue, resolution refuses the captured intent without cost and without a replacement autoattack.

The complete source audit and source-of-truth matrix are recorded in [the targeting/initiation audit](combat2-targeting-initiation-audit.md). Remaining live verification is tracked by `ENG-COMBAT-002`; it is not inferred from source or installation. Expected initiation latency is at most the wait to the next eligible encounter scheduler opportunity plus delivery time; abnormal intermittent latency remains measurement work under `ENG-DIAG-001`.

## Combat resolution

`ENG-COMBAT-HIT-001` creature grazing rule: for direct creature attacks through `applyCreatureDamage`, margin is `d20 + creature attack bonus - player AC`. Natural 1 misses; a non-natural-20 margin below -5 misses; margins -5 through -1 land as `glancing`; margin 0 or higher retains normal damage. Natural 20 always lands at full normal magnitude, with the existing 1.25x critical rule and authored critical suppression unchanged. Creatures gain neither weak hits nor margin-based strong hits. Player hit qualities, accuracy, AC, damage dice, STR and level scaling are unchanged.

Grazing floors 25% of the normal magnitude after existing outgoing damage reduction and before the existing mitigation pipeline. It has no hard cap and no minimum damage. Existing evasion, percentage/flat mitigation, block and absorb ordering and persistent Force Shield accounting remain intact. This applies to ordinary attacks, supported entry/exit/engagement-opening opportunities, instant direct abilities and boss cast primary/secondary targets. It does not create opportunities or extend attack rolls to periodic/environmental damage. Grazing has distinct combat event wording.

`src/server/combat2/process-node-tick-once.ts` performs exactly one `claimNode → strict decode → player catalogue → captured boss catalogue → resolveNodeTick → commit` chain. It neither re-reads mutable combat state after claim nor retries a commit. `src/shared/combat2/resolver.ts` is a pure function: no IO, wall clock or ambient randomness. RNG streams are seeded from claim-fenced encounter/tick identities.

The resolver's effective order is:

1. Decode the frozen snapshot and build working characters/creatures, derived equipment/caps and durable qualification state.
2. Fold out-of-tick pending transitions into this commit batch; expire/tick effects and DoTs; apply encounter-local passive CP on even candidate ticks; resolve claimed entry/exit opportunity events.
3. Consume every intent within the claim cutoff exactly once, including refusals. Validate presence, target, costs, reservations and ability contract; apply player action effects/damage/healing.
4. Maintain or execute the server-owned autoattack action slot; resolve stance-owned Ignite after player actions.
5. Resolve creature actions: due telegraph first, otherwise deterministic available boss-cast selection/wind-up, otherwise ordinary attack. Starting, continuing or resolving a cast replaces the basic creature attack.
6. Apply mitigation, absorbs and reactions in the damage pipeline; reactive retaliation cannot create duplicate death/reward.
7. Resolve creature/player deaths, durable per-spawn reward qualification, XP/gold/salvage/item proposals, and equipped-item durability loss.
8. Persist effect/autoattack cleanup and finish encounter lifecycle/release decisions.

The commit RPC validates frozen fields, consumes intentions/events, applies resources/effects/deaths/durability/rewards and advances the local tick atomically. Claim leases, state versions, cutoff sequences and request ledgers fence stale work. A rejected or transport-uncertain proposal cannot be treated as committed.

Equipment is a tick dependency only for fighters who are `present` at the frozen claim boundary. Their complete equipped loadout is projected, used for effective stats and fenced through commit; a fighter who then dies or departs during resolution remains protected for that tick. Absent historical fighters remain available for durable participation, reward attribution and already-frozen offscreen effects, but their mutable current/off-node equipment is neither read by the resolver nor included in the proposal fence. Commit still rejects changed, forged or omitted equipment for every claim-present fighter. Project state records installation and deployment of `20261001100000_combat2_present_equipment_fencing.sql`; recovery evidence is operator-reported and multiplayer coverage remains pending.

## Effects and stances

### Ability editor examples (ENG-ABILITY-EDITOR-001)

The editor preserves the runtime mechanic → base ability → specific ability hierarchy. The base owns CP cost, formulas, intervals and mechanic parameters. Simple **Base**, **Stat factor** and **Level factor** fields patch only their corresponding coefficients; advanced dice, transforms, caps and rounding remain intact. A specific ability owns identity, damage type, primary/secondary attributes, accuracy, one `class_scale`, and its optional Status Application (proc). Class assignment, unlocks and overrides remain in Class Config. These editor changes do not change gameplay rules, balance, publication or the two-second world heartbeat.

From a selected saved **Spell Attack** base, **New ability from Spell Attack** opens creation with that base already selected. Enter Frostbolt's name and description, select frost damage, and create: the new draft opens directly for editing. Spell attacks start with INT scaling/accuracy and scale 1; creation never activates or assigns the ability. Unsaved base edits are not inherited until saved. Fireball can be created from the same base, with fire damage and its own scale and optional proc.

The front of both editors shows a fixed level-10 reference using attribute score 14 (modifier +2), not modifier 14. Role binding and scaling use the shared composer/evaluator. For example, an illustrative base of `5 + 2 × INT modifier + 0.5 × level + 1d6`, rounded down, gives **15–20 damage** at level 10 / INT 14; a Frostbolt scale of **1.2** gives **18–24**, while Fireball at **1** remains **15–20**. These are teaching values, not changes to the existing catalogue. Optional proc damage is excluded; normal hit quality is assumed before defenses. Other bound attributes are named honestly (e.g. WIS 14); weapon/context assumptions are displayed when applicable. Missing amount formulas are shown as missing, never fabricated as damage. Changing scale or attributes updates this reference immediately without changing the fixed sample.

Approved Wizard target rules2026-10-27: [ENG-ABILITY-WIZARD-001 design](wizard-redesign.md) owns the five L1/5/10/15/20 choice pairs, caster-owned shared Fireball/Orbs Ignite, shared Chilled, landed-only Conflagrate consumption, direct-only Surge, Focus/Overload base-versus-extra CP and Frost Armor/Weakened contact behavior. It intentionally changes future Wizard rules while leaving current runtime untouched. Wizard fixed stance activation/reservation values are Force Shield10/10, Frost Armor10/10, Surge15/15, Focus15/15 and Orbs20/20; these supersede percentage reservations for Wizard only when implemented. Other classes retain their existing policy. Owner final approval2026-10-27 selects existing damage-soft-scaling for direct Orbs, retains WIS-based Ignite duration30–45s and accepts corrected001B coefficients as the first implementation baseline; later tuning requires tests/gameplay. Implementation and release remain separately gated. The existing lifecycle rules below remain binding; historical percentage descriptions are the pre-redesign source baseline, not a reason to reinterpret the approved Wizard target.

Ability publication uses shared configured composition and assignment overrides before producing versioned Combat2 records (`ENG-ABILITY-001`). Ratios/multipliers retain precision until consumption; HP/count settlement remains integer. Party-presence regeneration uses one two-second heartbeat with authored intervals and explicit normalization in publication metadata. A configured next-hit multiplier/window is an independent offensive charge consumed by the first landed hit. Resource formulas and percentage stance reservation are unchanged. See [Ability publication and semantics](ability-publication-and-semantics.md) for publication, fallback provenance and unresolved authored/prose discrepancies.

- Transient effects expire/tick inside the encounter resolver.
- Persistent effects need explicit durable ownership and lifecycle rules.
- A CP reservation is an authoritative reservation effect; spendable CP is total CP minus active reservations.
- Source defines one character-owned lifecycle for the eight authored stances (`ENG-STANCE-001/002`), now Lovable-reported installed with both Combat2 Edge consumers deployed. Mik's stance frontend publication and live verification remain pending; a related ACL-only helper correction is authored separately. Activation/drop is an immediate idempotent transaction; in combat it also consumes exactly one action slot. Claim freezes stance versions, resolver derives encounter mechanics without a second reservation owner, and commit fences/persists ward changes or death cleanup.
- Reservation is `floor(current effective max CP × authored percentage)`. Cap/equipment changes dynamically resize it without charge/refund; excess reservation clamps spendable CP to zero and never auto-drops the stance. Movement, completion and reconnect retain living-character stance state; death clears it and respawn does not restore it.
- Mik approved a one-time installation reset of positively identified old stance mechanics, linked reservations and stance-owned Force Shield ward state. Lovable reports complete rollback compilation and atomic installation resetting three mechanics/three reservations with protected data unchanged. New authority starts empty; players reactivate after release. No activation-cost refund or raw HP/CP/MP change is allowed. Synthetic behavior coverage and stance live verification remain pending; the installed reset must not be replayed.
- Presentation may group multiple authoritative rows into one semantic stance but cannot merge their mechanics.

Holy Shield currently consists of a retaliation effect plus its reservation effect and is presented as one semantic stance. Repeated activation is refused. Dropping a stance removes the reservation and does not refund the original activation cost.

`ENG-COMBAT-HIT-001` contact policy: normal, critical and grazing attacks establish landed contact unless evaded. Misses and evasion do not establish contact. Holy Shield may react to grazing and to fully mitigated/blocked/absorbed landed hits, retaining once-per-attacker-per-tick restrictions. Effects explicitly requiring positive HP damage retain that requirement. Approved future Frost Armor design also triggers on landed contact, including grazing and fully absorbed hits; Frost Armor is not implemented by this task.

The audited ability-availability matrix, approved character-scoped stance authority and release sequence are in [combat2-ability-availability-and-persistent-stances.md](combat2-ability-availability-and-persistent-stances.md). Project state remains authoritative for installation and verification evidence.

## Movement and party movement

Solo movement validates caller ownership, origin, destination, connection visibility/adjacency, locks/keys, lifecycle fences and MP, then charges and moves atomically under a durable request ID. ENG-MOVE-001 source makes a present fighter's valid movement the same immediate transaction: it fences the origin claim, releases only character-scoped encounter state, marks the fighter absent, moves, charges once and permits authoritative destination arrival. It never resolves a combat tick or exit attack. Coordinated departure freezes the complete mover set and locks character rows by UUID, independently from the follower `joined_at`/UUID/leader-last relocation order. Identical replay is durable; conflicts and stale/dead state fail closed. Destination-less `combat_flee` is a compatibility refusal because relocation requires an authoritative adjacent destination. Installation and live status remain governed by project state.

Coordinated party movement snapshots eligible followers and moves followers before the leader, leader last. Each member has its own survival/result outcome; dead, off-node or non-following members remain independent. Party request/member rows preserve the group transition and stable order. Sources: `20260905194227_fbe2e172-650d-43c2-a3d2-b6dff0c3210a.sql`, `20260908122530_e728cbda-72d0-415c-96bf-a8758fe327ac.sql`, `src/features/combat2/departure.ts`, and `src/features/combat2/party-departure.ts`.

Source and installation evidence exists for solo and party contracts; ordinary solo movement is operator-observed. Coordinated party release/live behaviour remains verification work, not inferred from Git (`ENG-PARTY-001`).

## Rewards and unique items

Gold, salvage and item selection are independent reward channels unless a source explicitly excludes another. Item-source selection must be exclusive: world pool, assigned relational table or unique boss drop—never silent fallback between them. Reward qualification is durable per creature spawn and per recipient; proposals and materialization are exactly once.

World-pool eligibility and weights come from item catalogue fields. Assigned tables use relational loot tables/entries. Unique boss drops require immutable global unique-instance identity across physical holding surfaces. Ground loot and pickup are authoritative transfer boundaries. The pending `20260915200000_combat2_authoritative_reward_channels.sql` and related ADM-025B source are **not installed**; project state is authoritative for its operational status.

Unresolved authoring decisions remain explicit: King Aldric's key plus weapon and multiple unique candidates on one creature; Rusty Key as gate access rather than a global unique; and safe authoring of mutually exclusive sources with no fallback. Do not solve these by inference (`ENG-REWARD-001`, `ENG-REWARD-002`).

## Failure, diagnostics and verification

Scheduler, dispatcher and worker are separate failure domains. The scheduler opens an invocation opportunity; settlement and dispatch return bounded independent evidence so one failure does not erase the other's successful transaction. The dispatcher discovers bounded due work and processes up to four nodes concurrently (each with its own claim lease and atomic commit) without retry loops. The worker owns one claim/decode/resolve/commit attempt. Expired leases can be reclaimed; live claims fence competitors. Deferred database constraints validate cross-row invariants at commit. Operational classifications are bounded and sanitized. The installed `heartbeat_id` may be used only as correlation metadata; diagnostics must never relabel an encounter tick, settlement bucket, per-node invocation UUID, transport request id or delivery cursor as the heartbeat.

Client timing distinguishes authoritative data age from short presentation transitions. Realtime is the preferred delivery path; bounded polling/reconnect recovery is fallback. Old-session responses cannot replace a current projection. Diagnostic recording is bounded, admin-controlled and must not reveal credentials.

The visible event log is bounded in-memory presentation for the mounted character session; browser history is not automatically restored or accumulated. Persistent display preferences and temporary, manually exported diagnostic recordings are separate from authoritative server event history, delivery cursors and rewards.

Verification levels are deliberately different:

| Level | Proves |
|---|---|
| Unit | a local function/adapter contract |
| Resolver fixture | deterministic rules and proposals for captured snapshots |
| Static migration contract | required SQL text/shape exists in Git |
| Executable schema test | SQL compiles and behaves in an isolated schema |
| Installed-schema verification | the actual Cloud definitions/grants match |
| Edge parity/package | generated mirror and transitive deployment boundary match source |
| Bounded live diagnostic | installed chain timing/classifications for a controlled run |
| Manual gameplay | player-visible behaviour under the observed conditions |

> “All tests green” proves only the boundaries exercised by those tests. It does not prove an installed production chain unless installed/live boundaries were tested.

An engine change must minimally include focused unit/fixture tests, migration contracts plus executable SQL when SQL changes, strict decoding/typecheck, mirror parity when shared Edge source changes, and project-state evidence separated into source, installed, released and live-verified stages. Manual evidence must say who observed it and may not be promoted to direct Cloud verification.

## Status matrix

Detailed volatile facts belong in [project state](../operations/project-state.md).

| Area | Intended rule | Source | Installed/released/live | Remaining work |
|---|---|---|---|---|
| World heartbeat | one 2s authority; phased due work | implemented | identity installed; dispatcher deployed; frontend operator-reported published | bounded live correlation verification (`ENG-HB-001`) |
| Combat2 processing | bounded claim/resolve/commit | implemented | live operator evidence | latency measurement |
| Engagement/release | peaceful deliberate, aggressive automatic, present-only ownership | implemented | installed; operator reported live | targeting audit |
| Resource settlement/delivery | OOC 4s settlement and authoritative delivery | implemented | installed; operator reported live | jitter evidence |
| Solo movement | immediate atomic OOC move; immediate serialized combat departure | implemented | ENG-MOVE-001 installed; frontend operator-reported published | bounded race/live verification |
| Party movement | immediate coordinated transition, follower-first/leader-last | implemented | ENG-MOVE-001 installed; frontend operator-reported published | bounded installed/live verification |
| Logs/diagnostics | bounded authoritative delivery/recording | implemented | see project state | world-vs-encounter tick label |
| Targeting/initiation | immediate intention, next-heartbeat outcome | implemented for ENG-COMBAT-002 | installed; frontend operator-reported published | live arrival/hostile/tank-order verification |
| Stances | character-owned reservation/state; encounter-derived mechanics | implemented ENG-STANCE-001/002 source | Lovable-reported installed/deployed; not published/live-verified | ACL-only helper follow-up, Mik's publication and bounded live verification |
| Food | authoritative amount/expiry | not complete | not claimed | `ENG-FOOD-001` |
| Rewards/ADM-025B | exclusive item source, exactly once | pending | not installed | `ENG-REWARD-001/002` |
| Inactive return-home | safe authoritative inactivity transition | not designed | not installed | `ENG-LIFECYCLE-001` |

## Maintainer source index

- Heartbeat/settlement: `supabase/migrations/20260923100000_authoritative_ooc_resource_settlement.sql`
- Resource formulas: `src/shared/formulas/resources.ts`
- Resolver: `src/shared/combat2/resolver.ts`
- Worker/dispatcher: `src/server/combat2/process-node-tick-once.ts`, `src/server/combat2/dispatch-node-ticks-once.ts`
- Delivery/presentation: `src/features/combat2/`
- Movement: `src/features/combat2/departure.ts`, `src/features/combat2/party-departure.ts`
- Operational evidence: `docs/operations/project-state.json` (canonical) and generated `project-state.md`

ENG-ABILITY-001 follow-up: fresh configured export and eight-stance source-SQL comparison completed locally; installed SQL definitions remain unverified. Battle Cry removes 10 percentage points of incoming enemy crit chance (separate from critical damage softening); Grand Finale has no bonus die; Consecrate keeps eligible hostile living node scope; Rend initial weapon hit awaits balance design. No CP cost/reservation/resource formula or heartbeat change. See [ability publication contract](ability-publication-and-semantics.md).

## Raw attributes (ENG-ATTR-002, approved 2026-11-30)
No formula converts an attribute into a bonus or modifier; ENG-ATTR-001's `(A − 10) / 2` is retired. Every formula multiplies the raw attribute by its own coefficient and rounds once at the end (approved table: `docs/design/attribute-formulas-eng-attr-002.md`). Core values: max HP = class base + CON + 5 × (level − 1); max CP = 30 + 3 × (level − 1) + INT + WIS; max MP = 100 + 5 × DEX + 2 × (level − 1); AC = class AC + DEX / 2; weapon and creature damage add STR / 2; creature attack bonus gains +5 to match the AC shift. Ability calc `stat` terms read the raw attribute; stored coefficients were rebalanced once (linear terms × 0.25, square-root curves made linear at attribute 18 with their cap kept, threshold steps moved to the same trigger attribute) and are marked `attrScale: 'raw'`. Database-side resource, carry, vendor, stance-ward and Force Shield formulas follow the same rule.
