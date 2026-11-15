# Ability editor completion handoff

## Reviewed source and scope

Mik authorized direct selected-base creation, front-page level-10 / INT-14 damage and canonical examples. Specification: Effects and stances / Ability editor examples; roadmap ENG-ABILITY-EDITOR-001. Gameplay rules, formulas, heartbeat and content balance preserved.

Starting and fetched origin/main: `f133acc844118e45fb4eef96f5f53b11b884cd5c`. Baseline `e1faa06b4fbf59d723636bde74af6abd503609a2` is an ancestor of both. No manual commit/push; subsequent managed source identity is not independently reported here. Unrelated source retained.

Affected files: AbilityConfigManager; BaseAbilityEditor; ClassAbilityCreateDialog; new AbilityDamagePreview and ability-editor-preview helper; new numeric and creation tests; AGENTS.md; specification and canonical roadmap; root task roadmap; project-state JSON/generated Markdown; this handoff.

## Artifacts and local checks

| Artifact | SHA-256 |
|---|---|
| src/shared/config/ability-editor-preview.ts | 4ad48ead6bf8a7f4f74dbef1e0a6130864ea1780c855ad9f87b2da11e60b2ae8 |
| src/components/admin/ability/ClassAbilityCreateDialog.tsx | 0da888c4fd1f4b10892dcf5039759195c2312f072a184c0fbb3163eded77da64 |
| src/components/admin/AbilityConfigManager.tsx | bb541ee16a6267c9860ef77d4d3aa21a353cd67a8af5e6ec575b93619dc103c0 |

68 tests passed: numeric preview4, simple formula3, library14, creation1, golden fights46. Preview build OK. Project-state generation/check passed. SQL/Edge artifacts, installations, deployment and generated Cloud types: N/A, unchanged.

## Minimal hosted verification and ordered delivery

Authenticated requester preview at 2026-11-15 15:45–15:46 UTC: selected Spell Attack, opened direct creation, entered a disposable draft and submitted. Existing `abilities` row-level policy refused insert. No test row created. Do not claim successful hosted create/readback or bypass the policy. Mocked creation proves selected-base payload, draft status, inherited CP, scale1, INT and returned ID.

Cancelled the dialog and selected existing Fireball. Front preview showed level10/INT14 =12, changing local unsaved scale to1.2 showed14. Desktop1280x1800 and mobile390x844 inspected; no horizontal overflow. Existing optional proc section remained. No existing content saved; no world/gameplay changes. Reference is normal pre-defense authored magnitude, not actual hit damage or proc damage.

## Authorization, STOP and recovery

Authorized editor/source/documentation task only. No SQL/ACL changes, role escalation, worker deployment or frontend publication performed. Creation end-to-end is BLOCKED by existing requester permissions; smallest next action is a separately scoped ability-authoring permission review. Existing draft-save refusal is surfaced without retrying or manufacturing a new identity. Frontend is ready for Mik's manual publication with that explicit limitation; publication is not performed by Lovable.