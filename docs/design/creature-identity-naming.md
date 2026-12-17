# Creature Identity & Naming — godkendt design og implementering

WOV-DIR-ATTR-001, etape 1. Revision 3 godkendt af Mik 2026-12-13 og implementeret samme dag. **Combat, items, attributes, bonds og Familiarity-mekanikker er ikke ændret.**

Revision 3 indarbejder Miks målrettede kommentarer til revision 2. [Attribute Redesign-retningen](attribute-redesign-direction.md) og den nuværende engine bevares. Den fulde [navneliste](creature-species-map.md), [CSV med aktuelle beskrivelser](creature-species-map.csv) og den ID-baserede [implementeringsoversigt](../operations/creature-identity-v3-change-log.csv) dokumenterer grundlaget og det anvendte resultat.

## Navnefilosofi

Et almindeligt dyr hedder det, det grundlæggende er, ikke stedet det bor, dets styrke eller et opfundet poetisk præfiks. De almindelige dyr fra revision 2 er ikke gennemgået igen.

| Nuværende navn | Forslag | Family / Species |
|---|---|---|
| Alpha Veldt-Cat | Cat | Beast / Cat |
| Amber-Tail Cougar | Cat | Beast / Cat |
| Pasture Wolf | Wolf | Beast / Wolf |
| Great-Horn ram | Ram | Beast / Sheep |
| Blooted Broodmother | Spider | Arthropod / Spider |
| Stray Bull | Bull | Beast / Cattle |

Cat må hedde Cat på tværs af områder, levels og ranks. Der opfindes ingen variation alene for at gøre katalogrækker unikke. Rank og level er separate oplysninger; eksisterende stats og spawnidentiteter må ikke ændres eller slås sammen, selv om flere creatures får samme navn. Snow Cat eller Frost Wolf kan senere vælges ved konkret review af områdets natur/lore.

Bosser og særlige navngivne creatures beholder **hele deres individuelle navn**, også fulde tilnavne og titler. ZZ_-testcreatures beholdes helt uændrede og er ikke en verdensfamilie.

## Humanoider: tilhørsforhold, race og rolle

Humanoider følger ikke nødvendigvis samme reduktion som almindelige dyr. Et navn må bevare faction, sted, race og rolle, når det fortæller noget meningsfuldt om verdenen. Revision 3 genindfører derfor de eksisterende betydningsfulde humanoidnavne frem for at reducere dem til Guard, Scout, Bandit eller Scholar.

| Nuværende navn | Revideret forslag | Species | Begrundelse |
|---|---|---|---|
| Greywatch Scout | Greywatch Scout | — | Tilhørsforhold og rolle bevares; race er ikke beskrevet. |
| Pasture Poacher | Pasture Poacher | — | Poacher er en meningsfuld rolle og omdøbes ikke automatisk til Bandit. |
| Obsidian Hexer | Obsidian Goblin Hexer | Goblin | Tilhørsforhold, race og rolle bevares. |
| Deep-Iron Sentinel | Deep-Iron Dwarf Sentinel | Dwarf | Race og rolle præciseres uden at miste Deep-Iron. |
| Undercrag Miner | Undercrag Goblin Miner | Goblin | Race og rolle deles uden at fragmentere Goblin. |
| Thicket Kobold Scout | Thicket Kobold Scout | Kobold | Allerede et fuldstændigt, meningsfuldt navn. |

Roller som Bandit, Guard, Scholar, Miner og Performer er ikke Species. En Goblin Miner og Goblin Guard deler Goblin. En ukendt race gættes ikke ud fra `is_humanoid`.

## Fantasy-creatures og særlige visningsnavne

Et visningsnavn må beskrive en reel fysisk eller magisk forskel uden at skabe en ny Species eller Variant. Det gælder også særlige sociale eller spektrale identiteter: et sigende navn som Echoing Flutist eller Blackstone Captain skal ikke reduceres til Ghost eller Skeleton, hvis forskellen er en del af creaturets identitet.

| Nuværende navn | Revideret forslag | Family / Species | Variant |
|---|---|---|---|
| Gallows Alpha | Four-Headed Hound | Beast / Hound | — |
| Gossamer Drake | Drake | Dragon / Dragon | — |
| Minor Gale-Drake | Gale Drake | Elemental / Air Elemental | — |
| Steppe Sky-Slider | Feathered Snake | Reptile / Snake | — |
| Glass-Feather Owl | Glass-Feather Owl | Bird / Owl | — |
| Animated Comic Mask | Comic Mask | Construct / Animated Mask | — |
| Animated Tragic Mask | Tragic Mask | Construct / Animated Mask | — |
| Blighted Silk-Weaver | Silk-Weaver Dryad | Fey / Dryad | — |
| Mimic-Spore Miffid | Mimic Fungus | Plant / Fungus | — |

Minor Gale-Drake er beskrevet som vinden i drageform og forbliver derfor foreslået som Air Elemental; det er ikke bevis for en egentlig Dragon. Den endelige oprindelse kan gennemgås med områdets lore. Det ændrer ikke reglen om, at en faktisk Drake godt må hedde Drake og dele Species Dragon.

## Identitet og fremtidig Familiarity

```text
Family      gameplaymæssig grundtype, fx Beast eller Humanoid
Species     stabil grundidentitet, fx Cat, Hound, Dragon eller Goblin
Display     hvad spilleren ser, fx Cat, Four-Headed Hound eller Greywatch Scout
Variant     valgfri faktisk natur-/loreforskel; tom som udgangspunkt
Rank/level  styrke/progression, ikke artsidentitet
Role        social funktion for humanoider, ikke Species
```

Family og Species er det fremtidige Familiarity-grundlag. Displaynavn, variant, rank, level, køn, livsstadie og rolle må som udgangspunkt ikke fragmentere progressionen. Ram og Sheep deler Sheep; Ox og Bull deler Cattle; Four-Headed Hound og andre hunde deler Hound.

Hound kan optræde under både Beast og Undead og stadig dele Species-identitet. Der må ikke automatisk oprettes to Hound-progressioner. Den endelige familie-Familiarity på tværs af oprindelser, overlap og transformationsformer afklares i etape 2.

Beslægtede Species kan senere samles i fælles Familiarity-grupper uden at ændre deres navne eller identiteter. Den beslutning hører til etape 2 og er ikke truffet her.

## Gameplaymæssig familieramme

Taksonomien skal understøtte genkendelse, progression og senere gameplay, ikke være biologisk korrekt. Revision 3 foreslår **15 familier**:

| Familie | Species |
|---|---|
| Aberration | Eye Horror |
| Amphibian | Salamander, Toad |
| Arthropod | Bee, Beetle, Centipede, Crab, Midge, Moth, Scorpion, Spider |
| Beast | Badger, Bear, Boar, Camel, Cat, Cattle, Coyote, Deer, Fox, Goat, Gopher, Hare, Hound, Hyena, Jackal, Marmot, Rat, Sheep, Squirrel, Vole, Wolf |
| Bird | Crane, Crow, Eagle, Finch, Goose, Grouse, Gull, Hawk, Heron, Jay, Osprey, Ostrich, Owl, Pheasant, Thrush, Vulture, Warbler |
| Construct | Animated Mask, Automaton, Golem |
| Dragon | Dragon |
| Elemental | Air Elemental, Earth Elemental, Fire Elemental, Ice Elemental |
| Fey | Dryad, Sprite |
| Fish | Eel, Lamprey |
| Humanoid | Dwarf, Elf, Goblin, Human, Kobold, Troll |
| Plant | Blight, Fungus, Treant, Vine |
| Reptile | Lizard, Snake, Turtle |
| Spirit | Banshee, Ghost, Wisp, Wraith |
| Undead | Ghoul, Giant, Hound, Skeleton, Zombie |

### Hvorfor to familier samles

- **Giantkin → Humanoid:** Giantkin indeholder kun Troll. Troll er en selvstændig Species, men de nuværende trolls er humanoide modstandere med krop, udrustning og sociale former, som giver et naturligt fælles udgangspunkt for Familiarity med andre humanoider. En senere særlig giant/troll-mekanik kan begrunde en opsplitning; størrelse alene er ikke nok nu.
- **Fungus → Plant:** Fungus indeholder én Species og er et naturligt, spore-/rodbundet væsen. Plant samler verdens levende naturformer, mens Fungus bevares som selvstændig Species. Fælles familie betyder ikke samme Species eller automatisk samme arts-Familiarity. Særlige svampemekanikker kan senere begrunde en opsplitning.

Dette er ikke en reduktion for reduktionens skyld. Beast og Bird forbliver adskilt; Spirit og Undead forbliver adskilt, fordi ikke-kropslige sjæle og genoplivede kroppe er meningsfuldt forskellige i gameplay. Construct, Elemental, Fey, Dragon og Aberration bevares ligeledes som separate fantasy-identiteter.

## Species og uafklarede identiteter

Forslaget indeholder fortsat **82 forskellige Species** og **83 Family/Species-kombinationer**, fordi Hound optræder under både Beast og Undead. Artsantallet er ikke et reduktionsmål.

**144 af de 437 kataloggrupper har tom Species**, hovedsagelig humanoider uden beskrevet race samt uklare fantasy-væsener. De seks testgrupper er ikke medregnet. En tom Species er en ægte manglende oplysning i forslaget, ikke en kategori:

- Der oprettes **ikke** en kunstig Species kaldet Unknown eller Afklares.
- Manglende humanoidracer skal ikke alle afklares nu; de venter på senere område- og loregennemgange.
- Visningsnavne kan gennemgås uafhængigt af en manglende Species.
- Tomme værdier gemmes som NULL på `creatures.family_id` og `creatures.species_id`. Variant er ligeledes NULL, når den ikke bruges.

## Implementeringsresultat og senere etaper

Mik godkendte V3 og implementeringen 2026-12-13 uden behov for endnu en navnerunde. De 15 Families og 82 Species har separate, stabile UUID'er. Species er ikke eksklusivt underordnet én Family, så Hound deles på tværs af Beast og Undead. Owner approval 2026-12-17: authoring permits only the 83 approved Family/Species combinations listed above. The editor filters Species by Family and clears an incompatible selection when Family changes; the matching SQL constraint rejects invalid non-NULL pairs on insert/update. Either classification may remain NULL. Existing creatures and global Species/Familiarity identities are not rewritten. Visningsnavn, Family, Species og Variant kan redigeres som metadata i creature administration; øvrig konfiguration beholder sin eksisterende spærring.

Alle 459 eksisterende creature-ID'er er bevaret. 218 visningsnavne er ændret, herunder tre åbenlyse oprydninger: `Blight-Bound Reaver captive` → `Blight-Bound Reaver`, `Dust-Choked Wraith outdoor` → `Dust-Choked Wraith` og `Wastes LookoutLocal Bandits` → `Wastes Lookout`. Bosser og seks testcreatures er uændrede. Ingen rækker er slået sammen.

Migrationerne0041–0042 indeholder bevarelsestjek af alle øvrige creature-felter. Den private `creature_identity_v3_backup` og den offentligt tilgængelige [CSV-ændringsliste](../operations/creature-identity-v3-change-log.csv) gør ændringerne sporbare og navnene reversible gennem en ny, udtrykkeligt autoriseret ændring. Der fandtes ingen eksisterende Creature Familiarity-tabeller eller -funktioner at migrere; etape2 skal derfor ikke antage eksisterende spillerprogression.

## Handoff og afgrænsning

- Omfang: WOV-DIR-ATTR-001 etape1; relateret roadmap ENG-BALANCE-001. Engine-afsnittet Creatures, targeting and initiation beskriver nu de stabile metadataidentiteter; combat og heartbeat er uændret.
- Artefakter: design, navneliste, ID-baseret CSV, installations-SQL og fokuserede administrations-/manifesttests.
- Verificeret: 459 ID'er, 218 navneændringer,15 Families,82 Species, delt Hound, tomme ukendte værdier, boss/test-bevarelse, metadatafunktion og tilsigtede tabelrettigheder.46 fokuserede tests og TypeScript består.
- Browseraccept: en isoleret midlertidig testrække fik ændret navn/Family/Species/Variant og blev læst tilbage; afsluttende save viste `Creature updated`, kun admin-RPC200 og ingen browserfejl. Testrækken er slettet, og kataloget er igen459 rækker.
- Hosted: 0041–0042 installeret og Cloud-typer genereret. Ingen Edge-deployment er nødvendig. Frontend er klar til Miks manuelle publication.
- Næste etape: Creature Familiarity kræver et nyt, afgrænset design. Attributes, CP, bonds, items og balance er ikke påbegyndt her.
