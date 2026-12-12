# Creature Identity & Naming — revideret designforslag

WOV-DIR-ATTR-001, etape 1. Revision 2, 2026-12-12. **Kun dokumentation til Miks gennemgang. Ingen ændring i spillet, data, skema, combat, items, attributes eller bonds.**

Dette erstatter den første automatiske navnefilosofi og klassifikation som forslag. [Attribute Redesign-retningen](attribute-redesign-direction.md) og den nuværende engine bevares. Den fulde [navneliste](creature-species-map.md) og [CSV med aktuelle beskrivelser](creature-species-map.csv) er grundlaget for ejerens gennemgang.

## Navnefilosofi

Et almindeligt creature hedder det, det grundlæggende er, ikke stedet det bor, dets styrke eller et opfundet poetisk præfiks.

| Nuværende navn / tidligere forslag | Revideret visningsnavn | Grundart |
|---|---|---|
| Alpha Veldt-Cat / Veldt Cat | Cat | Cat |
| Amber-Tail Cougar / Amber Cat | Cat | Cat |
| Pasture Wolf | Wolf | Wolf |
| Great-Horn ram | Ram | Sheep |
| Blooted Broodmother / Bloated Spider | Spider | Spider |
| Stray Bull | Bull | Cattle |
| Animated Comic Mask | Animated Mask | Animated Mask |
| Undercrag Miner | Miner | Goblin |

Cat må hedde Cat på tværs af områder, levels og ranks. Der opfindes ingen variation alene for at gøre katalogrækker unikke. Rank og level er separate oplysninger; de eksisterende stats og spawnidentiteter ændres ikke eller slås sammen, selv om flere creatures får samme navn.

Start generisk. Snow Cat eller Frost Wolf kan senere vælges ved konkret review af områdets natur/lore, ikke alene fordi navnet allerede findes. Revisionen opretter **ingen varianter**, heller ikke for snepels eller højere level. Faktisk anderledes anatomi kan få et meningsfuldt visningsnavn, fx Feathered Snake, men stadig samme Snake-grundart.

Bosser og særlige navngivne creatures beholder **hele deres individuelle navn**, også fulde tilnavne og titler. Rank alene afgør ikke, om et navn er individuelt: The Great White Hart bevares som særlig legendarisk identitet. Mulige navne som Mazara, Vade, Larry, Rose og Vitriol bevares til afklaring frem for at blive slettet automatisk. ZZ_-testcreatures beholdes helt uændrede og er ikke en verdensfamilie.

## Identitet og fremtidig Familiarity

```text
Family      bred genkendelig grundtype, fx Beast eller Arthropod
Species     stabil grundidentitet, fx Cat, Sheep, Spider eller Goblin
Display     hvad spilleren ser, fx Cat, Ram, Spider eller Miner
Variant     valgfri faktisk natur-/loreforskel; tom som udgangspunkt
Rank/level  styrke/progression, ikke artsidentitet
```

Family og Species er det fremtidige Familiarity-grundlag. Displaynavn, variant, rank, level, køn, livsstadie og rolle må som udgangspunkt ikke fragmentere progressionen. Ram og Sheep deler Sheep; Ox og Bull deler Cattle; Midge Swarm deler Midge. Flere katalogrækker eller forskellige stats giver ikke automatisk forskellige arter.

Humanoider kræver et særskilt begreb for **rolle**: Bandit, Guard, Scholar, Miner og Performer er ikke biologiske arter. En Goblin Miner og Goblin Guard deler Goblin-art. Et ukendt humanoid må ikke automatisk blive Human blot på grund af `is_humanoid`. Mange beskrivelser indeholder kun en rolle; her står Species som Afklares. Dette er en begrebsafklaring, ikke en godkendt ny kolonne eller migrationsplan.

Hound foreslås som delt grundidentitet for levende og udøde hunde, med en forskellig Family-kontekst. **Der må ikke automatisk oprettes to Hound-artsprogressioner.** Den endelige håndtering af familie-Familiarity på tværs af oprindelser, overlap og eventuelle transformationsformer skal afklares i etape 2; ingen belønnings-/progressionsregel indføres her. Familierne er en praktisk fantasy-inddeling, ikke en fuldstændig biologisk slægtstavle.

## Gennemgang af de tidligere 54 species og 13 families

De tidligere tal var automatisk genererede og ikke et designmål. Navne alene gav fejl. Frisk kataloglæsning kl. 23:39:41 UTC den 2026-12-12 viste 459 rows, 435 forskellige navne og 437 grupper af navn/rank/humanoid-markør. Den fulde reviderede liste bevarer alle grupper og antal.

### Kategorier der var unaturlige

- **Prowler, Grazer og Swarm** beskrev adfærd/mødeform, ikke art. Pasture Prowler er ifølge beskrivelsen en cutpurse og bliver Bandit, ikke et rovdyr. Mist-Pelt Alpha er en wolf. Grey-Tuft Brawler er et sheep. De uklare grazers får ikke automatisk Goat.
- **Aquatic** var et levested, ikke en fælles natur. Crab flyttes til Arthropod; Eel og Lamprey til Fish. Turtle forbliver Reptile. The Bell-Shell Matriarch er en crustacean, ikke en turtle.
- **Vermin** var et værdiladet samleord og skjulte grundformer. Arthropod samler Spider, Scorpion, Beetle, Crab, Centipede, Bee, Moth og Midge uden at kalde dem samme art.
- **Reptile** rummede fejlagtigt padder. Toad og Salamander får Amphibian; Newt og Salamander samles her som Salamander-grundform.
- **Rodent, Fowl, Songbird, Raptor og Wader** var ulige brede opsamlingskasser. Navngivne Rat, Vole, Marmot, Squirrel, Gopher, Goose, Grouse, Jay, Finch, Crane, Heron mv. beholdes som naturlige grundarter. Raptor uden præcis artsbeskrivelse markeres til afklaring, ikke som endeligt arts-ID.
- **Construct/Golem** blev brugt for næsten alt stort eller hårdt. Animerede masker bliver Animated Mask, mekaniske væsener Automaton, byggede statuer Golem. Naturens levende sten foreslås som Earth Elemental, ikke automatisk Golem.
- **Plant/Creeper** skjulte både en deserter, et pattedyr og et blindt dyr. Forest Lurker er Deserter; Highland Moss-Creeper Larry er et pattedyr med ukendt art; Echo-Hollow Creeper er et blindt beast, ikke en plante. Mimic-Spore Miffid er et svampevæsen og foreslås som Fungus.
- **Undead/Ghoul** var for bredt. Skeletter bliver Skeleton, genopståede lig foreslås som Zombie, og beskrevet stitched ghoul beholder Ghoul. Abyssal Remnant er en øjen-/tandmasse uden bevis på udødhed og foreslås som Aberration / Eye Horror.
- **Humanoid/Scholar, Soldier, Laborer osv.** var roller forklædt som arter. De fjernes fra species-kataloget, men kan bruges som enkle visningsnavne. Maelor Ashvein er ifølge beskrivelsen en navngiven archer, ikke Beast/Prowler.

### Foreslået familieramme

**17 familier:** Beast, Bird, Reptile, Amphibian, Arthropod, Fish, Plant, Fungus, Humanoid, Fey, Spirit, Undead, Construct, Elemental, Dragon, Giantkin og Aberration.

- Beast er her pattedyrenes praktiske familie, ikke opsamling for ethvert ukendt monster.
- Spirit er primært spektrale/ikke-kropslige sjæle; Undead primært genoplivet krop. Tvivlstilfælde markeres, ikke løses gennem en ny automatisk regel.
- Elemental beskriver selve substansen (Air/Earth/Fire/Ice), Construct en bygget/fortryllet genstand, Fey en dryad/sprite-natur, Plant levende træ/vin, Fungus svampevæsen.
- Dragon og Giantkin bevares, fordi drager og trolls har en meningsfuld fantasy-identitet; få rækker er ikke en grund til at fjerne en familie.
- Aberration bruges for fremmedartet anatomi, ikke som skraldespand for ukendte arter. Unmade Singularity bevarer særnavn med uafklaret Species.

**82 artsforslag**, ikke 82 godkendte arter, mod de tidligere 54. Antallet stiger, fordi en Goose ikke længere bliver Fowl og en Centipede ikke bliver Beetle, mens falske adfærds- og rollearter fjernes. Naturlige forskelle bevares; antallet reduceres ikke for reduktionens skyld. Flere fantasy-grundformer er foreløbige designforslag og står med begrundelse i listen.

144 af de 437 kataloggrupper har uafklaret art, hovedsagelig humanoider uden beskrevet race. Afklares er en reviewstatus, aldrig et arts-ID. Navne kan gennemgås uafhængigt af denne mangel. Intet i listen må betragtes som en klar-til-kørsel masseomdøbning.

## Miks gennemgang og senere etaper

Gennemgå først generiske visningsnavne, de 17 families og de konkrete artsforslag. Afklar derefter særlig lore, manglende grundarter og mulig navneforurening. Ingen afklaringer kræver, at vi opfinder varianter nu.

Efter godkendelse kræves et separat afgrænset implementeringsforslag med stabile identiteter, eksisterende Familiarity-afhængigheder, databevarelse, adminforløb og scoped SQL-/frontend-autorisation. Gentagne displaynavne må ikke slå creature-, spawn- eller reward-rækker sammen. Ingen migrationsstruktur er valgt her. Etape 2 Familiarity kommer derefter; attributes, CP, bonds, items og balance bliver i deres senere etaper.

## Afgrænset dokumentationshandoff

- Omfang: WOV-DIR-ATTR-001 etape 1; relateret roadmap ENG-BALANCE-001. Engine-afsnit Creatures, targeting and initiation bevares; kun en forslagshenvisning tilføjes.
- Kildebasis: `a94d7dc2` (fuld SHA i projekt-state-evidens); lokale `origin/main` `f36fad98a7e37f262806421120cb24f1fa1767c8` er ancestor af HEAD. `based_on_source_sha` `e1faa06b4fbf59d723636bde74af6abd503609a2` er også ancestor. Ingen fetch udført, da platformen ejer fetch; remote freshness er derfor ukendt.
- Artefakter: denne designgennemgang, Markdown-navneliste og CSV med fulde aktuelle beskrivelser. Eksakt reviewcommit gives i leveringsbeskeden; dokumenterne autoriserer ingen rollout.
- Checks: dæknings-/antal-/boss-/test-/variant-/eksempelkontroller og `npm run project-state:check`; resultater registreres i projekt-state. Ingen runtime-test eller ny build nødvendig for dokumentations-only arbejde.
- Hosted: kun læsning af creature-katalog og kolonneoversigt. Ingen SQL-installation, typegenerering, Edge-deployment, gameplay-kald, skemaforandring eller frontend-publication.
- Næste autoriserede handling: Mik gennemgår forslaget. Ingen ændring i spillet før videre beslutning.
