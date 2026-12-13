# Overdragelse — Attribute Redesign etape 3, formelforslag

## Gennemgået source og scope

- Dokumentations-only forberedelse godkendt af Mik den 13. december 2026; ingen implementering eller release.
- Gennemgået præcis commit: `b16deadbb0491b7a0a05a4256ccc9a121526dc3c`.
- Start-HEAD og lokal origin/main-reference: `877713ecac0e30922bedceb42bb67c387195114c`. Platformen håndterer fetch/push; ingen ny fetch eller remote-tilstand påstås i denne opgave.
- Project-state baseline: `10588d494e8e75de556d4ab7211a76443396086a`; ancestor-check mod start-HEAD bestod. Ingen konflikt fra nyere descendant.
- Ændrede filer: de to artefakter nedenfor, design-direction, engine-specifikation, engine-roadmap, root roadmap og project-state JSON/genereret Markdown. Ingen app-/SQL-/workerfiler ændret; øvrigt arbejde bevaret, ingen stash.
- IDs/afsnit: ENG-ATTR-003, WOV-DIR-ATTR-001, ENG-BALANCE-001 og ENG-FAMILIARITY-001; Resources and attributes, Raw attributes, Combat resolution, Effects and stances, Rewards and unique items, Failure/verification. Alle aktive regler bevaret.

## Artefakter og checks

| Artefakt | SHA-256 |
|---|---|
| docs/design/attribute-redesign-stage-3-proposal.md | d954206709fba5215ad217a4cb588c3a8ec4de8d3bf543778a95d57d50a033b3 |
| .lovable/reviews/attribute-redesign-review.md | a51f0fd82f0d10ec96c67a8f52c5e1a5bf432781b8969c3ba303fde873e6c419 |

- Dokumentationskontrol: 36 unikke class-ability-rækker matcher referencekataloget; fem statuses; tre resource-regnevektorer og fem WIS/Familiarity-regnevektorer bestod; canonical links eksisterer.
- `bun run project-state:check` og `git diff --check` bestod. Seneste platform-build efter dokumentændringer: build OK. Ingen ændrede runtime-regler, derfor ingen nye gameplay-tests/typecheck/browserkontrol; dette er ikke live balancebevis.
- Læste live authoring-kataloger og udvalgte resource-/stance-/crafting SQL-definitioner via tilladt read-only Cloud-tool ca.11:41–11:43 UTC. Deployeret worker-bundle-identitet blev ikke verificeret.
- SQL-artefakter/installation/ACL-mutation: N/A. Edge-deployment/secrets: N/A. Frontend-activation/publication: N/A.

## Minimal hosted kontrol og næste autoriserede handling

Nu: Mik gennemgår før/efter-tabellen. Formelværdier, defensiv binding og eksisterende growth-håndtering er stadig forslag. Ingen yderligere hosted operation kræves for dokumentleverancen.

Ved senere implementering: fastfrys composed katalog; afklar både rolle- og hard-coded stat-led, aktive vs inaktive forsvarshelpers, Force Shield OOC/kamp og crafting-XP-resourceafvigelsen. SQL kræver særskilt review/autorisation og installation/verifikation før separat godkendt kompatibel Edge-release, dernæst frontend og Miks manuelle publication. Kapitel9 i forslaget beskriver de nødvendige tests og stopgrænser.

## Autorisation, stop og bevaring

- Kun gennemgang og dokumentation er udført. Ingen mutation af characters, progress, classes, abilities, items, migrationhistorik, world-controls eller scheduler. Ingen gameplay-kald eller publication.
- Tidligere growth må aldrig rekonstrueres fra nuværende class × level; investerede point, receipts og earned Familiarity bevares. Uklart provenance eller drift kræver afklaring, ikke automatisk respec/datarewind.
- Åbent: Miks godkendelse/revision af tabelretningen; præcis growth-cutover-beslutning; senere lokale/runtime-tests og særskilte release-autorisationer. Naturlig Familiarity rank-up og multiplayer er fortsat uverificeret fra etape2.
