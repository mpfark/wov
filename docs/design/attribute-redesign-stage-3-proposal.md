# Attribute Redesign — etape 3: godkendt model og implementeringsbaseline

WOV-DIR-ATTR-001 / ENG-ATTR-003. Mik godkendte designretningen med justeringer den 13. december 2026. Dette dokument er den godkendte implementeringsbaseline. Source, Cloud-installation, Edge-deployment og frontend-publicering er separate tilstande; se project state. Ingen Cloud-ændring eller deployment er autoriseret af dette dokument alene.

## 1. Princip og afgrænsning

**En class definerer, hvad karakteren er god til. Spillerens valg af attributes definerer, hvordan karakteren er god til det.**

Alle seks attributes, racebonusser og valgbare attribute points bevares. Formler bruger rå attribute-værdier direkte; der findes intet attribute→modifier-trin. Class scaling samles om STR, DEX eller INT, mens alle attributes har en universel funktion uden at blive obligatoriske.

Etape 3 ændrer bevidst class- og resourceformler, angrebsbindinger og WIS-læringshastighed. Den indfører ikke Class Bonds, Player Bonds, NPC Relations, Familiarity-kampbonusser, nye passive forsvarsmekanikker eller itemization-redesign. Ability-identitet, mechanics, målregler, statuses, procs, CP costs og cooldowns bevares som udgangspunkt. Den autoritative tosekunders heartbeat og alle commit/ejerskabsregler bevares.

## 2. Godkendt attribute-model

| Attribute | Universel funktion | Class-specifik funktion |
|---|---|---|
| STR | Eksisterende carrying capacity og vægtbaserede bevægelsesomkostninger | Warrior og Templar scaling |
| DEX | Armor Class og critical hit chance | Ranger og Assassin scaling |
| CON | Max HP, HP regeneration, Max MP og MP regeneration | Defensive abilities, pools og relevante durations |
| INT | Max CP | Wizard, Healer og Bard scaling |
| WIS | CP regeneration og Creature Familiarity | Fremtidig Class Bond progression |
| CHA | Eksisterende økonomiske funktioner | Fremtidige Player Bonds og NPC Relations |

Effektive attributes følger fortsat eksisterende base/progression/gear- og durability-regler. Broken eller ugyldigt udstyr bidrager ikke. Resource caps bevares: HP 10.000 og CP/MP 5.000.

## 3. Classes, growth og Wayfarer

`P` er classens primary attribute, `L` level. Ved eksisterende destination milestones 3/6/…/42 gives +1 P og +1 CON. Der er ikke flere automatisk tildelte point end før, og class/config-provenance og replay-regler bevares.

| Class | Primary | Automatisk growth |
|---|---|---|
| Warrior | STR | +1 STR, +1 CON |
| Templar | STR | +1 STR, +1 CON |
| Ranger | DEX | +1 DEX, +1 CON |
| Assassin | DEX | +1 DEX, +1 CON |
| Wizard | INT | +1 INT, +1 CON |
| Healer | INT | +1 INT, +1 CON |
| Bard | INT | +1 INT, +1 CON |

Runtime-key forbliver `assassin`. Wayfarer er bevidst classless og bruger **højeste effektive værdi af STR, DEX og INT** som midlertidig P til basic damage og accuracy. Ved class-valg overtager classens faste binding. Wayfarer får ingen class milestones eller class-specifikke abilities. Universelle INT-CP, WIS-regen/læring og DEX-AC/crit gælder også Wayfarer.

Eksisterende karakterer omfordeles ikke automatisk. Nye growth-regler gælder fremadrettede dokumenterede milestones; nuværende class × level må ikke bruges til at rekonstruere historik.

## 4. Generelle formler

| Område | ENG-ATTR-002 før | ENG-ATTR-003 godkendt |
|---|---|---|
| Max HP | class-base + CON + 5×(L−1) + flat gear HP | Uændret |
| HP-regen | 2 + floor(sqrt(max(CON−10,0))) + gear/milestones/Inn | Uændret; ingen passiv HP-regen i kamp |
| Max CP | 30 + 3×(L−1) + INT + WIS | **40 + 4×(L−1) + INT** |
| CP-regen | 2 + floor(sqrt(max(WIS−10,0))) + CP-milestone | Uændret, inklusive diminishing returns og firesekunders cadence |
| Max MP | 100 + 5×DEX + 2×(L−1) | **100 + 5×CON + 2×(L−1)** |
| MP-regen, basisrate | round((5 + 0,25×DEX)×0,67) | **round((5 + 0,25×CON)×0,67)** |
| Player AC | floor(class-AC + DEX/2) + gear/shield | Uændret |
| Basic damage | weapon-roll + STR/2 og eksisterende riders | weapon-roll + **P/2** og samme riders |
| Basic/ability accuracy | min(8,floor(accuracy-stat/4)) + proficiency; ekstra min(5,floor(INT/5)) når accuracy ikke er INT | min(8,floor(**P**/4)) + samme proficiency; **INT-ekstraled fjernet** |
| Crit-range bonus | min(4,floor(DEX/7)) | Uændret for alle classes |
| Creature skade/træf | Eksisterende creature-formler | Uændret |
| STR carrying capacity | max(10,floor(STR+2)) | Uændret |
| CHA økonomi | Eksisterende salg/køb/guld-funktioner | Uændret |

DEX-classes har en naturlig AC/crit-fordel, og INT-classes en naturlig CP-fordel. Attributes skal ikke være symmetriske; samlet balance vurderes gennem representative tests.

**Forsvarsafgrænsning:** AC flyttes ikke til CON. WIS anti-crit, DEX/STR shield-block og STR minimum-damage-floor i inaktive helpers må ikke genoplives. Kun aktive, authored defensive abilities ombindes som eksplicit beskrevet.

## 5. CP-balance og management

Forskellen mellem ny og gammel Max CP er:

`[40 + 4×(L−1) + INT] − [30 + 3×(L−1) + INT + WIS] = L + 9 − WIS`.

Eksempler med INT 10 og uden gear:

| Level | WIS 10: før → efter | WIS 14: før → efter | WIS 18: før → efter |
|---:|---:|---:|---:|
| 1 | 50 → 50 | 54 → 50 | 58 → 50 |
| 10 | 77 → 86 | 81 → 86 | 85 → 86 |
| 20 | 107 → 126 | 111 → 126 | 115 → 126 |
| 42 | 173 → 214 | 177 → 214 | 181 → 214 |

Formlen er valgt som godkendt udgangspunkt, ikke som påstand om identisk balance. Lave-level karakterer med meget WIS kan få mindre pulje; alle classes får til gengæld en tydelig level-vækst uden INT-investering. INT øger kun puljen, ikke regeneration eller damage for ikke-INT-classes. WIS understøtter fortsat regeneration og læring. En Warrior kan vælge STR til kampstyrke eller INT/WIS til hyppigere ability-brug; en Wizard kan ikke optimere damage, pulje og regeneration gennem INT alene.

CP costs, reservations, cooldowns, level-milestones og firesekunders regeneration bevares. Ved cutover clampes current CP til nyt maksimum; et højere maksimum giver ikke gratis current CP. HP/MP følger samme clamp-only cutover uden healing eller genoplivning. Stance-reservationer genberegnes efter eksisterende regler uden refund eller automatisk drop.

## 6. Alle 36 class assignments

Generel accuracy bruger P, mens DEX-crit og DEX-AC fortsat er universelle. “P” nedenfor betyder classens primary. CON bruges kun til defensive pools, overlevelse og relevante defensive durations. Coefficients/thresholds må kalibreres, hvor sammenlægning ellers giver utilsigtet dobbeltskalering; den faktiske composed før/efter-baseline og numeriske tests er bindende for disse kalibreringer.

| Class | Ability | Godkendt binding |
|---|---|---|
| Warrior | Power Strike | STR damage og accuracy |
| Warrior | Second Wind | CON heal |
| Warrior | Battle Cry | STR mitigation-magnitude; mechanics uændret |
| Warrior | Rend | STR bleed; CON duration |
| Warrior | Sunder Armor | STR reduction; CON duration |
| Ranger | Aimed Shot | DEX |
| Ranger | Eagle Eye | DEX offensive bonus; kalibrer tidligere DEX/WIS-blend uden dobbeltskalering |
| Ranger | Barrage | DEX damage og arrow thresholds; kalibrer antal og magnitude eksplicit |
| Ranger | Nature’s Snare | DEX root-duration |
| Ranger | Disengage | DEX evasion; CON duration |
| Assassin | Backstab | DEX |
| Assassin | Shadowstep | DEX ambush/offense; CON duration |
| Assassin | Envenom | DEX poison magnitude og stack-kapacitet; kalibrer merged thresholds |
| Assassin | Eviscerate | DEX damage og per-stack bonus |
| Assassin | Cloak of Shadows | DEX evasion; CON duration |
| Wizard | Fireball | INT |
| Wizard | Frostbolt | INT; chilled/status-valg bevares |
| Wizard | Force Shield | CON ward-pool; INT reformation; combat og OOC samme kontrakt |
| Wizard | Arcane Surge | INT; eksisterende multiplier-mekanik bevares |
| Wizard | Orbs of Fire | INT til alle offensive orb/Ignite-led; ingen tilbageværende WIS-offense eller dobbeltskalering |
| Wizard | Conflagrate | INT |
| Healer | Smite | INT |
| Healer | Heal | INT |
| Healer | Transfer Health | INT healing; CON minimum-egen-HP |
| Healer | Purifying Light | INT regen-magnitude; CON duration |
| Healer | Divine Aegis | CON pool og duration; INT kun til eksisterende authored reform/support-led |
| Bard | Cutting Words | INT |
| Bard | Inspire | INT support/CP-led |
| Bard | Dissonance | INT magnitude/duration |
| Bard | Crescendo | INT magnitude; CON duration |
| Bard | Grand Finale | INT burst og crit-edge; kalibrer samlet magnitude/crit uden dobbeltskalering |
| Templar | Judgment | STR damage og accuracy |
| Templar | Holy Shield | STR retaliation; CON defensive pool/duration |
| Templar | Shield Wall | STR chance-led; CON block-amount; eksisterende final chance-cap |
| Templar | Consecrate | STR heal/burn; CON tick-ladder |
| Templar | Divine Challenge | STR mitigation; CON duration; taunt bevares |

Ingen blanket `secondary = CON`-regel er tilladt. Offensive bonusled, arrow count, stack count og per-stack multipliers bruger P. Hard-coded statfelter, `accuracy_stat`, `amount_calc`, `duration_calc`, `multiplierCalc`, `mechanic_calcs`, `stat_threshold` og `effect_config.stat_roles` gennemgås i den composed catalog-baseline.

## 7. Base, statuses og procs

Base abilities og ikke-assigned aliases skal forblive gyldige. De fem statusdefinitioner Bleed, Ignite, Poison, Chilled og Scorched genbruger deres identitet, interval, caps og mechanics. Chilled/Scorcheds faste effekter får ikke ny statskalering. Optional Status Application/proc forbliver et authoring-valg. Item-procs og itemization redesign hører til etape 5; regressionstests skal kun påvise at generiske ændringer ikke ombinder dem utilsigtet.

## 8. WIS og Creature Familiarity

Godkendt learning-multiplier ved den accepterede reward-claim:

`W = max(effective WIS, 0)` og `learning multiplier = 1 + W / (W + 50)`.

Der er intet hårdt cap; multiplicatoren nærmer sig asymptotisk 2. WIS ændrer kun læringshastighed, ikke ranks, unlocks, maksimum, breadth, deltagelse, testudelukkelser eller replay.

| WIS | Multiplier |
|---:|---:|
| 0 | 1,0000 |
| 10 | 1,1667 |
| 14 | 1,2188 |
| 18 | 1,2647 |
| 25 | 1,3333 |
| 50 | 1,5000 |
| 100 | 1,6667 |

**Valgt afrundingsløsning:** decimal-rest beholdes separat pr. karakter og Species/Family-progressionsrække uden forudgående afrunding til hele XP. Hver victory lægger den beregnede learning-XP til resten; hele XP-point lægges til den synlige eksisterende XP, og kun decimalresten videreføres. Dermed har også små WIS-investeringer reel værdi over flere sejre, og Family XP får også gavn af kurven. WIS 0 og eksisterende rækker starter med rest 0. Synlige XP, ranks og thresholds forbliver heltal. PostgreSQLs numeriske division kan placere et matematisk helt totalsum infinitesimalt under heltallet (for eksempel tre awards ved WIS 25); derfor bruges en repræsentationstolerance på 0,000000000001 kun ved heltalsgrænsen, og en tilsvarende negativ/nul-rest normaliseres til 0. Den ændrer ikke almindelig fractional progress. Native tests fastlåser 0/10/25 WIS og replay.

Replay returnerer den oprindeligt accepterede award og remainder-transition; senere WIS/gear genberegner ikke historik. Eksisterende XP/victories/ranks/breadth bevares uden retroaktiv bonus. Family share og under-level multipliers anvendes før rest-bogføringen. NULL Species/Family opretter ingen kunstig progression.

## 9. Eksisterende karakterer og respec

Alle nuværende attributes, investerede discretionary points, racebonusser, class growth, Renown, receipts, XP/levels, Familiarity og anden optjent progression bevares. Der må ikke udføres blanket redistribution eller subtraktion af WIS/CHA/DEX ud fra nuværende class.

Mik har godkendt **én ekstra gratis respec-token pr. eksisterende karakter**. Tokenet bruges frivilligt gennem den eksisterende server-authoritative, provenance-begrænsede respec. Kun dokumenteret refundable discretionary investment refunderes; opaque base, race, automatisk growth, Renown og permanent rewards røres ikke. Tokenet gør ikke udokumenteret growth refundable og udløser ingen automatisk respec. Cohort, stable request identities, eksisterende token-saldo og replay skal gøre tildelingen exactly-once; Cloud-mutation afventer fortsat særskilt installationsgodkendelse.

## 10. Implementering og release-rækkefølge

1. Fastfrys composed før-katalog; implementér canonical class/resource/combat-regler og numeriske tests.
2. Rebind/kalibrer 36 assignments og fem statuses; kør golden master, strict decoding og Edge-mirror parity. Forventede ændringer reviewes som tal, ikke blindt accepterede snapshots.
3. Afstem creation, allocation/respec/join/level-up, crafting-XP, OOC settlement, stances/Force Shield og Familiarity i forberedt forward-SQL med native fixtures og eksplicit ACL.
4. Dokumentér faktiske coefficients, CP-konsekvenser og afvigelser i handoff. **Stop før Cloud-installation, SQL-cutover og deployment indtil Miks særskilte godkendelse.**
5. Efter godkendelse: SQL først, derefter kompatible combat-workers, derefter frontend og Miks manuelle publicering. Browser prediction og server rules må ikke blandes i aktive kampe.
6. Afgrænset acceptance: L1/10/20/42, attributes 8/10/14/18/30, alle syv classes og Wayfarer, CP exhaustion/reservation/regen, gear/broken gear, Force Shield, death/respawn, multiplayer og Familiarity med lille/høj WIS.

Berørte specification-afsnit: Resources and attributes; Raw attributes; Combat resolution; Effects and stances; Progression and rewards; Rewards and unique items; Failure, diagnostics and verification. Roadmap: ENG-ATTR-003, ENG-FAMILIARITY-001 og WOV-DIR-ATTR-001. Denne etape ændrer bevidst de godkendte formler, men bevarer server authority og den ene verdens-heartbeat.

## 11. Implementeringsforberedelse og afgrænsning

Den kanoniske motor og det composed katalog er forberedt lokalt. Forward SQL ligger uden for migrationshistorikken i `docs/operations/attribute-redesign-stage-3-cutover.sql`; den særskilte respec-kampagne ligger i `attribute-redesign-stage-3-respec.sql`. Ingen Cloud-installation eller deployment er udført.

Familys nuværende minimum på 1 basis-XP, inklusive under-level-sejre, bevares før WIS-multiplikatoren. Små WIS-investeringer får dermed ekstra værdi gennem carried fractions uden at ændre eksisterende minimumsbelønninger. Native testen dækker WIS −5/0/1/10/25, lave-level-belønninger, gear og replay. Konfigurationens denominator starter på 50; ranks, unlocks og breadth er uændrede.

`apply_crafting_xp` indeholder stadig historiske formler, men er en pensioneret writer: ingen kilde-/Edge-importer eller andre installerede SQL-funktioner kalder den i det kontrollerede scope. Aktiv crafting bruger den kanoniske progression-authority og dermed `character_sync_derived_internal`. Den pensionerede helper må ikke genaktiveres eller ændres som en konkurrerende authority i denne etape.

Respec-kampagnen fastfryser alle beholdte karakterer ved installation. Den bruger et stabilt request-ID pr. karakter og den eksisterende `admin_respec_award` med en Overlord-actor. Dead/unsafe/deleted eller udokumenterede tilfælde forbliver pending til den eksisterende authority tillader handlingen; der indføres ingen genveje, timer eller rå attribute-opdateringer. Nye karakterer efter cohort-snapshot får ikke overgangstokenet. Otte aktive karakterer havde provenance ved den læsende kontrol; det er tidsstemplet operational evidence, ikke et fast antal i kampagnens regler.

Preview/manual og lokal prediction kan ikke bruges til at godkende live balance før SQL og matchende workers er verificeret. CP-puljevalget er fortsat første balancebaseline; multiplayer, høje-level-kampe og live respec-acceptance afventer godkendt cutover.
