# Formler med attributten direkte (ENG-ATTR-002)

## Mål
Alle formler bruger attributværdien som den er (INT 14 = 14). Der findes ingen omregning til bonus eller modifier. Al balance sættes på ny med nye koefficienter.

## Faser
1. **Ny formeltabel til godkendelse.** For hver formel (max HP/CP/MP, AC, våbenskade, træf, crit, anti-crit, block, regenerering, handel, bæreevne, stances, procs, ability-stat-led) foreslår jeg en ny formel med rå attribut og viser tal ved attribut 8, 10, 14, 18, 24, 30 og level 1/10/20/42, side om side med i dag. Du godkender eller justerer koefficienterne, før koden ændres.
2. **Kampreglerne.** Formlerne skrives om til den godkendte tabel. Bonus-funktionen fjernes helt, så ingen formel kan bruge den ved en fejl.
3. **Abilities.** Alle gemte ability-formler i databasen får nye koefficienter efter tabellen (fx stat-led ganges med rå INT). Editoren og dens level-10-eksempel viser rå attribut.
4. **Skærme.** Karakterpanelet viser kun attributten og de konkrete effekter (fx "+14 CP"), ingen bonus i parentes. Admin-spilmanualen opdateres.
5. **Tests og balance.** Nye tests for hver formel med tallene fra tabellen. Kampens faste referencetests laves om. Testkampe på level 1, 10 og 20 for at sammenligne kamplængde med i dag.
6. **Udrulning.** Database først, så kampserveren, så frontend. Du publicerer selv.

## Risici
- Alt balanceres om, så kampe kan føles forkerte, indtil tabellen er justeret.
- Eksisterende karakterers gemte max HP/CP/MP genberegnes ved udrulning.

## Technical details
- `attributeBonus` (src/shared/combat2/rules/stats.ts, 159 brug i 35 filer) slettes; formler læser stat direkte og runder én gang til sidst.
- Ability-calc `stat`-term evalueres som rå attribut; dataændring af abilities/base_abilities via migration med backup af gamle værdier.
- DB-side max-HP/CP-beregning opdateres i samme migration.
- Edge-spejl regenereres; golden master regenereres og gennemgås.
- Spec `docs/design/game-engine.md` (erstatter ENG-ATTR-001-afsnittet), roadmap, AGENTS.md-regel og memory `game/attribute-bonus` opdateres i samme commit.
