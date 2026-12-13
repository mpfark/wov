# Attribute Redesign — etape 3: før/efter-forslag

WOV-DIR-ATTR-001 / ENG-ATTR-003. Udarbejdet efter Miks godkendelse af **gennemgang og formeltabel** den 13. december 2026. **Forslag til gennemgang, ikke godkendte eller implementerede regler.** ENG-ATTR-002 gælder fortsat. Ingen karakterer, abilities, items, migrationer, workers eller indstillinger ændres med dette dokument.

## 1. Formål og grænser

Alle seks attributes beholdes. En class skal primært kunne udvikle sin kampstyrke med **én hovedattribute og CON**. STR er Warrior/Templar, DEX Ranger/Assassin, INT Wizard/Healer/Bard. WIS øger vidensopbygning; CHA reserveres til den senere relationsetape. Formler bruger stadig rå værdier, aldrig modifiers.

Denne etape foreslår ændringer i class-skalering, generelle spillerformler, CP, progression og WIS/Familiarity. Den indfører ikke Class/Player Bonds, Familiarity-kampbonusser, nye evner, nye timere eller en anden kampejer. Items, gems, loot og crafting-opskrifter bevares til etape 5. Eksisterende item-attributes må naturligvis få andre afledte virkninger, når formlerne ændres; det er en konsekvens, som skal måles, ikke en påstand om uændret item-balance.

## 2. Evidens og hvad “før” betyder

Gennemgangen læste canonical Combat2-regler, composer, resolver, ressource- og progression-reference samt live kataloger og udvalgte installerede SQL-definitioner den 13. december 2026, ca. 11:41–11:46 UTC. Live læsninger var read-only; ingen gameplay blev kørt.

- `src/shared/combat2/rules/{resources,combat,classes,economy}.ts`: kodeformler og fallback-registre.
- `src/shared/combat2/{mechanics,resolver}.ts`: faktisk engine-anvendelse, ikke blot hjælpefunktioner.
- `src/shared/config/{compose-ability,effective-ability,publish-abilities}.ts`: base → konkret ability → status → assignment.
- `src/shared/combat/inventory/active-abilities.json`: repository-katalog med **36 class-ability-poster og 5 statusdefinitioner**. Det er ikke uafhængigt verificeret som det aktuelle deployede worker-bundle.
- Live `classes`, `abilities`, `base_abilities`, `class_ability_assignments`, `applied_statuses` og `creature_familiarity_config`: nuværende authoring-data. Live assignments har 36 poster, inklusive `orbs_of_fire`, som bruger `ignite` med label-override. Biblioteket indeholder desuden alias/ikke-assigned poster som `frost_bolt`, `ignite`, `weapon_attack`; de er ikke automatisk ekstra spillerabilities.
- Live funktioner: `sync_character_resources`, `character_create_c2_internal`, `character_sync_derived_internal`, `settle_out_of_combat_resources_without_character_stances`, `combat2_change_stance`, `combat2_regenerate_force_shields`, `apply_crafting_xp`, `sell_item`.

Bibliotekets arkiverede `abilities.amount_calc/effect_config` er **ikke** automatisk den effektive formel. Composerens rolle-binding og baseformler har forrang. Før implementering skal det aktuelle composed katalog bruges som numerisk baseline; authoring-data og deployet worker-katalog holdes adskilt.

Gennemgangen fandt gamle modifier-formler i det ældre afsnit “Resources and attributes” i engine-specifikationen; det senere ENG-ATTR-002-afsnit og den læste kode/SQL bruger rå attributes. Ældre beskrivelser skal afstemmes ved implementering, ikke anvendes som før-balance.

## 3. Class-model og level-bonusser

`P` betyder classens hovedattribute, `C` effektiv CON, `L` level. “Effektiv” er base + godkendte progressionstal + gyldigt udstyr efter samme eksisterende ejerskabs- og durability-regler. Pre-class Wayfarer foreslås bruge STR som midlertidig P uden gratis attributeændring; class-skift ændrer formelbindingen, ikke automatisk investerede point.

| Class | Før: configured hoved/support | Før: bonus hver 3. level | Forslag: hoved/support | Forslag: bonus hver 3. level |
|---|---|---|---|---|
| Warrior | STR / DEX | +1 STR, +1 DEX | STR / CON | +1 STR, +1 CON |
| Templar | WIS / CON | +1 WIS, +1 CON | STR / CON | +1 STR, +1 CON |
| Ranger | DEX / WIS | +1 DEX, +1 WIS | DEX / CON | +1 DEX, +1 CON |
| Assassin | DEX / CHA | +1 DEX, +1 CHA | DEX / CON | +1 DEX, +1 CON |
| Wizard | INT / ingen | +1 INT, +1 WIS | INT / CON | +1 INT, +1 CON |
| Healer | WIS / CON | +1 WIS, +1 CON | INT / CON | +1 INT, +1 CON |
| Bard | CHA / INT | +1 CHA, +1 INT | INT / CON | +1 INT, +1 CON |
| Wayfarer | ingen / ingen | ingen | STR / CON som formel-reference | fortsat ingen |

To class-point pr. milestone bevares; ændringen er deres fordeling. Dette er et forslag, ikke et krav om at spillere kun må vælge to attributes. Racebonusser og alle seks valgbare attributes bevares. Runtime-key er `assassin`; ingen Rogue/Assassin-omdøbning indgår.

## 4. Generelle formler: før og foreslået efter

Positive attributeled clampes som før, endelige resource-caps bevares (HP 10.000, CP/MP 5.000). Tabellen angiver grundformler; gyldige flat gear-bonusser, class-baser, våbenterning, affinity, off-hand, hit-quality, crit-multiplikatorer og eksisterende effekter bevares, medmindre en særskilt række siger andet. Rounding er ved den relevante formels slutning; ingen ny attribute→modifier-funktion.

| Område | Før, læst kode/SQL | Forslag efter | Konsekvens |
|---|---|---|---|
| Max HP | class-base + CON + 5×(L−1) + flat gear HP | Uændret | CON er fælles robusthed |
| Max CP | 30 + 3×(L−1) + INT + WIS | 30 + 3×(L−1) + 2×P | Alle classes kan betale abilities via egen hovedattribute |
| CP-regen | 2 + floor(sqrt(max(WIS−10,0))) + level-milestone | Samme kurve med P i stedet for WIS | Bevar firesekunders muligheder, reservationer og commit-fence |
| Max MP | 100 + 5×DEX + 2×(L−1) | 100 + 5×CON + 2×(L−1) | Stamina er overlevelse, ikke obligatorisk DEX for alle |
| MP-regen, basisrate | round((5 + 0,25×DEX)×0,67) | Samme med CON | Eksisterende OOC-interval, Inn og movement-charge bevares |
| HP-regen | 2 + floor(sqrt(max(CON−10,0))) + gear/milestones/Inn | Uændret | Ingen passiv HP-regen i kamp |
| Spiller-AC | floor(class-AC + DEX/2) + gear/shield | floor(class-AC + CON/2) + gear/shield | Fjerner DEX som universelt forsvarskrav; kræver balancekontrol |
| Grundangreb, damage | floor((weapon-roll + STR/2) × affinity × øvrige riders) | Samme med P/2 | Ranger/Assassin behøver ikke STR; casters behøver ikke STR |
| Grundangreb/ability, accuracy | min(8,floor(accuracy-stat/4)) + level-proficiency; ekstra min(5,floor(INT/5)) når accuracy ikke er INT | min(8,floor(P/4)) + samme proficiency; intet separat INT-led | Fjerner skjult INT-krav. Physical træf kan falde; ikke “gratis uændret balance” |
| Crit-range-bonus | min(4,floor(DEX/7)) | min(4,floor(P/7)) | Samme cap og class-critidentitet, egen hovedattribute for alle |
| Creature skade/træf | Creature STR/2, creature-level/die og authored attacks | Uændret | Ingen omskrivning af creature-statmodellen |
| STR-bæreevne | max(10,floor(STR+2)) | Uændret i denne etape | STR har fortsat fysisk utility; ikke alle utilitykrav samles i P |
| Walking/teleport/summon-pris | Walking vægt/STR; teleport region/level | Uændret | Ikke redesign af verdensnavigation |
| CHA-priser og guldrider | Salg min(80%,40%+CHA%); køb max10% rabat; humanoid-guld max25% bonus i shared regler | Bevar eksisterende adfærd, flyt beslutningen til relations/økonomi-etapen | CHA får ikke ny relationseffekt nu; eksisterende direkte økonomi bliver ikke slettet tavst |

**Vigtigt om forsvar:** Shared hjælperne indeholder WIS anti-crit, DEX/STR shield-block og STR minimum-damage-floor. Den læste aktive resolver bruger i stedet creature-natural-20, authored mitigation og authored block-effekter; den kalder ikke automatisk alle disse helpers. Implementeringen skal derfor **ikke indføre passiv anti-crit eller gratis shield-block** ved blindt at ombinde helpers til CON. Aktive Shield Wall-formler behandles som ability nedenfor; inaktive/visningshelpers skal afstemmes eller fjernes efter caller-kontrol, ikke genoplives.

### CP-valget

Forslaget `2×P` bevarer max CP når de sammenlignede gamle INT/WIS begge er lig P. Det bevarer ikke den enkelte eksisterende karakters CP ved forskellige attributes. En ren level-only CP-pool er et muligt enklere alternativ, men er **ikke** valgt i dette forslag. CP costs, reserveprocenter og cooldowns ændres ikke samtidigt; nye caps og regen testes først mod eksisterende abilities.

## 5. Hele ability-kataloget

Nedenfor er repository-katalogets **komponerede stat-afhængigheder**, sammenholdt med de live læste bindinger. De er ikke tal fra en aktuel spillerkamp. Alle 36 assignments er dækket. Den generelle accuracy/crit-ændring gælder alle roll-baserede angreb; “P” bruges til offensiv/support-effekt og CON kun til robusthed, defensive pools og passende varighed. Ability-identitet, måltype, proc/status-tilvalg, sandsynlighed, antal targets, CP-pris og cooldown bevares.

| Class | Ability | Før: stat-led i composed reference | Foreslået binding |
|---|---|---|---|
| Warrior | Power Strike | STR; accuracy DEX | STR damage og accuracy |
| Warrior | Second Wind | STR i composed katalog (bibliotekarkiv viser CON) | CON heal; eksplicit defensiv undtagelse |
| Warrior | Battle Cry | STR | STR mitigation-magnitude |
| Warrior | Rend | STR / DEX | STR bleed, CON varighed |
| Warrior | Sunder Armor | STR / DEX | STR reduction, CON varighed |
| Ranger | Aimed Shot | DEX | DEX |
| Ranger | Eagle Eye | DEX / WIS | DEX for offensive bonusled |
| Ranger | Barrage | DEX / WIS | DEX damage og begge arrow-thresholds; tælling skal kalibreres ved sammenlægningen |
| Ranger | Nature’s Snare | WIS i composed duration | DEX root-varighed |
| Ranger | Disengage | DEX / WIS | DEX evasion, CON varighed |
| Assassin | Backstab | DEX | DEX |
| Assassin | Shadowstep | DEX / CHA | DEX ambush og offensive riders, CON varighed |
| Assassin | Envenom | DEX / CHA | DEX poison-magnitude og stack-kapacitet |
| Assassin | Eviscerate | DEX / CHA | DEX damage og per-stack bonus |
| Assassin | Cloak of Shadows | DEX / CHA | DEX evasion, CON varighed |
| Wizard | Fireball | INT | INT |
| Wizard | Frostbolt | INT | INT; chilled/status-tilvalg bevares |
| Wizard | Force Shield | INT i composed katalog; installeret OOC ward bruger WIS/INT | CON ward-pool, INT reformation; alle stier samme kontrakt |
| Wizard | Arcane Surge | INT | INT |
| Wizard | Orbs of Fire | INT i composed katalog; binding har sekundær WIS | INT for alle offensive orb/ignite-led; ingen efterladt WIS-role |
| Wizard | Conflagrate | INT | INT |
| Healer | Smite | WIS | INT |
| Healer | Heal | WIS | INT |
| Healer | Transfer Health | WIS / CON | INT healing, CON minimum-egen-HP |
| Healer | Purifying Light | WIS / CON | INT regen-magnitude, CON varighed |
| Healer | Divine Aegis | WIS / CON | CON pool og varighed; INT kun hvis allerede authored reform/support-led kræver det |
| Bard | Cutting Words | CHA | INT |
| Bard | Inspire | CHA / INT | INT for eksisterende support/CP-led |
| Bard | Dissonance | INT i composed katalog; primary binding CHA | INT magnitude/varighed; ingen skjult CHA-accuracy |
| Bard | Crescendo | CHA / INT | INT magnitude, CON varighed |
| Bard | Grand Finale | CHA / INT | INT burst og crit-edge |
| Templar | Judgment | WIS | STR damage og accuracy |
| Templar | Holy Shield | WIS / CON | STR retaliation, CON defensiv pool/varighed |
| Templar | Shield Wall | WIS / CON | STR chance-led, CON block-amount; eksisterende final chance-cap bevares |
| Templar | Consecrate | WIS / CON | STR heal/burn, CON tick-ladder |
| Templar | Divine Challenge | WIS / CON | STR mitigation, CON varighed; eksisterende taunt bevares |

**Ingen blanket “secondary = CON”-rewrite:** Nogle sekundære led er offensiv bonus, antal arrows, stack-count eller per-stack multiplier. De skal bruge P, ikke CON. Ikke-role-taggede hard-coded statfelter skal også gennemgås. Barrage, Grand Finale og Eagle Eye må ikke få dobbeltskalering, fordi to gamle stats samles på ét; coefficients/thresholds skal vises som eksplicitte før/efter-værdier i implementeringsbaseline.

### Base, status og proc

Alle baseformler (og ikke-assigned bibliotekposter) skal være gyldige efter ændringen; ingen automatisk sletning af aliases. Gennemgå `amount_calc`, `duration_calc`, `multiplierCalc`, `mechanic_calcs`, `stat_threshold`, `effect_config.stat_roles`, `accuracy_stat` og status-specifikke felter. Statusbiblioteket har Bleed, Ignite, Poison, Chilled og Scorched: genbrug samme definitioner/interval/caps, bind stat-led korrekt per konkret brug. Chilled/Scorcheds faste effekter skal ikke få ny statskalering. Optional proc og status-tilvalg forbliver authoring-valg, ikke implicit på alle angreb. Item-procs forbliver etape 5; verificér kun at generic ændringer ikke utilsigtet ombinder dem.

## 6. WIS → Familiarity, ikke kampbonus

**Foreslået startværdi til godkendelse:** learning-multiplier `1 + min(0,50; 0,02×max(WIS,0))`. Effektiv WIS læses autoritativt ved den accepterede reward-claim; aldrig fra browseren. Bonus er højst 50%, ændrer hastighed men ikke ranks, unlocks eller maksimum.

Den eksisterende rarity/under-level-basis ganges med learning-multiplier **før** den endelige heltalsafrunding og minimum 1. Family XP udledes fortsat med eksisterende `family_share` fra det beregnede victory-basisbeløb, også ved NULL Species; NULL identiteter må aldrig oprettes som kunstige progressionsrækker. Replay returnerer det accepterede award, ikke en ny beregning med senere WIS/gear. Ingen ændring af kvalifikation ved damage/heal/support, last-hit-regler, Test Arena/ZZ-exclusions eller breadth.

| WIS | Multiplier | Regular Species XP, samme level | Family XP med share 0,5 |
|---|---|---|---|
| 0 | 1,00 | 4 | 2 |
| 10 | 1,20 | 4 | 2 |
| 14 | 1,28 | 5 | 2 |
| 18 | 1,36 | 5 | 2 |
| 25 og derover | 1,50 | 6 | 3 |

Heltals-XP giver trin: ét ekstra WIS-point giver ikke nødvendigvis mere XP ved hver lille sejr. Forslaget bevarer den enkle eksisterende heltalsmodel; ingen ny fractional-XP-ledger indføres alene for dette. Family-breadth kræver stadig forskellige Species; WIS kan ikke købe sig uden om erfaring. Eksisterende XP/victories/ranks/breadth bevares uden backfill og uden WIS-bonus på gamle claims.

CHA får ingen ny bonds-formel her. WIS til Class Bond og CHA til Player/NPC Relations beskrives først i etape 4.

## 7. Regneeksempler — reference, ikke live balancebevis

Alle eksempler uden gear, effects, affinity eller hit-rolls. Reference P/CON/INT/WIS/DEX er ens, hvor førmodellen sammenlignes. `L=10`.

| Rå attributeværdi | Før max CP (INT+WIS) | Forslag max CP (2P) | Før/forslag max HP, Warrior | Før max MP (DEX) / forslag (CON) | Damage-statled før STR/2 / forslag P/2 |
|---|---|---|---|---|---|
| 10 | 77 | 77 | 79 | 168 / 168 | 5 / 5 |
| 14 | 85 | 85 | 83 | 188 / 188 | 7 / 7 |
| 18 | 93 | 93 | 87 | 208 / 208 | 9 / 9 |

Forskellige stats giver reelle ændringer: Templar L10, STR14/INT10/WIS18 har før 85 CP, forslag 85 CP; STR18/INT10/WIS10 har før 77 CP, forslag 93 CP. Ved P14 er accuracy-statled 3; gamle non-INT angreb med INT14 fik yderligere 2, som forsvinder. INT-casters fik ikke dette ekstra led i forvejen. Vi lover derfor **ikke identisk kampbalance** ved ren ombinding.

## 8. Afhængigheder og databevaring

| Sti | Nødvendig behandling ved senere implementering |
|---|---|
| Canonical engine + prediction | Samme nye regler i `src/shared/combat2`; generér kun Deno import-extensions i mirror; prediction er display-only |
| Katalog/authoring | Bind roller og hard-coded felter; regenerér reference og runtime-katalog fra canonical composer; editor-preview skal vise samme antagelser |
| Class-registre | Live classes og fallback skal blive enige; bevar labels, HP/AC-baser, proficiency og selectable-regler |
| Character creation | Nye resourceformler og versions/reference-manifest; race/base stats og startudstyr uændret |
| Allocation/respec/join/level-up | `character_sync_derived_internal` og milestones anvender samme binding; paid/invested points og receipts må ikke slettes eller automatisk omfordeles |
| Eksisterende class-growth | Afklar opaque baseline vs eksplicitte milestone-rækker; omfordel kun dokumenterbart automatisk class-growth ved særskilt godkendt cutover, ellers tilbyd kontrolleret respec. Ingen blanket SQL der trækker WIS/CHA fra alle |
| OOC/combat resources | `sync_character_resources`, settlement og resolver skal stemme; clamp current HP/CP/MP uden gratis healing, uden at genoplive døde; aktive stances/reservationer afstemmes sikkert |
| Force Shield/stance | Installerede OOC ward cap bruger WIS og regen INT; korrigér sammen med aktive engine-pools. Bevar ownership, reservationer, varighed og generation/version-fences |
| Crafting-XP/level-up | Installeret `apply_crafting_xp` bruger **2×WIS til CP**, hvor øvrige læste stier bruger INT+WIS, og har hard-coded class-growth (inkl. `rogue`). Gør resource-/growth-resultat fælles; dokumenteret afvigelse, ikke rettet nu. Opskrifter/priser/loot ændres ikke |
| UI/manual | Attributes, class creation, Spellbook, editor, CharacterPanel, resource tooltips og Game Manual skal vise de samme nye regler; ingen phone-layout eller logarkiv |
| Familiarity award | Samme reward-transaktion/ledger/rank-batch; configurable læringsværdi; owner-read og service-only skriveautoritet bevares |
| Economy/movement | Bevar eksisterende implementering og pris-/loot-data; shared CHA-prisformler er ikke bevis for alle installerede køb/guldstier. Ingen økonomiaudit eller skjult prisændring |

## 9. Verifikation og gennemførelsesrækkefølge

1. Mik gennemgår denne tabel og vælger CP-, defensiv-, class-growth-, Wayfarer- og WIS-retningen. Formelgodkendelse er ikke automatisk tilladelse til Cloud-installation eller deployment.
2. Fastfrys det relevante aktuelle composed katalog som før-reference. Sammenlign alle 36 assignments og 5 statuses, med især Barrage, Grand Finale, Eagle Eye, Force Shield og Orbs of Fire; afklar eventuelle ændringer siden denne læsning.
3. Implementér canonical engine og mindre regressionstests for hver godkendt regel. Brug L1/10/20/42 og stats 8/10/14/18/30, forskellige P/CON og INT/WIS, gear/broken gear, CON-pools og reservegrænser. Kør Combat2 golden master og edge-mirror; forventede ændringer godkendes, ikke blot nye snapshots uden review.
4. Forbered minimale forward-SQL-artefakter med backup/preservation, replay/version-guards og eksplicit ACL. Kontroller class-growth/respec, creation, crafting/level-up, resource settlement, stances og Familiarity i native fixtures. Historiske migrationer genafspilles ikke.
5. Efter særskilt SQL-autorisation: installér gennem standard Lovable Drizzle og verificér faktiske definitioner/data/ACL samt uændret historik. Regenerer officielle types gennem platformen.
6. Efter særskilt deployment-autorisation: deploy kun kompatible combat-workers og referencekatalog. Browserens prediction og serverens rules må ikke blive en blandet version i aktive kampe; cutover kræver en kort, godkendt rolig overgang.
7. Afstem UI/manual. Mik publicerer manuelt efter backend-kompatibilitet. Kør derefter afgrænsede repræsentative kampe for alle syv classes, CP exhaustion/reservation/regen, death/respawn, gear ændringer samt multiplayer og naturlig Familiarity rank-up. Sidstnævnte er stadig åbne acceptance-kontroller fra etape 2.

Acceptance kræver både korrekthed og spilfølelse; matematisk korrekthed er ikke bevis for identisk difficulty eller jævn live timing. One-authoritative-world-heartbeat, tosekunders kamp, shared-node commit og current-session-only log bevares.

## 10. Beslutninger samlet til Mik

Forslaget er: **én P + CON**, **CP = level + 2P**, **P-regen**, **CON til generelt forsvar/stamina**, **P til damage/træf/crit**, **ingen ekstra universel INT-hitbonus**, **+1 P/+1 CON class-growth**, **Wayfarer STR-reference**, **WIS +2% læring pr. rå point, max50%**, og **CHA-økonomi uændret indtil senere etape**. Defensive ability-undtagelser og alle tal her er forslag. Eksisterende investerede point og earned Familiarity bevares; behandling af tidligere automatisk class-growth kræver dokumenterbar provenance og særskilt cutover-beslutning.

Berørte specification-afsnit: Resources and attributes; Raw attributes (ENG-ATTR-002); Combat resolution; Effects and stances; Rewards and unique items; Failure, diagnostics and verification. Roadmap: ENG-ATTR-003, relateret til ENG-BALANCE-001, ENG-FAMILIARITY-001 og WOV-DIR-ATTR-001. Denne leverance **bevarer alle aktive regler** og forbereder et senere bevidst regelsætsskifte.
