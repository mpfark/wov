# Attributes direkte i alle formler (hele spillet om)

## Mål
Alle beregninger bruger attribute-værdien direkte (fx INT 14) i stedet for modifieren ((attribute − 10) / 2). Kampens rytme, MUD-stil og regler for hvem der må hvad er uændrede. Al balance regnes om, så spillet føles som i dag ved normale attributes, og derefter justeres.

## Princip for omregning
For at undgå at alt bliver ~7 gange stærkere, omskrives hver formel så den giver samme resultat ved en "normal" attribute (10–18) som i dag:
- Gammel: k × modifier  →  Ny: k × (attribute − 10) / 2 som udgangspunkt, derefter forenklet til en ren attribute-faktor, fx 0,5 × INT − 5, eller en lille procent pr. attribute-point.
- Hvor en ren skalering er bedre (fx regen, varighed), bruges "pr. attribute-point over 10".
- Afrunding sker kun til sidst i hver formel, ikke undervejs.
Der laves en sammenligningstabel (gammel vs. ny ved attribute 8, 10, 14, 18, 24, 30) for hver formel, før den tages i brug.

## Faser
1. **Kortlægning og regelbeslutning** — alle steder der omregner attributes (≈ 26 filer, kerne i kamp-, stat-, resource- og økonomiregler) listes i specifikationen med gammel og foreslået ny formel. Mik godkender tabellen.
2. **Motorens regler** — kampregler (træf, AC, skade, crit, block), stats (HP, CP, MP), resources/regen, økonomi og procs/stances bruger attributes. Ét fælles hjælpemodul erstatter modifier-funktionen; den gamle fjernes, så ingen formel kan blive glemt.
3. **Abilities i databasen** — alle base- og class-ability-formler skrives om til attribute-form med en engangs-dataændring. Ability-editoren og dens level-10-eksempel viser attribute direkte ("INT 14 × 0,5").
4. **Skærme** — karakterpanel, stat-planlægger, vendor, creature-admin og kamp-forudsigelse viser attribute-baserede tal; modifier-visninger fjernes.
5. **Tests og balance** — kampens faste reference-tests (golden master) regenereres bevidst med ny forventning; nye tests pr. formel med Miks tal. Testkamp i Proving Ground og en rigtig kamp i King's Pastures sammenlignes med i dag (rundelængde, skade pr. runde, tid til død).
6. **Udrulning** — databaseændring, derefter kampserveren, så frontend; Mik publicerer selv. Alt i samme vindue, så server og database aldrig regner forskelligt.

## Hvad du kan forvente
- Spillet føles ens ved normale attributes; høje attributes skalerer jævnere (ingen trin hver 2. point).
- Formler bliver lettere at læse: "INT × 0,5" i stedet for "INT-modifier".
- Kræver godkendelse af formel-tabellen (fase 1) og af udrulningen (fase 6).

## Teknisk
- Berørte kerner: src/shared/combat2/rules/{combat,stats,resources,economy}.ts, src/shared/combat2/{mechanics,resolver}.ts, src/shared/combat/pure/rolls.ts, src/shared/config/ability-editor-preview.ts, c3/loader, load-ability-calcs; Edge-spejl regenereres via edge-mirror-generatoren.
- getStatModifier slettes; ny attributeScale/attr helpers i rules/stats.ts. Edge-mirror- og import-graph-tests bevarer paritet.
- abilities/base_abilities formel-JSON migreres via lov_database--migration (data-only, ingen skemaændring); evaluateCalc får nyt term "attr" og "mod"-term fjernes efter migration.
- Spec (docs/design/game-engine.md) og roadmap opdateres i samme commit med ny regel-ID (ENG-ATTR-001); project-state opdateres.
- Hukommelsesnoter om modifier-formler (weapon-mechanics, class abilities, core-mechanics) opdateres.
