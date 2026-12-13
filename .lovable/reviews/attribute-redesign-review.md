# Attribute Redesign: tabel til din gennemgang

Dette er et **forslag**, ikke ændringer i spillet. Gennemgangen dækker alle 36 class-abilities, fem statusdefinitioner, ressourcer, klassebonusser og de læste serverformler. Den fulde tekniske gennemgang ligger i projektets dokumentation: `docs/design/attribute-redesign-stage-3-proposal.md`.

## Classes

| Class | Hovedattribute | Fælles overlevelse |
|---|---|---|
| Warrior, Templar | STR | CON |
| Ranger, Assassin | DEX | CON |
| Wizard, Healer, Bard | INT | CON |

Alle seks attributes bevares. WIS bliver læring; CHA får sin nye rolle med relationer senere.

## Før → foreslået efter

| Område | Nu | Forslag |
|---|---|---|
| CP-maksimum | Level + INT + WIS | Level + 2 × classens hovedattribute |
| CP-genopbygning | WIS | Classens hovedattribute; samme rytme |
| HP | CON | Uændret |
| Bevægelsesenergi og generelt forsvar | DEX | CON |
| Grundangreb | DEX til træf, STR til skade | Classens hovedattribute til begge |
| Ekstra træfbonus | INT hjælper også andre classes | Fjernes, så der ikke er et skjult INT-krav |
| Crit | DEX for alle | Classens hovedattribute |
| Klassebonus hver 3. level | Forskellige stat-par | +1 hovedattribute, +1 CON |
| Ability-styrke | Flere forskellige attributes | Hovedattribute; CON til passende defensive pools/varighed |
| WIS og Familiarity | Ingen sammenhæng endnu | +2% læringshastighed pr. WIS, højst +50% |
| CHA-priser og guld | Eksisterende økonomibonusser | Bevares indtil den senere relations-/økonomietape |

Ved level 10 og hovedattribute 14 giver CP-forslaget **85 CP**. Med WIS14 giver en almindelig sejr ved samme level **5 Species XP og 2 Family XP**; uden WIS-bonus er det 4 og 2. Heltalsafrunding betyder, at ikke hvert WIS-point giver mere XP ved hver lille sejr. WIS ændrer ikke rank-krav, maksimum eller Family-kravet om forskellige Species.

## Det skal vi især passe på

- Det er en reel balanceændring: blandt andet forsvinder den ekstra INT-træfbonus fra fysiske classes. Vi kan ikke love identisk sværhedsgrad.
- Force Shield har forskellige stat-afhængigheder i kampreferencen og uden for kamp; begge skal afstemmes.
- En serverberegning efter crafting-XP bruger 2 × WIS til CP i stedet for INT + WIS. Den skal indgå, selv om opskrifter og items ikke ændres.
- Barrage, Eagle Eye og Grand Finale skal ikke blive utilsigtet stærkere, når to stat-led samles på ét.
- Eksisterende investerede point, udstyr og Familiarity bevares. Tidligere automatiske klassebonusser må kun omfordeles, hvis deres oprindelse kan dokumenteres og overgangen godkendes.
- Ingen nye Bonds, item-/gemændringer, passive kampbonusser fra Familiarity eller ændring af tosekunders kamp.

**Godkendelse nedenfor gælder tabelretningen som grundlag for næste arbejde. Installation af serverændringer og udrulning aftales særskilt.**
