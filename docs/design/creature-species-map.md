# Creature Identity & Naming — revideret navneliste

Status: **forslag til Miks gennemgang; intet anvendt i spillet.** Revision 2, 2026-12-12. Denne liste erstatter den tidligere automatiske navneliste som forslag, ikke som installeret regel.

Se [design og taksonomigennemgang](creature-identity-naming.md). Navne beholdes på engelsk som i spillet.

## Grundlag og læsevejledning

Frisk læsning af `public.creatures` den 2026-12-12 kl. 23:39:41 UTC: **459 creature-rækker, 435 forskellige navne og 437 kombinationer af navn/rank/humanoid-markør**. De tidligere “437 navne” var altså 437 kataloggrupper, ikke 437 forskellige navne. Samme navn kan forekomme med flere ranks eller markører; disse grupper beholdes separat i listen. Kolonnen Antal summerer til 459 og medtager spawnkopier.

Familie/art er **forslag**, ikke eksisterende katalogfelter. De er gennemgået ud fra både navnet og de aktuelle beskrivelser. Den gamle automatiske klassifikation er ikke brugt som bevis. `is_humanoid` er heller ikke et artsbevis. Ingen af de foreslåede identiteter er anvendt på live-rækker.

- Almindelige navne tager udgangspunkt i grundformen: Cat, Wolf, Ram, Spider.
- **Variant er tom i hele denne revision.** Pelsfarve, område, level og rank opretter ikke variationer.
- En konkret anderledes anatomi kan beskrives uden en variant: Feathered Snake er stadig Snake. Midge Swarm er stadig Midge. Undead Hound har Hound som grundidentitet.
- **Ram → Sheep** og **Ox/Bull → Cattle** skelner mellem visningsnavn og grundart. Køn/livsstadie/arbejdsrolle opretter ikke egen artsprogression.
- Humanoiders navne som Guard, Bandit og Scholar er **roller, ikke arter**. Race/art sættes kun, hvor beskrivelsen giver belæg; ellers står der Afklares.
- Hele bossnavnet og særlige individuelle navne beholdes, inklusive tilnavne. En usikker navneendelse som Larry, Rose eller Vitriol beholdes, indtil vi ved, om den er et personnavn eller en fejl.
- Testcreatures beholdes præcis og indgår ikke som familien Test i verdens taksonomi.
- Når grundformen er ukendt, beholdes det nuværende navn, eller der gives et tydeligt midlertidigt navn. **Afklares er ikke en art, som må oprettes.**

## Resultat af gennemgangen

**17 foreslåede familier og 82 forskellige artsforslag** (83 familie/art-kombinationer, fordi Hound optræder under både Beast og Undead). Tallet er ikke et reduktionsmål. Flere naturlige grundformer er nu adskilt, mens kunstige kategorier er fjernet. Artsforslagene inkluderer foreløbige fantasy-fortolkninger; tællingen er ikke en påstand om 82 godkendte arter.

**144 kataloggrupper har endnu ingen sikker art**, hovedsagelig humanoider med kendt rolle, men uden beskrevet race, samt uklare fantasy-væsener. Det blokerer ikke gennemgang af deres navne, men de må ikke få et opdigtet arts-ID. De seks testgrupper er udeladt fra taksonomitællingerne.

| Familie | Foreslåede grundarter |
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
| Fungus | Fungus |
| Giantkin | Troll |
| Humanoid | Dwarf, Elf, Goblin, Human, Kobold |
| Plant | Blight, Treant, Vine |
| Reptile | Lizard, Snake, Turtle |
| Spirit | Banshee, Ghost, Wisp, Wraith |
| Undead | Ghoul, Giant, Hound, Skeleton, Zombie |

## Fuld navneliste

“Forslag” betyder ikke godkendt eller implementeret. “Art afklares” betyder typisk, at visningsrollen er kendt, men racen ikke er. Bevarede særnavne er undtagelser fra generisk navngivning, ikke nye artsnavne. CSV-versionen indeholder også de fulde aktuelle beskrivelser og levelintervaller til din gennemgang.

| Nuværende navn | Antal | Rank | Familie | Species | Variant | Foreslået navn | Vurdering / begrundelse |
|---|---:|---|---|---|---|---|---|
| Abyssal Arcanist | 1 | rare | Humanoid | Afklares | — | Mage | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Abyssal Remnant | 1 | regular | Aberration | Eye Horror | — | Eye Horror | Forslag. Svævende masse af øjne og tænder: forslag Eye Horror, ikke Ghoul uden tegn på udødhed. |
| Aelthir the Rootbound Seer | 1 | boss | Fey | Dryad | — | Aelthir the Rootbound Seer | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Træbundet tidligere stifinder; Dryad er foreløbig fortolkning, ikke bekræftet race. |
| Alpha Veldt-Cat | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Amber Wind-Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Amber-Coil Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Amber-Pelt Ravager | 1 | regular | Beast | Afklares | — | Amber-Pelt Ravager | Afklares. Pattedyr med pels, men grundart ikke beskrevet. |
| Amber-Tail Cougar | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Ancient Peak-Wisp | 1 | rare | Spirit | Wisp | — | Wisp | Forslag.  |
| Ancient Plains-Crag | 1 | rare | Elemental | Earth Elemental | — | Earth Elemental | Afklares. Levende sten/krystal eller naturånd, ikke automatisk konstrueret Golem. Foreløbig naturfortolkning for Plains-Crag. |
| Ancient Tusker-Gorgit | 1 | rare | Beast | Afklares | — | Ancient Tusker-Gorgit | Afklares. Forhistorisk dyr med stødtænder; Boar kan ikke bekræftes. |
| Ancient Vault Sentry | 1 | regular | Construct | Automaton | — | Automaton | Forslag.  |
| Ancient Verge Buck | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Animated Comic Mask | 1 | regular | Construct | Animated Mask | — | Animated Mask | Forslag. Masken er grundformen; Comic/Tragic skaber ikke artsopdeling. |
| Animated Tragic Mask | 1 | regular | Construct | Animated Mask | — | Animated Mask | Forslag. Masken er grundformen; Comic/Tragic skaber ikke artsopdeling. |
| Apex Shard-Cat | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Ash-Feather Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag.  |
| Ash-Walker Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ashbound Gaoler | 2 | regular | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ashen-Mist Stag | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Ashen-Rise Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Aureth, the Returning Flame | 1 | boss | Elemental | Fire Elemental | — | Aureth, the Returning Flame | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Levende ild med genfødsel; Phoenix er muligt, men ikke sikkert nok til separat art. |
| Azure-Tipped Hare | 1 | regular | Beast | Hare | — | Hare | Forslag.  |
| Basalt-Scale Crawler | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Blackstone Captain | 1 | rare | Undead | Skeleton | — | Skeleton | Forslag.  |
| Blade-Carrying Usher | 1 | regular | Humanoid | Afklares | — | Usher | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Blazing Hermit | 1 | regular | Humanoid | Afklares | — | Mage | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Blight-Bound Reaver captive | 1 | regular | Plant | Blight | — | Blight | Forslag. Planteomdannet humanoid; Blight er forslag til genkendelig fantasy-grundform, ikke en påstand om eksisterende art. |
| Blighted Bark-Shell | 1 | regular | Spirit | Afklares | — | Spirit | Afklares. Skov-/jordbundet ånd; præcis grundform afklares, ikke automatisk Turtle eller særskilt områdeart. |
| Blighted Silk-Weaver | 1 | rare | Fey | Dryad | — | Dryad | Forslag. Beskrivelsen siger dryad; ikke Spider trods Silk-Weaver i navnet. |
| Blighting Hermit | 1 | rare | Humanoid | Afklares | — | Druid | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Bloated Castle Rat | 3 | regular | Beast | Rat | — | Rat | Forslag.  |
| Blooted Broodmother | 1 | rare | Arthropod | Spider | — | Spider | Forslag.  |
| Blue-Winged Jay | 1 | regular | Bird | Jay | — | Jay | Forslag.  |
| Bog-Trotter Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Bramble-Back Weaver | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Briar-Heart Behemoth | 1 | rare | Plant | Treant | — | Treant | Forslag. Animeret træ/rodfysik; foreslået fælles Treant-art, ikke Golem alene på grund af størrelse. |
| Brier-Sprite Skirmisher | 1 | regular | Fey | Sprite | — | Sprite | Forslag.  |
| Brine-Scarred Marauder | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Brine-Shell Pincher | 1 | regular | Arthropod | Crab | — | Crab | Forslag.  |
| Bristle-Back Grouse | 1 | regular | Bird | Grouse | — | Grouse | Forslag.  |
| Bristleback Shoat | 2 | regular | Beast | Boar | — | Boar | Forslag.  |
| Camp Mastiff | 1 | regular | Beast | Hound | — | Hound | Forslag.  |
| Canopy Striker | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Canyon Marauder | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Canyon Prowler | 1 | regular | Beast | Afklares | — | Canyon Prowler | Afklares. Rovdyr, men ingen faktisk art. |
| Canyon Ravager Scout | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Carrion Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag.  |
| Catchpit Tormentor | 1 | regular | Humanoid | Goblin | — | Goblin | Forslag. Goblins udtrykkeligt beskrevet; Tormentor er rolle, ikke art. |
| Cavern Scavenger | 1 | regular | Humanoid | Goblin | — | Scavenger | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Cedar-Singe Fox | 1 | regular | Beast | Fox | — | Fox | Forslag.  |
| Chained Prisoner | 2 | regular | Humanoid | Afklares | — | Prisoner | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Cinder-Crest Python | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Cinder-Scale Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Cinder-Shell Beetle | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag.  |
| Cinder-Shell Scorpid | 1 | regular | Arthropod | Scorpion | — | Scorpion | Forslag.  |
| Cinder-Swift Bird | 1 | regular | Bird | Afklares | — | Bird | Afklares. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Cloud-Leopard of the Rise | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Coast Guard Renegade | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Coast Gull | 1 | regular | Bird | Gull | — | Gull | Forslag.  |
| Coastline Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Copper-Feather Hawk | 1 | regular | Bird | Hawk | — | Hawk | Forslag.  |
| Copper-Fur Vole | 1 | regular | Beast | Vole | — | Vole | Forslag.  |
| Corrupted Royal Guard | 2 | rare | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Corvane, the Silenced Maestro | 1 | boss | Humanoid | Afklares | — | Corvane, the Silenced Maestro | Bevar navn; identitet afklares. Hele individuelle navn bevares. Dirigentens race og levende/udød-status er uklare. |
| Crag-Hoof Grazer | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Crag-Hopper Goat | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Crag-Shadow Wolf | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Crag-Stalker Bear | 1 | regular | Beast | Bear | — | Bear | Forslag.  |
| Crag-Troll Wanderer | 1 | rare | Giantkin | Troll | — | Troll | Forslag.  |
| Crazed Castaway | 1 | regular | Humanoid | Afklares | — | Castaway | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Crazed Relic-Hunter | 1 | regular | Humanoid | Afklares | — | Mage | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Crimson-Feathered Strigid | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Crystal-Back Weaver | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Curious Acolyte | 1 | regular | Humanoid | Afklares | — | Scholar | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Dead Sentry | 3 | regular | Undead | Skeleton | — | Skeleton | Forslag.  |
| Deep-Chitin Stalker | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Deep-Iron Sentinel | 1 | regular | Humanoid | Dwarf | — | Guard | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Delirious Hermit | 1 | regular | Humanoid | Afklares | — | Hermit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Desperate Peasant | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Disgraced Standard-Bearer | 2 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Distant Memory Flicker | 1 | regular | Spirit | Wisp | — | Wisp | Forslag.  |
| Drowned Shambler | 1 | regular | Undead | Zombie | — | Zombie | Forslag. Gående genoplivet lig; Ghoul/Zombie bør afklares ved senere lore-review, her foreslås Zombie efter beskrivelsen. |
| Dry-Hoof Goat | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Dune-Stalker Scorpion | 1 | regular | Arthropod | Scorpion | — | Scorpion | Forslag.  |
| Dusk-Fur Hyena | 1 | regular | Beast | Hyena | — | Hyena | Forslag.  |
| Dust Elemental | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Dust-Adder | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Dust-Choked Wraith outdoor | 1 | regular | Spirit | Wraith | — | Wraith | Forslag. Malevolent spirit er beskrevet; outdoor og Dust er ikke art eller variant. |
| Dust-Coated Automaton | 1 | regular | Construct | Automaton | — | Automaton | Forslag.  |
| Dust-Devil Elemental Rose | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Dust-Eater Beetle | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag.  |
| Dust-Hopper | 1 | regular | Beast | Afklares | — | Dust-Hopper | Afklares. Gnaver, men præcis art mangler. |
| Dust-Walker Scout | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Dust-Wing Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag.  |
| Ebon-Thorn Acolyte | 1 | regular | Humanoid | Afklares | — | Cultist | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Echo-Bound Crusader | 1 | regular | Afklares | Afklares | — | Echo-Bound Crusader | Afklares. Knight med stenfuseret rustning; levende, undead eller construct er uklart. |
| Echo-Hollow Creeper | 1 | regular | Afklares | Afklares | — | Echo-Hollow Creeper | Afklares. Blind beast; navnet Creeper er ikke evidens for en plante. |
| Echo-Pulse Warden | 1 | rare | Construct | Automaton | — | Automaton | Forslag.  |
| Echo-Wraith | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Echoing Flutist | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Echoing Lutenist | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Edge-Wood Fox | 1 | regular | Beast | Fox | — | Fox | Forslag.  |
| Elder Flame-Guard | 1 | rare | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Elderwood Stag | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Ember-Feather Owl | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Ember-Maned Stalker | 1 | regular | Beast | Afklares | — | Ember-Maned Stalker | Afklares. Pelsklædt rovdyr er beskrevet, men ingen sikker grundart; nuværende navn beholdes. |
| Emberspark Wisp | 1 | regular | Elemental | Fire Elemental | — | Fire Elemental | Forslag.  |
| Enraged Sun-Gazer | 1 | rare | Afklares | Afklares | — | Enraged Sun-Gazer | Afklares. Sun-Gazer uden grundart i beskrivelsen. |
| Enthralled Dervish | 1 | regular | Humanoid | Afklares | — | Dancer | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Enthralled Soprano | 1 | regular | Humanoid | Afklares | — | Singer | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Extinguished Soul | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Faceless Woodsman | 1 | regular | Plant | Blight | — | Blight | Forslag. Planteomdannet humanoid; Blight er forslag til genkendelig fantasy-grundform, ikke en påstand om eksisterende art. |
| Fallen Blackstone Knight | 6 | regular | Undead | Skeleton | — | Skeleton | Forslag.  |
| Fen-Cutter Mudcrab | 1 | regular | Arthropod | Crab | — | Crab | Forslag.  |
| Fen-Dweller Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Feral Brass Scuttler | 1 | regular | Construct | Automaton | — | Automaton | Forslag.  |
| Feral Mourn-Boar | 1 | regular | Beast | Boar | — | Boar | Forslag.  |
| Feral Sheep-Dog | 1 | regular | Beast | Hound | — | Hound | Forslag.  |
| Fern-Crested Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Field Rat | 1 | regular | Beast | Rat | — | Rat | Forslag.  |
| Flicker-Wing Midge Swarm | 1 | regular | Arthropod | Midge | — | Midge Swarm | Forslag. En sværm er en visnings-/mødeform; grundarten er Midge, ikke Swarm. |
| Flurry-Pounce Lynx | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Forest Lurker | 1 | regular | Humanoid | Afklares | — | Deserter | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Forsworn Guard | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Frost-Bound Eyrie-Guard | 1 | regular | Bird | Eagle | — | Eagle | Forslag.  |
| Frost-Peak Howler | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Frost-Peak Owl | 2 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Frost-Stair Sentry | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Frost-Wool Ram | 1 | regular | Beast | Sheep | — | Ram | Forslag. Ram er visningsnavn; grundarten Sheep samler væddere og øvrige får i samme fremtidige Familiarity. |
| Fungal Gatherer | 1 | regular | Humanoid | Afklares | — | Gatherer | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Gale-Crested Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Gallows Alpha | 1 | rare | Beast | Hound | — | Hound | Forslag. Fire hoveder er beskrevet; Hound som fælles grundart, ikke en rank-bestemt ny art. |
| Gallows Hound | 2 | regular | Undead | Hound | — | Undead Hound | Forslag. Mindst én beskrivelse siger skelet-hund. Samme Hound-grundidentitet som levende hunde; oprindelse må ikke alene kræve ny arts-Familiarity. Beskrivelserne varierer; afklar ved område-review. |
| Gargantuan Keystone Mask | 1 | regular | Construct | Animated Mask | — | Animated Mask | Forslag. Masken er grundformen; Comic/Tragic skaber ikke artsopdeling. |
| Ghost-Tail Eel | 1 | regular | Fish | Eel | — | Eel | Forslag.  |
| Ghost-Tail Fox | 1 | regular | Beast | Fox | — | Fox | Forslag.  |
| Giant Moss-Back Toad | 1 | rare | Amphibian | Toad | — | Toad | Forslag.  |
| Gilded Hart | 1 | rare | Beast | Deer | — | Deer | Forslag.  |
| Gilded Meadow Stag | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Gilded Pheasant | 1 | regular | Bird | Pheasant | — | Pheasant | Forslag.  |
| Gilded Sky-Sovereign | 1 | rare | Bird | Afklares | — | Bird | Afklares. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Girdle-Stone Behemoth | 1 | rare | Construct | Golem | — | Golem | Forslag.  |
| Glacial Monolith | 1 | rare | Elemental | Ice Elemental | — | Ice Elemental | Forslag. Is/rim er beskrevet som selve substansen; Ice Elemental er tematisk grundform, ikke level-variant. |
| Glass-Eater Skitterer | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Glass-Feather Owl | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Glass-Shard Weaver | 1 | regular | Elemental | Earth Elemental | — | Earth Elemental | Forslag. Levende sten/krystal eller naturånd, ikke automatisk konstrueret Golem. Foreløbig naturfortolkning for Plains-Crag. |
| Glass-Step Marauder | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Glass-Step Nanny | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Glass-Wing Diver | 1 | regular | Bird | Eagle | — | Eagle | Forslag.  |
| Glimmer-Seed Squirrel | 1 | regular | Beast | Squirrel | — | Squirrel | Forslag.  |
| Glinting Jackal | 1 | regular | Beast | Jackal | — | Jackal | Forslag.  |
| Gloom-Stalk Panther Bird | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Gloom-Stalker Scout | 1 | regular | Humanoid | Elf | — | Scout | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Gloom-Stalker Widow | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Gnarl-Root Horror | 1 | rare | Plant | Treant | — | Treant | Forslag. Animeret træ/rodfysik; foreslået fælles Treant-art, ikke Golem alene på grund af størrelse. |
| Golden Mirage Spirit | 1 | rare | Spirit | Ghost | — | Ghost | Forslag.  |
| Gossamer Drake | 1 | regular | Dragon | Dragon | — | Dragon | Forslag. Dragonet/Drake er her samme dragegrundart; størrelse alene skaber ikke arts-Familiarity. |
| Gossamer Hare | 1 | rare | Beast | Hare | — | Hare | Forslag.  |
| Grain-Thief Rodent | 1 | regular | Beast | Rat | — | Rat | Forslag.  |
| Grand Stage-Warden | 1 | regular | Humanoid | Afklares | — | Usher | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Granite Crag-Leaper | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Granite Marmot | 1 | regular | Beast | Marmot | — | Marmot | Forslag.  |
| Granite Outlaw | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Granite Scalers | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Grass Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Grass-Weaver Spider | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Grass-Whistle Raptor | 1 | regular | Bird | Afklares | — | Raptor | Afklares. Rovfugl er bekræftet, men ingen mere præcis art; Raptor er et midlertidigt samlenavn, ikke en endelig Familiarity-art. |
| Grassland Barker Mammal | 1 | regular | Beast | Coyote | — | Coyote | Forslag.  |
| Gravel-Skin Toad | 1 | rare | Amphibian | Toad | — | Toad | Forslag.  |
| Great Mottled Strigid | 1 | rare | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Great Skerry Turtle | 1 | regular | Reptile | Turtle | — | Turtle | Forslag.  |
| Great Sun-Basker | 1 | rare | Reptile | Lizard | — | Lizard | Forslag.  |
| Great-Horn Oxen | 1 | regular | Beast | Cattle | — | Ox | Forslag. Ox er visningsnavn; fælles Cattle-art, ikke opdelt efter køn eller arbejdsrolle. |
| Great-Horn ram | 1 | regular | Beast | Sheep | — | Ram | Forslag. Ram er visningsnavn; grundarten Sheep samler væddere og øvrige får i samme fremtidige Familiarity. |
| Great-Horned Grazer | 1 | regular | Beast | Afklares | — | Great-Horned Grazer | Afklares. Hornet planteæder; Cattle/Sheep/Goat kan ikke skelnes. |
| Greater Soot-Ostrich | 1 | rare | Bird | Ostrich | — | Ostrich | Forslag.  |
| Grey-Tuft Brawler | 1 | regular | Beast | Sheep | — | Sheep | Forslag.  |
| Greywatch Huntmaster | 1 | rare | Humanoid | Afklares | — | Officer | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Greywatch Scout | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Greywatch Tracker | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Grothrik, King Beneath the Crags | 1 | boss | Humanoid | Goblin | — | Grothrik, King Beneath the Crags | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Goblin udtrykkeligt beskrevet. |
| Haze-Scale Basilisk Vitriol | 1 | regular | Reptile | Afklares | — | Haze-Scale Basilisk Vitriol | Bevar særnavn; forslag. Vitriol kan være særnavn og bevares. Basilisk i navnet, men beskrivelsen siger kun øgle; afklar grundarten. |
| Hearthvale Ox | 1 | regular | Beast | Cattle | — | Ox | Forslag. Ox er visningsnavn; fælles Cattle-art, ikke opdelt efter køn eller arbejdsrolle. |
| Heath-Hound Pup | 1 | regular | Beast | Hound | — | Hound | Forslag.  |
| High Warden of the Bastion | 1 | rare | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| High-Ledge Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Highland Caprine | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Highland Marauder | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Highland Moss-Creeper Larry | 1 | regular | Beast | Afklares | — | Highland Moss-Creeper Larry | Bevar særnavn; afklares. Hele individuelle navn bevares. Mospåklædt pattedyr, ikke en plante; Larry kan være individuelt navn. |
| Highland Ram | 1 | regular | Beast | Sheep | — | Ram | Forslag. Ram er visningsnavn; grundarten Sheep samler væddere og øvrige får i samme fremtidige Familiarity. |
| Highway Reaver | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Hollow-Guard Veteran | 1 | rare | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Hospice Acolyte | 1 | regular | Humanoid | Afklares | — | Monk | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Hospice Elder | 1 | regular | Humanoid | Afklares | — | Priest | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ignis Colossus | 1 | boss | Construct | Golem | — | Ignis Colossus | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Bundet panserskal og smeltet kerne; Golem er foreløbig, elemental er mulig. |
| Iron-Cursed Banshee | 1 | regular | Spirit | Banshee | — | Banshee | Forslag.  |
| Iron-Shell Monarch | 1 | rare | Arthropod | Crab | — | Crab | Forslag.  |
| Ithrak Vaal, the Ashen Arcanist | 1 | boss | Humanoid | Afklares | — | Ithrak Vaal, the Ashen Arcanist | Bevar navn; identitet afklares. Hele individuelle navn bevares. Troldmand, ingen sikker race. |
| Ithram, the Unbound Scholar | 1 | boss | Spirit | Ghost | — | Ithram, the Unbound Scholar | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Spektral scholar er foreslået; afklar om han faktisk er død. |
| Keep Deserter | 1 | regular | Humanoid | Afklares | — | Deserter | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Kelp-Strangle Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Khar-Zul the Unmoving | 1 | boss | Beast | Afklares | — | Khar-Zul the Unmoving | Bevar navn; identitet afklares. Hele individuelle navn bevares. Pansret titandyr; skallen beviser ikke Turtle. |
| King Aldric Vael, the Unbroken | 1 | boss | Humanoid | Human | — | King Aldric Vael, the Unbroken | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Mand/konge beskrevet; Human er foreslået grundart. |
| King Pasture Goose | 1 | regular | Bird | Goose | — | Goose | Forslag.  |
| Leaf-Lurker Stalker | 1 | regular | Beast | Afklares | — | Leaf-Lurker Stalker | Afklares. Camoufleret rovdyr; ikke nok til Cat. |
| Ledge Ghoul | 1 | regular | Undead | Ghoul | — | Ghoul | Forslag.  |
| Ledge Grazer | 1 | regular | Afklares | Afklares | — | Ledge Grazer | Afklares. Stenskal, men biologisk art versus elemental er uklart. |
| Lesser Field Sprite | 1 | regular | Fey | Sprite | — | Sprite | Forslag.  |
| Lingering Ash-Smith | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Lorebound Pilgrim | 1 | regular | Humanoid | Afklares | — | Pilgrim | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Lost Amber Camel | 1 | regular | Beast | Camel | — | Camel | Forslag.  |
| Lost Herder | 1 | regular | Humanoid | Afklares | — | Herder | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Lost Mariner Ghoul | 1 | rare | Undead | Skeleton | — | Skeleton | Forslag.  |
| Lost Sentinel of the Thorn-Wall | 1 | rare | Spirit | Ghost | — | Ghost | Forslag.  |
| Lost Sentry of the Wall | 1 | regular | Undead | Skeleton | — | Skeleton | Forslag.  |
| Lost Steppe-Shadow | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Maelor Ashvein, the Far-Stalker | 1 | boss | Humanoid | Afklares | — | Maelor Ashvein, the Far-Stalker | Bevar navn; identitet afklares. Hele individuelle navn bevares. Huntmaster/archer, ikke et dyr; race ukendt. |
| Marsh Skitterer | 1 | regular | Arthropod | Afklares | — | Insect | Afklares. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Marsh-Stalker Outlaw | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Master of Chronologies | 1 | regular | Humanoid | Afklares | — | Scholar | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Master of the Silent Forge | 1 | rare | Construct | Automaton | — | Automaton | Forslag.  |
| Meadow Finch | 1 | regular | Bird | Finch | — | Finch | Forslag.  |
| Meadow Grazer | 1 | regular | Beast | Afklares | — | Meadow Grazer | Afklares. Lille planteæder uden præcis art. |
| Meadow Hummer | 1 | regular | Arthropod | Afklares | — | Insect | Afklares. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Meadow Marauder | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Mimic-Spore Miffid | 1 | regular | Fungus | Fungus | — | Fungus | Forslag. Svampevæsen er ikke en plante. Fælles grundform; ingen art oprettet alene fra det opfundne ord Miffid. |
| Minor Gale-Drake | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Mirage Fox | 1 | rare | Beast | Fox | — | Fox | Forslag.  |
| Mire-Adder | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Mire-Shell Crab | 1 | regular | Arthropod | Crab | — | Crab | Forslag.  |
| Mist-Pelt Alpha | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Mist-Stalker Prowler | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Mocking-Thrush | 1 | regular | Bird | Thrush | — | Thrush | Forslag.  |
| Moon-Stalking Prowler | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Moss-Back Panther | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Moss-Back Strider | 1 | regular | Bird | Afklares | — | Bird | Afklares. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Mourn-Wood Apparition | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Mourn-Wood Carrion Crow | 1 | regular | Bird | Crow | — | Crow | Forslag.  |
| Mourn-Wood Deserter | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Mourn-Wood Hermit | 1 | regular | Humanoid | Afklares | — | Druid | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Mourn-Wood Sentinel | 1 | regular | Humanoid | Elf | — | Guard | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Mourning Healer | 1 | regular | Humanoid | Afklares | — | Healer | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Needle-Hair Spider | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Nomad Feather-Stalker | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Oak-Spinner Spider | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Oathbound Knight | 3 | regular | Undead | Afklares | — | Undead Knight | Afklares. Beskrivelser spænder fra hul rustning til undead knight. Knight er rolle, ikke biologisk art: afklares inden arts-ID tildeles. |
| Oathbound Knight-Captain | 1 | regular | Afklares | Afklares | — | Oathbound Knight-Captain | Afklares. Knight med stenfuseret rustning; oprindelse uklar. |
| Obsidian Forge Guardian | 1 | regular | Construct | Golem | — | Golem | Forslag.  |
| Obsidian Golem Mote | 1 | regular | Construct | Golem | — | Golem | Forslag.  |
| Obsidian Hexer | 1 | rare | Humanoid | Goblin | — | Shaman | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Obsidian Initiate | 1 | regular | Humanoid | Elf | — | Initiate | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Obsidian Stalker | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Obsidian-Horn Rammax | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Old Scar-Hide | 1 | rare | Beast | Bear | — | Bear | Forslag.  |
| Onyx-Stinger Alpha | 1 | rare | Arthropod | Scorpion | — | Scorpion | Forslag.  |
| Ooze-Tongue Newt | 1 | regular | Amphibian | Salamander | — | Salamander | Forslag.  |
| Orath Veyl, Keeper of the Turning Mind | 1 | boss | Humanoid | Afklares | — | Orath Veyl, Keeper of the Turning Mind | Bevar navn; identitet afklares. Hele individuelle navn bevares. Menneskelignende skikkelse, race ukendt. |
| Pack Alpha Shadow-Fur | 1 | rare | Beast | Wolf | — | Wolf | Forslag.  |
| Pale Deep-Wraith | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Pale Dusk-Wing | 1 | regular | Arthropod | Moth | — | Moth | Forslag.  |
| Pale Will-O-Wisp Flare | 1 | rare | Spirit | Wisp | — | Wisp | Forslag.  |
| Pasture Crane | 1 | regular | Bird | Crane | — | Crane | Forslag.  |
| Pasture Hare | 2 | regular | Beast | Hare | — | Hare | Forslag.  |
| Pasture Poacher | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Pasture Prowler | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Pasture Skulker | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Pasture Vole | 1 | regular | Beast | Vole | — | Vole | Forslag.  |
| Pasture Wolf | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Pasture Wolfbolt | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Peak-Crush Ancient | 1 | rare | Elemental | Earth Elemental | — | Earth Elemental | Forslag. Levende sten/krystal eller naturånd, ikke automatisk konstrueret Golem. Foreløbig naturfortolkning for Plains-Crag. |
| Pensive Wanderer Mazara | 1 | regular | Humanoid | Afklares | — | Pensive Wanderer Mazara | Bevar særnavn; art afklares. Individuelt navn bevares; Pilgrim er rolle, ikke art. Race mangler. |
| Plains Doe | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Plains Gopher | 1 | regular | Beast | Gopher | — | Gopher | Forslag.  |
| Plains Hummer | 1 | regular | Arthropod | Bee | — | Bee | Forslag.  |
| Prism-Back Skink | 1 | rare | Reptile | Lizard | — | Lizard | Forslag.  |
| Puff-Ball Beetle | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag.  |
| Rare Magma Apparition | 1 | rare | Elemental | Fire Elemental | — | Fire Elemental | Forslag.  |
| Red-Crag Centipede | 1 | regular | Arthropod | Centipede | — | Centipede | Forslag.  |
| Red-Crested Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag.  |
| Red-Rock Stalker | 1 | regular | Beast | Afklares | — | Red-Rock Stalker | Afklares. Flokjæger uden artsbeskrivelse. |
| Rell Vane, the Third Cut | 1 | boss | Humanoid | Afklares | — | Rell Vane, the Third Cut | Bevar navn; identitet afklares. Hele individuelle navn bevares. Navngiven snigmorder, race ukendt. |
| Resonant Pebble-Sprite | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Restless Condemned Spirit | 3 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Rift-Scale Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Rock-Back Tortoise | 1 | regular | Reptile | Turtle | — | Turtle | Forslag.  |
| Rock-Hopper Goat | 1 | regular | Beast | Goat | — | Goat | Forslag.  |
| Root-Bound Bandit | 1 | regular | Plant | Blight | — | Blight | Forslag. Planteomdannet humanoid; Blight er forslag til genkendelig fantasy-grundform, ikke en påstand om eksisterende art. |
| Root-Gatherer Elf | 1 | regular | Humanoid | Elf | — | Gatherer | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Root-Wight Shade | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Royal Crypt Warden | 1 | rare | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Royal Crypt Warden | 1 | regular | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ruin Scribe | 1 | regular | Humanoid | Afklares | — | Scholar | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Rusted Sentry-Golem | 1 | rare | Construct | Golem | — | Golem | Forslag.  |
| Salt-Wing Osprey | 1 | regular | Bird | Osprey | — | Osprey | Forslag.  |
| Saltwake Assassin | 1 | regular | Humanoid | Afklares | — | Assassin | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Saltwake Gate-Warden | 1 | regular | Undead | Skeleton | — | Skeleton | Forslag.  |
| Saltwake Lieutenant | 1 | rare | Humanoid | Afklares | — | Officer | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Sand-Gale Wisp | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Sand-Skin Python | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Sand-Spitter Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Scarland Marksman | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scarland Ravager | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scarland Sharpshooter | 1 | regular | Humanoid | Goblin | — | Scout | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Scarred Brush-Mauler Savage | 1 | regular | Beast | Bear | — | Bear | Forslag.  |
| Scarred Steppe Sentinel Rose | 1 | rare | Humanoid | Afklares | — | Scarred Steppe Sentinel Rose | Bevar særnavn; afklares. Hele individuelle navn bevares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scarred Tribesman | 1 | regular | Humanoid | Afklares | — | Warrior | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scorch-Runner Packling | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Scrap-Chitin Hunter | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Scroll-Seeker Vade | 1 | rare | Humanoid | Afklares | — | Scroll-Seeker Vade | Bevar særnavn; art afklares. Individuelt navn bevares; Scholar er rolle, ikke art. Race mangler. |
| Sentinel Mirage | 1 | rare | Afklares | Afklares | — | Sentinel Mirage | Afklares. Fysisk rovdyrs-mirage; ophav og grundart uklare. |
| Ser Caldris, the Drowned Blade | 1 | boss | Undead | Afklares | — | Ser Caldris, the Drowned Blade | Bevar navn; identitet afklares. Hele individuelle navn bevares. Død druknet ridder; præcis undead-grundform afklares. |
| Shadow of the Stillpoint | 1 | rare | Spirit | Ghost | — | Ghost | Forslag.  |
| Shadow-Bound Mastiff | 1 | regular | Beast | Hound | — | Hound | Forslag.  |
| Shadow-Mane Doe | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Shadow-Pelt Ravager | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Shadow-Weaver Acolyte | 1 | regular | Humanoid | Afklares | — | Cultist | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Shale-Viper Group | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| Shard-Bound Sentinel | 1 | regular | Construct | Golem | — | Golem | Forslag.  |
| Sharp-Tooth Rat | 1 | regular | Beast | Rat | — | Rat | Forslag.  |
| Shimmer-Skin Toad | 1 | regular | Amphibian | Toad | — | Toad | Forslag.  |
| Silent Row-Warden | 1 | regular | Humanoid | Afklares | — | Usher | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Silken Larva | 1 | regular | Arthropod | Afklares | — | Insect | Afklares. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Silt-Sucker Lamprey | 1 | regular | Fish | Lamprey | — | Lamprey | Forslag. Lamprey er ikke en ål; navnet og den leech-lignende beskrivelse understøtter særskilt art. |
| Silver-Dappled Stag | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Silver-Dust Wisp | 1 | regular | Spirit | Wisp | — | Wisp | Forslag.  |
| Silver-Gaze Owl | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Silver-Horn Hart captive | 1 | regular | Beast | Deer | — | Deer | Forslag.  |
| Silver-Pelt Stalker | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Silver-Tail Marmot | 1 | regular | Beast | Marmot | — | Marmot | Forslag.  |
| Silverback Stalker | 1 | rare | Beast | Wolf | — | Wolf | Forslag.  |
| Siren of the Peaks | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Sister Veyra, the Drowned Saint | 1 | boss | Humanoid | Afklares | — | Sister Veyra, the Drowned Saint | Bevar navn; identitet afklares. Hele individuelle navn bevares. Healer og historie er kendt; race og undead-status ikke sikre. |
| Skeldrath, the Shattered Peak | 1 | boss | Elemental | Earth Elemental | — | Skeldrath, the Shattered Peak | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Bjerget selv bevæger sig; naturform, ikke en bygget maskine. |
| Skerry Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Skerry Snow-Hunter | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Slate-Wing Raptor | 1 | regular | Bird | Afklares | — | Raptor | Afklares. Rovfugl er bekræftet, men ingen mere præcis art; Raptor er et midlertidigt samlenavn, ikke en endelig Familiarity-art. |
| Slate-Wing RaptorCode | 1 | regular | Bird | Eagle | — | Eagle | Forslag.  |
| Snarling Stray | 1 | regular | Beast | Hound | — | Hound | Forslag.  |
| Snow-Grizzly | 1 | regular | Beast | Bear | — | Bear | Forslag.  |
| Snow-Leopard of the Glass-Step | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Sodden Drowner | 1 | regular | Undead | Zombie | — | Zombie | Forslag. Gående genoplivet lig; Ghoul/Zombie bør afklares ved senere lore-review, her foreslås Zombie efter beskrivelsen. |
| Sodden Ghoul | 1 | regular | Undead | Zombie | — | Zombie | Forslag. Gående genoplivet lig; Ghoul/Zombie bør afklares ved senere lore-review, her foreslås Zombie efter beskrivelsen. |
| Solenne, the Last Lamplighter | 1 | boss | Spirit | Ghost | — | Solenne, the Last Lamplighter | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Translucent kvinde med stjålet lys; spektral fortolkning foreslået. |
| Soot-Feather Crane | 1 | regular | Bird | Crane | — | Crane | Forslag.  |
| Soot-Feathered Crow | 1 | regular | Bird | Crow | — | Crow | Forslag.  |
| Speckled Badger | 1 | regular | Beast | Badger | — | Badger | Forslag.  |
| Stair-Runner Thug | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Star-Bound Thespian | 1 | rare | Humanoid | Afklares | — | Performer | Art afklares. Performer er rolle; art og levende/spektral oprindelse afklares. |
| Static Lynx | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Steppe Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Steppe Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Steppe Scythe-Claw | 1 | regular | Arthropod | Afklares | — | Insect | Afklares. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Steppe Sky-Slider | 1 | regular | Reptile | Snake | — | Feathered Snake | Forslag. Fjer og svævebevægelse er en konkret anatomisk forskel, ikke et områdesuffiks; fælles Snake-art, ingen separat Familiarity. |
| Steppe Strider | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Steppe-Watcher Nomad | 1 | regular | Bird | Afklares | — | Bird | Afklares. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Stillpoint Sentry | 1 | regular | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Stilt-Walker Heron | 1 | regular | Bird | Heron | — | Heron | Forslag.  |
| Stone-Reader Elder | 1 | regular | Humanoid | Afklares | — | Scholar | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Stray Bull | 1 | regular | Beast | Cattle | — | Bull | Forslag. Samme Cattle-art som Ox; køn skaber ikke separat Familiarity. |
| Sulfur-Back Tanker | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag.  |
| Sun-Basker Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Sun-Basking Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Swift-Strike Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag.  |
| The Bell-Shell Matriarch | 1 | boss | Arthropod | Crab | — | The Bell-Shell Matriarch | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Crustacean beskrevet; Crab foreslået, ikke Turtle. |
| The Great White Hart | 1 | rare | Beast | Deer | — | The Great White Hart | Bevar særnavn; forslag. Legendarisk individuelt tilnavn bevares, selv om rank er rare; samme Deer-art. |
| The Hollowroot Warden | 1 | boss | Plant | Treant | — | The Hollowroot Warden | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Rod-/trækrop med gammel maske; Treant foreslået, ikke Humanoid Soldier. |
| The Kings Treasurer | 1 | regular | Afklares | Afklares | — | The Kings Treasurer | Bevar særnavn; afklares. Hele individuelle navn bevares. Tom beskrivelse; bevar særlig titel. |
| The Mirelight Devourer | 1 | boss | Afklares | Afklares | — | The Mirelight Devourer | Bevar navn; identitet afklares. Hele individuelle navn bevares. Vandlevende rovdyr med lyslokkemad; hverken fisk eller padde kan fastslås. |
| The Penitent King | 1 | boss | Afklares | Afklares | — | The Penitent King | Bevar navn; identitet afklares. Hele individuelle navn bevares. Tom beskrivelse; hverken titel eller humanoid-markør er nok. |
| The Rot-King of Hollow-Rib | 1 | boss | Undead | Giant | — | The Rot-King of Hollow-Rib | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Udød giant står udtrykkeligt i beskrivelsen; Giant er grundidentitet, ikke rank. |
| Thicket Kobold Scout | 1 | regular | Humanoid | Kobold | — | Kobold Scout | Forslag. Kobold er art, Scout er rolle; samme fremtidige arts-Familiarity som øvrige kobolds. |
| Thicket Prowler | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Sentry | 1 | regular | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Sharpshooter | 1 | regular | Humanoid | Afklares | — | Scout | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Trapper | 1 | regular | Humanoid | Afklares | — | Trapper | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Wolf | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Thorn-Knit Blightgateman | 1 | regular | Plant | Vine | — | Vine | Forslag.  |
| Thorn-Stalker Widow | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Thorn-Wall Constrictor | 1 | regular | Plant | Vine | — | Vine | Forslag.  |
| Threshold Sentinel | 1 | regular | Afklares | Afklares | — | Threshold Sentinel | Afklares. Røg-/silkeskikkelse, ingen bekræftet art. |
| Thrum the Stone-King | 1 | boss | Giantkin | Troll | — | Thrum the Stone-King | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Troll udtrykkeligt beskrevet. |
| Tidal Scribe | 1 | regular | Humanoid | Afklares | — | Scholar | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Tide-Hunter Moray | 1 | rare | Fish | Eel | — | Eel | Forslag.  |
| Toll-Keeper Thug | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Trench-Digger Badger | 1 | regular | Beast | Badger | — | Badger | Forslag.  |
| Tunnel Champion | 1 | rare | Humanoid | Goblin | — | Warrior | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Twilight Owl | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Tyz'Balabalaax, the Black Wyrm | 1 | boss | Dragon | Dragon | — | Tyz'Balabalaax, the Black Wyrm | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Black dragon udtrykkeligt beskrevet. |
| Undercrag Miner | 1 | regular | Humanoid | Goblin | — | Miner | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Undercrag Smith | 1 | regular | Humanoid | Goblin | — | Smith | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Undercrag Wolf-Handler | 1 | regular | Humanoid | Goblin | — | Wolf Handler | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Unmade Singularity | 1 | regular | Aberration | Afklares | — | Unmade Singularity | Bevar særnavn; afklares. Særlig entitetsidentitet bevares; raw unmaking energy, ikke nok til bestemt art. |
| Vaeroth, the Sleeping Hoard | 1 | boss | Dragon | Dragon | — | Vaeroth, the Sleeping Hoard | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Skæl, vinger og hoard understøtter Dragon. |
| Vanguard of the Nightfall | 1 | rare | Humanoid | Elf | — | Guard | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Varkhul, the Ashen Headsman | 1 | boss | Humanoid | Afklares | — | Varkhul, the Ashen Headsman | Bevar navn; identitet afklares. Hele individuelle navn bevares. Executioner med rustning; ingen sikker race. |
| Varneth Historian | 1 | regular | Humanoid | Afklares | — | Scholar | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Vault Shadow-Stalker | 1 | regular | Afklares | Afklares | — | Vault Shadow-Stalker | Afklares. Skygge på loftet; humanoid-markør er ikke artsbevis. |
| Vel’kaar, the Unbound Executioner | 1 | boss | Spirit | Wraith | — | Vel’kaar, the Unbound Executioner | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Fleshless, drivende skikkelse; Wraith er foreløbig fortolkning. |
| Verbalis Warbler | 1 | regular | Bird | Warbler | — | Warbler | Forslag.  |
| Verge Ember-Fox | 1 | regular | Beast | Fox | — | Fox | Forslag.  |
| Verge Scavenger | 1 | regular | Humanoid | Afklares | — | Scavenger | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Verge Timberwolf | 2 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Veteran of the Salt-Guard | 1 | rare | Humanoid | Afklares | — | Guard | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Vile-Vine Creeper Savage | 1 | regular | Plant | Vine | — | Vine | Forslag.  |
| Void-Slasher Hound | 1 | regular | Beast | Hound | — | Hound | Forslag.  |
| Void-Stitched Weaver | 1 | regular | Arthropod | Spider | — | Spider | Forslag.  |
| Votive Caretaker | 1 | regular | Humanoid | Afklares | — | Caretaker | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wailing Grass-Wraith | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Wall-Grip Creeper | 1 | regular | Plant | Vine | — | Vine | Forslag.  |
| Wandering Ascetic | 1 | regular | Humanoid | Afklares | — | Nomad | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wandering Ash-Priest | 1 | regular | Humanoid | Afklares | — | Priest | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Warren Sentry | 1 | regular | Humanoid | Goblin | — | Guard | Forslag. Rolle er visningsnavn, ikke Species. Arten fremgår af beskrivelsen. |
| Waste-Spitter Frill-Lizard | 1 | regular | Reptile | Lizard | — | Lizard | Forslag.  |
| Wastes Coyote | 1 | regular | Beast | Coyote | — | Coyote | Forslag.  |
| Wastes Drifter | 1 | regular | Humanoid | Afklares | — | Outcast | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wastes LookoutLocal Bandits | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wayfaring Scholar | 1 | regular | Humanoid | Afklares | — | Scholar | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Waylaid Deserter | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Waylaid Scoundrel | 1 | regular | Humanoid | Afklares | — | Bandit | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Weary Pilgrim | 1 | regular | Humanoid | Afklares | — | Pilgrim | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Weaver-in-the-Wind | 1 | regular | Spirit | Ghost | — | Ghost | Forslag.  |
| Web-Cloaked Ravager | 1 | regular | Beast | Wolf | — | Wolf | Forslag.  |
| Weeping Apparition | 1 | rare | Spirit | Ghost | — | Ghost | Forslag.  |
| Whispering Midge Swarm | 1 | regular | Arthropod | Midge | — | Midge Swarm | Forslag. En sværm er en visnings-/mødeform; grundarten er Midge, ikke Swarm. |
| Whispering Outcast | 1 | regular | Humanoid | Afklares | — | Mage | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Whispering Stalker | 1 | regular | Elemental | Air Elemental | — | Air Elemental | Forslag. Luft/støv/vind er substans, ikke område eller rank. Air Elemental er grundformen; ingen Dust/Sand-variant oprettet. |
| Wind-Sear Hermit | 1 | regular | Humanoid | Afklares | — | Mage | Art afklares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wooly Hill-Grazer | 1 | regular | Beast | Afklares | — | Wooly Hill-Grazer | Afklares. Stor græsæder; ikke nok til Goat/Sheep. |
| Yrsa Rimefeather, the Gale-Huntress | 1 | boss | Humanoid | Afklares | — | Yrsa Rimefeather, the Gale-Huntress | Bevar navn; identitet afklares. Hele individuelle navn bevares. Navngiven huntress; race ikke angivet. |
| Zhar’gorath, the Chain of Cinders | 1 | boss | Elemental | Fire Elemental | — | Zhar’gorath, the Chain of Cinders | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Levende ild og skygge; demon er muligt, men ikke fastslået. |
| ZZ_COMBAT2_TEST_BOSS_SENTINEL | 1 | boss | — | — | — | ZZ_COMBAT2_TEST_BOSS_SENTINEL | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_EQUAL_AGGRESSOR | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_EQUAL_AGGRESSOR | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_HIGH_BRUTE | 1 | rare | — | — | — | ZZ_COMBAT2_TEST_HIGH_BRUTE | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_HIGH_SKIRMISHER | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_HIGH_SKIRMISHER | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_LOW_AGGRESSOR | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_LOW_AGGRESSOR | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_LOW_PASSIVE | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_LOW_PASSIVE | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
