# Creature Identity & Naming — revideret navneliste

Status: **forslag til Miks gennemgang; intet anvendt i spillet.** Revision 3, 2026-12-12. Denne revision indarbejder Miks målrettede kommentarer og erstatter revision 2 som forslag, ikke som installeret regel.

Se [design og taksonomigennemgang](creature-identity-naming.md). Navne beholdes på engelsk som i spillet.

## Grundlag og læsevejledning

Kataloglæsningen fra den 2026-12-12 kl. 23:39:41 UTC er uændret: **459 creature-rækker, 435 forskellige navne og 437 kombinationer af navn/rank/humanoid-markør**. Revision 3 ændrer kun forslagene ud fra Miks feedback; den har ikke ændret eller genindlæst spillets data. Kolonnen Antal summerer til 459 og medtager spawnkopier.

Familie/art er **forslag**, ikke eksisterende katalogfelter. Almindelige dyr fra revision 2 er ikke gennemgået igen. Humanoider og fantasy-creatures er målrettet revideret, og taksonomien er vurderet efter gameplay og fremtidig Familiarity frem for biologisk korrekthed.

- Almindelige dyr beholder de enkle navne: Cat, Wolf, Ram, Spider.
- Humanoider beholder meningsfulde tilhørsforhold, racer og roller. Greywatch Scout og Pasture Poacher omdøbes derfor ikke til generiske roller.
- Kendte racer præciseres, fx Undercrag Goblin Miner og Deep-Iron Dwarf Sentinel. Rollen fragmenterer ikke Species.
- Fantasy-navne må beskrive reelle fysiske eller magiske forskelle: Four-Headed Hound deler Species Hound, og Drake deler Species Dragon.
- **Variant er tom i hele revisionen.** Et særligt visningsnavn opretter ikke automatisk en Variant eller Species.
- Hound kan optræde under både Beast og Undead med samme Species-identitet.
- **En ukendt Species er tom.** Unknown og Afklares er ikke artsforslag og må ikke blive fælles Familiarity-kategorier. Manglende racer afklares ved senere område-/loregennemgange.
- Bosser, særlige individuelle navne og testcreatures beholdes præcist.

## Resultat af gennemgangen

**15 foreslåede familier og 82 forskellige artsforslag** (83 familie/art-kombinationer, fordi Hound optræder under både Beast og Undead). Giantkin er samlet under Humanoid, og Fungus under Plant; Troll og Fungus bevares som selvstændige Species. Det er en gameplaymæssig gruppering, ikke en påstand om biologisk slægtskab.

**144 kataloggrupper har tom Species**, hovedsagelig humanoider med kendt rolle men uden beskrevet race samt uklare fantasy-væsener. De seks testgrupper er udeladt fra taksonomitællingerne. Beslægtede Species kan senere samles i fælles Familiarity-grupper under etape 2 uden at ændre deres navne eller identiteter.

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
| Humanoid | Dwarf, Elf, Goblin, Human, Kobold, Troll |
| Plant | Blight, Fungus, Treant, Vine |
| Reptile | Lizard, Snake, Turtle |
| Spirit | Banshee, Ghost, Wisp, Wraith |
| Undead | Ghoul, Giant, Hound, Skeleton, Zombie |

## Fuld navneliste

“Forslag” betyder ikke godkendt eller implementeret. En tom Species, vist som —, betyder at ingen artsidentitet er fastlagt endnu. CSV-versionen indeholder fulde aktuelle beskrivelser og levelintervaller til gennemgangen.

| Nuværende navn | Antal | Rank | Familie | Species | Variant | Foreslået navn | Vurdering / begrundelse |
|---|---:|---|---|---|---|---|---|
| Abyssal Arcanist | 1 | rare | Humanoid | — | — | Abyssal Arcanist | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Abyssal Remnant | 1 | regular | Aberration | Eye Horror | — | Eye Horror | Forslag. Svævende masse af øjne og tænder: forslag Eye Horror, ikke Ghoul uden tegn på udødhed. |
| Aelthir the Rootbound Seer | 1 | boss | Fey | Dryad | — | Aelthir the Rootbound Seer | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Træbundet tidligere stifinder; Dryad er foreløbig fortolkning, ikke bekræftet race. |
| Alpha Veldt-Cat | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Amber Wind-Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Amber-Coil Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Amber-Pelt Ravager | 1 | regular | Beast | — | — | Amber-Pelt Ravager | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Pattedyr med pels, men grundart ikke beskrevet. |
| Amber-Tail Cougar | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Ancient Peak-Wisp | 1 | rare | Spirit | Wisp | — | Ancient Peak-Wisp | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Wisp. |
| Ancient Plains-Crag | 1 | rare | Elemental | Earth Elemental | — | Ancient Plains-Crag | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Earth Elemental. |
| Ancient Tusker-Gorgit | 1 | rare | Beast | — | — | Ancient Tusker-Gorgit | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Forhistorisk dyr med stødtænder; Boar kan ikke bekræftes. |
| Ancient Vault Sentry | 1 | regular | Construct | Automaton | — | Ancient Vault Sentry | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Automaton. |
| Ancient Verge Buck | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Animated Comic Mask | 1 | regular | Construct | Animated Mask | — | Comic Mask | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Animated Mask. |
| Animated Tragic Mask | 1 | regular | Construct | Animated Mask | — | Tragic Mask | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Animated Mask. |
| Apex Shard-Cat | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Ash-Feather Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag |
| Ash-Walker Scavenger | 1 | regular | Humanoid | — | — | Ash-Walker Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ashbound Gaoler | 2 | regular | Humanoid | — | — | Ashbound Gaoler | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ashen-Mist Stag | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Ashen-Rise Scavenger | 1 | regular | Humanoid | — | — | Ashen-Rise Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Aureth, the Returning Flame | 1 | boss | Elemental | Fire Elemental | — | Aureth, the Returning Flame | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Levende ild med genfødsel; Phoenix er muligt, men ikke sikkert nok til separat art. |
| Azure-Tipped Hare | 1 | regular | Beast | Hare | — | Hare | Forslag |
| Basalt-Scale Crawler | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Blackstone Captain | 1 | rare | Undead | Skeleton | — | Blackstone Captain | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Skeleton. |
| Blade-Carrying Usher | 1 | regular | Humanoid | — | — | Blade-Carrying Usher | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Blazing Hermit | 1 | regular | Humanoid | — | — | Blazing Hermit | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Blight-Bound Reaver captive | 1 | regular | Plant | Blight | — | Blight-Bound Reaver captive | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Blight. |
| Blighted Bark-Shell | 1 | regular | Spirit | — | — | Blighted Bark-Shell | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Skov-/jordbundet ånd; præcis grundform afklares, ikke automatisk Turtle eller særskilt områdeart. |
| Blighted Silk-Weaver | 1 | rare | Fey | Dryad | — | Silk-Weaver Dryad | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Dryad. |
| Blighting Hermit | 1 | rare | Humanoid | — | — | Blighting Hermit | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Bloated Castle Rat | 3 | regular | Beast | Rat | — | Rat | Forslag |
| Blooted Broodmother | 1 | rare | Arthropod | Spider | — | Spider | Forslag |
| Blue-Winged Jay | 1 | regular | Bird | Jay | — | Jay | Forslag |
| Bog-Trotter Scavenger | 1 | regular | Humanoid | — | — | Bog-Trotter Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Bramble-Back Weaver | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Briar-Heart Behemoth | 1 | rare | Plant | Treant | — | Briar-Heart Behemoth | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Treant. |
| Brier-Sprite Skirmisher | 1 | regular | Fey | Sprite | — | Brier-Sprite Skirmisher | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Sprite. |
| Brine-Scarred Marauder | 1 | regular | Humanoid | — | — | Brine-Scarred Marauder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Brine-Shell Pincher | 1 | regular | Arthropod | Crab | — | Crab | Forslag |
| Bristle-Back Grouse | 1 | regular | Bird | Grouse | — | Grouse | Forslag |
| Bristleback Shoat | 2 | regular | Beast | Boar | — | Boar | Forslag |
| Camp Mastiff | 1 | regular | Beast | Hound | — | Hound | Forslag |
| Canopy Striker | 1 | regular | Humanoid | — | — | Canopy Striker | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Canyon Marauder | 1 | regular | Humanoid | — | — | Canyon Marauder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Canyon Prowler | 1 | regular | Beast | — | — | Canyon Prowler | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rovdyr, men ingen faktisk art. |
| Canyon Ravager Scout | 1 | regular | Humanoid | — | — | Canyon Ravager Scout | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Carrion Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag |
| Catchpit Tormentor | 1 | regular | Humanoid | Goblin | — | Catchpit Goblin Tormentor | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Cavern Scavenger | 1 | regular | Humanoid | Goblin | — | Cavern Goblin Scavenger | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Cedar-Singe Fox | 1 | regular | Beast | Fox | — | Fox | Forslag |
| Chained Prisoner | 2 | regular | Humanoid | — | — | Chained Prisoner | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Cinder-Crest Python | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Cinder-Scale Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Cinder-Shell Beetle | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag |
| Cinder-Shell Scorpid | 1 | regular | Arthropod | Scorpion | — | Scorpion | Forslag |
| Cinder-Swift Bird | 1 | regular | Bird | — | — | Bird | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Cloud-Leopard of the Rise | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Coast Guard Renegade | 1 | regular | Humanoid | — | — | Coast Guard Renegade | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Coast Gull | 1 | regular | Bird | Gull | — | Gull | Forslag |
| Coastline Scavenger | 1 | regular | Humanoid | — | — | Coastline Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Copper-Feather Hawk | 1 | regular | Bird | Hawk | — | Hawk | Forslag |
| Copper-Fur Vole | 1 | regular | Beast | Vole | — | Vole | Forslag |
| Corrupted Royal Guard | 2 | rare | Humanoid | — | — | Corrupted Royal Guard | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Corvane, the Silenced Maestro | 1 | boss | Humanoid | — | — | Corvane, the Silenced Maestro | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Dirigentens race og levende/udød-status er uklare. |
| Crag-Hoof Grazer | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Crag-Hopper Goat | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Crag-Shadow Wolf | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Crag-Stalker Bear | 1 | regular | Beast | Bear | — | Bear | Forslag |
| Crag-Troll Wanderer | 1 | rare | Humanoid | Troll | — | Crag-Troll Wanderer | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Troll. |
| Crazed Castaway | 1 | regular | Humanoid | — | — | Crazed Castaway | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Crazed Relic-Hunter | 1 | regular | Humanoid | — | — | Crazed Relic-Hunter | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Crimson-Feathered Strigid | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Crystal-Back Weaver | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Curious Acolyte | 1 | regular | Humanoid | — | — | Curious Acolyte | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Dead Sentry | 3 | regular | Undead | Skeleton | — | Dead Sentry | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Skeleton. |
| Deep-Chitin Stalker | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Deep-Iron Sentinel | 1 | regular | Humanoid | Dwarf | — | Deep-Iron Dwarf Sentinel | Forslag. Dwarf, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Delirious Hermit | 1 | regular | Humanoid | — | — | Delirious Hermit | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Desperate Peasant | 1 | regular | Humanoid | — | — | Desperate Peasant | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Disgraced Standard-Bearer | 2 | regular | Spirit | Ghost | — | Disgraced Standard-Bearer | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Distant Memory Flicker | 1 | regular | Spirit | Wisp | — | Distant Memory Flicker | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Wisp. |
| Drowned Shambler | 1 | regular | Undead | Zombie | — | Drowned Shambler | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Zombie. |
| Dry-Hoof Goat | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Dune-Stalker Scorpion | 1 | regular | Arthropod | Scorpion | — | Scorpion | Forslag |
| Dusk-Fur Hyena | 1 | regular | Beast | Hyena | — | Hyena | Forslag |
| Dust Elemental | 1 | regular | Elemental | Air Elemental | — | Dust Elemental | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Dust-Adder | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Dust-Choked Wraith outdoor | 1 | regular | Spirit | Wraith | — | Dust-Choked Wraith outdoor | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Wraith. |
| Dust-Coated Automaton | 1 | regular | Construct | Automaton | — | Dust-Coated Automaton | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Automaton. |
| Dust-Devil Elemental Rose | 1 | regular | Elemental | Air Elemental | — | Dust-Devil Elemental Rose | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Dust-Eater Beetle | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag |
| Dust-Hopper | 1 | regular | Beast | — | — | Dust-Hopper | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Gnaver, men præcis art mangler. |
| Dust-Walker Scout | 1 | regular | Humanoid | — | — | Dust-Walker Scout | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Dust-Wing Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag |
| Ebon-Thorn Acolyte | 1 | regular | Humanoid | — | — | Ebon-Thorn Acolyte | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Echo-Bound Crusader | 1 | regular | — | — | — | Echo-Bound Crusader | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Knight med stenfuseret rustning; levende, undead eller construct er uklart. |
| Echo-Hollow Creeper | 1 | regular | — | — | — | Echo-Hollow Creeper | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Blind beast; navnet Creeper er ikke evidens for en plante. |
| Echo-Pulse Warden | 1 | rare | Construct | Automaton | — | Echo-Pulse Warden | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Automaton. |
| Echo-Wraith | 1 | regular | Spirit | Ghost | — | Echo-Wraith | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Echoing Flutist | 1 | regular | Spirit | Ghost | — | Echoing Flutist | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Echoing Lutenist | 1 | regular | Spirit | Ghost | — | Echoing Lutenist | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Edge-Wood Fox | 1 | regular | Beast | Fox | — | Fox | Forslag |
| Elder Flame-Guard | 1 | rare | Humanoid | — | — | Elder Flame-Guard | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Elderwood Stag | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Ember-Feather Owl | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Ember-Maned Stalker | 1 | regular | Beast | — | — | Ember-Maned Stalker | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Pelsklædt rovdyr er beskrevet, men ingen sikker grundart; nuværende navn beholdes. |
| Emberspark Wisp | 1 | regular | Elemental | Fire Elemental | — | Emberspark Wisp | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Fire Elemental. |
| Enraged Sun-Gazer | 1 | rare | — | — | — | Enraged Sun-Gazer | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Sun-Gazer uden grundart i beskrivelsen. |
| Enthralled Dervish | 1 | regular | Humanoid | — | — | Enthralled Dervish | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Enthralled Soprano | 1 | regular | Humanoid | — | — | Enthralled Soprano | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Extinguished Soul | 1 | regular | Spirit | Ghost | — | Extinguished Soul | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Faceless Woodsman | 1 | regular | Plant | Blight | — | Faceless Woodsman | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Blight. |
| Fallen Blackstone Knight | 6 | regular | Undead | Skeleton | — | Fallen Blackstone Knight | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Skeleton. |
| Fen-Cutter Mudcrab | 1 | regular | Arthropod | Crab | — | Crab | Forslag |
| Fen-Dweller Scavenger | 1 | regular | Humanoid | — | — | Fen-Dweller Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Feral Brass Scuttler | 1 | regular | Construct | Automaton | — | Feral Brass Scuttler | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Automaton. |
| Feral Mourn-Boar | 1 | regular | Beast | Boar | — | Boar | Forslag |
| Feral Sheep-Dog | 1 | regular | Beast | Hound | — | Hound | Forslag |
| Fern-Crested Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Field Rat | 1 | regular | Beast | Rat | — | Rat | Forslag |
| Flicker-Wing Midge Swarm | 1 | regular | Arthropod | Midge | — | Midge Swarm | Forslag. En sværm er en visnings-/mødeform; grundarten er Midge, ikke Swarm. |
| Flurry-Pounce Lynx | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Forest Lurker | 1 | regular | Humanoid | — | — | Forest Lurker | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Forsworn Guard | 1 | regular | Spirit | Ghost | — | Forsworn Guard | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Frost-Bound Eyrie-Guard | 1 | regular | Bird | Eagle | — | Eagle | Forslag |
| Frost-Peak Howler | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Frost-Peak Owl | 2 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Frost-Stair Sentry | 1 | regular | Humanoid | — | — | Frost-Stair Sentry | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Frost-Wool Ram | 1 | regular | Beast | Sheep | — | Ram | Forslag. Ram er visningsnavn; grundarten Sheep samler væddere og øvrige får i samme fremtidige Familiarity. |
| Fungal Gatherer | 1 | regular | Humanoid | — | — | Fungal Gatherer | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Gale-Crested Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Gallows Alpha | 1 | rare | Beast | Hound | — | Four-Headed Hound | Forslag. Den dokumenterede fysiske eller magiske forskel bevares i visningsnavnet; Species forbliver Hound, og Variant forbliver tom. |
| Gallows Hound | 2 | regular | Undead | Hound | — | Gallows Hound | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Hound. |
| Gargantuan Keystone Mask | 1 | regular | Construct | Animated Mask | — | Keystone Mask | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Animated Mask. |
| Ghost-Tail Eel | 1 | regular | Fish | Eel | — | Eel | Forslag |
| Ghost-Tail Fox | 1 | regular | Beast | Fox | — | Fox | Forslag |
| Giant Moss-Back Toad | 1 | rare | Amphibian | Toad | — | Toad | Forslag |
| Gilded Hart | 1 | rare | Beast | Deer | — | Deer | Forslag |
| Gilded Meadow Stag | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Gilded Pheasant | 1 | regular | Bird | Pheasant | — | Pheasant | Forslag |
| Gilded Sky-Sovereign | 1 | rare | Bird | — | — | Bird | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Girdle-Stone Behemoth | 1 | rare | Construct | Golem | — | Girdle-Stone Behemoth | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Golem. |
| Glacial Monolith | 1 | rare | Elemental | Ice Elemental | — | Glacial Monolith | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ice Elemental. |
| Glass-Eater Skitterer | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Glass-Feather Owl | 1 | regular | Bird | Owl | — | Glass-Feather Owl | Forslag. Den dokumenterede fysiske eller magiske forskel bevares i visningsnavnet; Species forbliver Owl, og Variant forbliver tom. |
| Glass-Shard Weaver | 1 | regular | Elemental | Earth Elemental | — | Glass-Shard Weaver | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Earth Elemental. |
| Glass-Step Marauder | 1 | regular | Humanoid | — | — | Glass-Step Marauder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Glass-Step Nanny | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Glass-Wing Diver | 1 | regular | Bird | Eagle | — | Eagle | Forslag |
| Glimmer-Seed Squirrel | 1 | regular | Beast | Squirrel | — | Squirrel | Forslag |
| Glinting Jackal | 1 | regular | Beast | Jackal | — | Jackal | Forslag |
| Gloom-Stalk Panther Bird | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Gloom-Stalker Scout | 1 | regular | Humanoid | Elf | — | Gloom-Stalker Dark Elf Scout | Forslag. Elf, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Gloom-Stalker Widow | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Gnarl-Root Horror | 1 | rare | Plant | Treant | — | Gnarl-Root Horror | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Treant. |
| Golden Mirage Spirit | 1 | rare | Spirit | Ghost | — | Golden Mirage Spirit | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Gossamer Drake | 1 | regular | Dragon | Dragon | — | Drake | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Dragon. |
| Gossamer Hare | 1 | rare | Beast | Hare | — | Hare | Forslag |
| Grain-Thief Rodent | 1 | regular | Beast | Rat | — | Rat | Forslag |
| Grand Stage-Warden | 1 | regular | Humanoid | — | — | Grand Stage-Warden | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Granite Crag-Leaper | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Granite Marmot | 1 | regular | Beast | Marmot | — | Marmot | Forslag |
| Granite Outlaw | 1 | regular | Humanoid | — | — | Granite Outlaw | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Granite Scalers | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Grass Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Grass-Weaver Spider | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Grass-Whistle Raptor | 1 | regular | Bird | — | — | Raptor | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rovfugl er bekræftet, men ingen mere præcis art; Raptor er et midlertidigt samlenavn, ikke en endelig Familiarity-art. |
| Grassland Barker Mammal | 1 | regular | Beast | Coyote | — | Coyote | Forslag |
| Gravel-Skin Toad | 1 | rare | Amphibian | Toad | — | Toad | Forslag |
| Great Mottled Strigid | 1 | rare | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Great Skerry Turtle | 1 | regular | Reptile | Turtle | — | Turtle | Forslag |
| Great Sun-Basker | 1 | rare | Reptile | Lizard | — | Lizard | Forslag |
| Great-Horn Oxen | 1 | regular | Beast | Cattle | — | Ox | Forslag. Ox er visningsnavn; fælles Cattle-art, ikke opdelt efter køn eller arbejdsrolle. |
| Great-Horn ram | 1 | regular | Beast | Sheep | — | Ram | Forslag. Ram er visningsnavn; grundarten Sheep samler væddere og øvrige får i samme fremtidige Familiarity. |
| Great-Horned Grazer | 1 | regular | Beast | — | — | Great-Horned Grazer | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hornet planteæder; Cattle/Sheep/Goat kan ikke skelnes. |
| Greater Soot-Ostrich | 1 | rare | Bird | Ostrich | — | Ostrich | Forslag |
| Grey-Tuft Brawler | 1 | regular | Beast | Sheep | — | Sheep | Forslag |
| Greywatch Huntmaster | 1 | rare | Humanoid | — | — | Greywatch Huntmaster | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Greywatch Scout | 1 | regular | Humanoid | — | — | Greywatch Scout | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Greywatch Tracker | 1 | regular | Humanoid | — | — | Greywatch Tracker | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Grothrik, King Beneath the Crags | 1 | boss | Humanoid | Goblin | — | Grothrik, King Beneath the Crags | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Goblin udtrykkeligt beskrevet. |
| Haze-Scale Basilisk Vitriol | 1 | regular | Reptile | — | — | Haze-Scale Basilisk Vitriol | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Vitriol kan være særnavn og bevares. Basilisk i navnet, men beskrivelsen siger kun øgle; afklar grundarten. |
| Hearthvale Ox | 1 | regular | Beast | Cattle | — | Ox | Forslag. Ox er visningsnavn; fælles Cattle-art, ikke opdelt efter køn eller arbejdsrolle. |
| Heath-Hound Pup | 1 | regular | Beast | Hound | — | Hound | Forslag |
| High Warden of the Bastion | 1 | rare | Humanoid | — | — | High Warden of the Bastion | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| High-Ledge Scavenger | 1 | regular | Humanoid | — | — | High-Ledge Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Highland Caprine | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Highland Marauder | 1 | regular | Humanoid | — | — | Highland Marauder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Highland Moss-Creeper Larry | 1 | regular | Beast | — | — | Highland Moss-Creeper Larry | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Mospåklædt pattedyr, ikke en plante; Larry kan være individuelt navn. |
| Highland Ram | 1 | regular | Beast | Sheep | — | Ram | Forslag. Ram er visningsnavn; grundarten Sheep samler væddere og øvrige får i samme fremtidige Familiarity. |
| Highway Reaver | 1 | regular | Humanoid | — | — | Highway Reaver | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Hollow-Guard Veteran | 1 | rare | Humanoid | — | — | Hollow-Guard Veteran | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Hospice Acolyte | 1 | regular | Humanoid | — | — | Hospice Acolyte | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Hospice Elder | 1 | regular | Humanoid | — | — | Hospice Elder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ignis Colossus | 1 | boss | Construct | Golem | — | Ignis Colossus | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Bundet panserskal og smeltet kerne; Golem er foreløbig, elemental er mulig. |
| Iron-Cursed Banshee | 1 | regular | Spirit | Banshee | — | Iron-Cursed Banshee | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Banshee. |
| Iron-Shell Monarch | 1 | rare | Arthropod | Crab | — | Crab | Forslag |
| Ithrak Vaal, the Ashen Arcanist | 1 | boss | Humanoid | — | — | Ithrak Vaal, the Ashen Arcanist | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Troldmand, ingen sikker race. |
| Ithram, the Unbound Scholar | 1 | boss | Spirit | Ghost | — | Ithram, the Unbound Scholar | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Spektral scholar er foreslået; afklar om han faktisk er død. |
| Keep Deserter | 1 | regular | Humanoid | — | — | Keep Deserter | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Kelp-Strangle Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Khar-Zul the Unmoving | 1 | boss | Beast | — | — | Khar-Zul the Unmoving | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Pansret titandyr; skallen beviser ikke Turtle. |
| King Aldric Vael, the Unbroken | 1 | boss | Humanoid | Human | — | King Aldric Vael, the Unbroken | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Mand/konge beskrevet; Human er foreslået grundart. |
| King Pasture Goose | 1 | regular | Bird | Goose | — | Goose | Forslag |
| Leaf-Lurker Stalker | 1 | regular | Beast | — | — | Leaf-Lurker Stalker | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Camoufleret rovdyr; ikke nok til Cat. |
| Ledge Ghoul | 1 | regular | Undead | Ghoul | — | Ledge Ghoul | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghoul. |
| Ledge Grazer | 1 | regular | — | — | — | Ledge Grazer | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Stenskal, men biologisk art versus elemental er uklart. |
| Lesser Field Sprite | 1 | regular | Fey | Sprite | — | Lesser Field Sprite | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Sprite. |
| Lingering Ash-Smith | 1 | regular | Spirit | Ghost | — | Lingering Ash-Smith | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Lorebound Pilgrim | 1 | regular | Humanoid | — | — | Lorebound Pilgrim | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Lost Amber Camel | 1 | regular | Beast | Camel | — | Camel | Forslag |
| Lost Herder | 1 | regular | Humanoid | — | — | Lost Herder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Lost Mariner Ghoul | 1 | rare | Undead | Skeleton | — | Lost Mariner Ghoul | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Skeleton. |
| Lost Sentinel of the Thorn-Wall | 1 | rare | Spirit | Ghost | — | Lost Sentinel of the Thorn-Wall | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Lost Sentry of the Wall | 1 | regular | Undead | Skeleton | — | Lost Sentry of the Wall | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Skeleton. |
| Lost Steppe-Shadow | 1 | regular | Spirit | Ghost | — | Lost Steppe-Shadow | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Maelor Ashvein, the Far-Stalker | 1 | boss | Humanoid | — | — | Maelor Ashvein, the Far-Stalker | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Huntmaster/archer, ikke et dyr; race ukendt. |
| Marsh Skitterer | 1 | regular | Arthropod | — | — | Insect | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Marsh-Stalker Outlaw | 1 | regular | Humanoid | — | — | Marsh-Stalker Outlaw | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Master of Chronologies | 1 | regular | Humanoid | — | — | Master of Chronologies | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Master of the Silent Forge | 1 | rare | Construct | Automaton | — | Master of the Silent Forge | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Automaton. |
| Meadow Finch | 1 | regular | Bird | Finch | — | Finch | Forslag |
| Meadow Grazer | 1 | regular | Beast | — | — | Meadow Grazer | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Lille planteæder uden præcis art. |
| Meadow Hummer | 1 | regular | Arthropod | — | — | Insect | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Meadow Marauder | 1 | regular | Humanoid | — | — | Meadow Marauder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Mimic-Spore Miffid | 1 | regular | Plant | Fungus | — | Mimic Fungus | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Fungus. |
| Minor Gale-Drake | 1 | regular | Elemental | Air Elemental | — | Gale Drake | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Mirage Fox | 1 | rare | Beast | Fox | — | Fox | Forslag |
| Mire-Adder | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Mire-Shell Crab | 1 | regular | Arthropod | Crab | — | Crab | Forslag |
| Mist-Pelt Alpha | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Mist-Stalker Prowler | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Mocking-Thrush | 1 | regular | Bird | Thrush | — | Thrush | Forslag |
| Moon-Stalking Prowler | 1 | rare | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Moss-Back Panther | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Moss-Back Strider | 1 | regular | Bird | — | — | Bird | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Mourn-Wood Apparition | 1 | regular | Spirit | Ghost | — | Mourn-Wood Apparition | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Mourn-Wood Carrion Crow | 1 | regular | Bird | Crow | — | Crow | Forslag |
| Mourn-Wood Deserter | 1 | regular | Humanoid | — | — | Mourn-Wood Deserter | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Mourn-Wood Hermit | 1 | regular | Humanoid | — | — | Mourn-Wood Hermit | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Mourn-Wood Sentinel | 1 | regular | Humanoid | Elf | — | Mourn-Wood Dark Elf Sentinel | Forslag. Elf, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Mourning Healer | 1 | regular | Humanoid | — | — | Mourning Healer | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Needle-Hair Spider | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Nomad Feather-Stalker | 1 | regular | Humanoid | — | — | Nomad Feather-Stalker | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Oak-Spinner Spider | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Oathbound Knight | 3 | regular | Undead | — | — | Oathbound Knight | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Beskrivelser spænder fra hul rustning til undead knight. Knight er rolle, ikke biologisk art: afklares inden arts-ID tildeles. |
| Oathbound Knight-Captain | 1 | regular | — | — | — | Oathbound Knight-Captain | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Knight med stenfuseret rustning; oprindelse uklar. |
| Obsidian Forge Guardian | 1 | regular | Construct | Golem | — | Obsidian Forge Guardian | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Golem. |
| Obsidian Golem Mote | 1 | regular | Construct | Golem | — | Obsidian Golem Mote | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Golem. |
| Obsidian Hexer | 1 | rare | Humanoid | Goblin | — | Obsidian Goblin Hexer | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Obsidian Initiate | 1 | regular | Humanoid | Elf | — | Obsidian Dark Elf Initiate | Forslag. Elf, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Obsidian Stalker | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Obsidian-Horn Rammax | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Old Scar-Hide | 1 | rare | Beast | Bear | — | Bear | Forslag |
| Onyx-Stinger Alpha | 1 | rare | Arthropod | Scorpion | — | Scorpion | Forslag |
| Ooze-Tongue Newt | 1 | regular | Amphibian | Salamander | — | Salamander | Forslag |
| Orath Veyl, Keeper of the Turning Mind | 1 | boss | Humanoid | — | — | Orath Veyl, Keeper of the Turning Mind | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Menneskelignende skikkelse, race ukendt. |
| Pack Alpha Shadow-Fur | 1 | rare | Beast | Wolf | — | Wolf | Forslag |
| Pale Deep-Wraith | 1 | regular | Spirit | Ghost | — | Pale Deep-Wraith | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Pale Dusk-Wing | 1 | regular | Arthropod | Moth | — | Moth | Forslag |
| Pale Will-O-Wisp Flare | 1 | rare | Spirit | Wisp | — | Pale Will-O-Wisp Flare | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Wisp. |
| Pasture Crane | 1 | regular | Bird | Crane | — | Crane | Forslag |
| Pasture Hare | 2 | regular | Beast | Hare | — | Hare | Forslag |
| Pasture Poacher | 1 | regular | Humanoid | — | — | Pasture Poacher | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Pasture Prowler | 1 | regular | Humanoid | — | — | Pasture Prowler | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Pasture Skulker | 1 | regular | Humanoid | — | — | Pasture Skulker | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Pasture Vole | 1 | regular | Beast | Vole | — | Vole | Forslag |
| Pasture Wolf | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Pasture Wolfbolt | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Peak-Crush Ancient | 1 | rare | Elemental | Earth Elemental | — | Peak-Crush Ancient | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Earth Elemental. |
| Pensive Wanderer Mazara | 1 | regular | Humanoid | — | — | Pensive Wanderer Mazara | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Individuelt navn bevares; Pilgrim er rolle, ikke art. Race mangler. |
| Plains Doe | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Plains Gopher | 1 | regular | Beast | Gopher | — | Gopher | Forslag |
| Plains Hummer | 1 | regular | Arthropod | Bee | — | Bee | Forslag |
| Prism-Back Skink | 1 | rare | Reptile | Lizard | — | Lizard | Forslag |
| Puff-Ball Beetle | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag |
| Rare Magma Apparition | 1 | rare | Elemental | Fire Elemental | — | Rare Magma Apparition | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Fire Elemental. |
| Red-Crag Centipede | 1 | regular | Arthropod | Centipede | — | Centipede | Forslag |
| Red-Crested Vulture | 1 | regular | Bird | Vulture | — | Vulture | Forslag |
| Red-Rock Stalker | 1 | regular | Beast | — | — | Red-Rock Stalker | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Flokjæger uden artsbeskrivelse. |
| Rell Vane, the Third Cut | 1 | boss | Humanoid | — | — | Rell Vane, the Third Cut | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Navngiven snigmorder, race ukendt. |
| Resonant Pebble-Sprite | 1 | regular | Elemental | Air Elemental | — | Resonant Pebble-Sprite | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Restless Condemned Spirit | 3 | regular | Spirit | Ghost | — | Restless Condemned Spirit | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Rift-Scale Serpent | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Rock-Back Tortoise | 1 | regular | Reptile | Turtle | — | Turtle | Forslag |
| Rock-Hopper Goat | 1 | regular | Beast | Goat | — | Goat | Forslag |
| Root-Bound Bandit | 1 | regular | Plant | Blight | — | Root-Bound Bandit | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Blight. |
| Root-Gatherer Elf | 1 | regular | Humanoid | Elf | — | Root-Gatherer Dark Elf | Forslag. Elf, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Root-Wight Shade | 1 | regular | Spirit | Ghost | — | Root-Wight Shade | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Royal Crypt Warden | 1 | rare | Humanoid | — | — | Royal Crypt Warden | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Royal Crypt Warden | 1 | regular | Humanoid | — | — | Royal Crypt Warden | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Ruin Scribe | 1 | regular | Humanoid | — | — | Ruin Scribe | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Rusted Sentry-Golem | 1 | rare | Construct | Golem | — | Rusted Sentry-Golem | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Golem. |
| Salt-Wing Osprey | 1 | regular | Bird | Osprey | — | Osprey | Forslag |
| Saltwake Assassin | 1 | regular | Humanoid | — | — | Saltwake Assassin | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Saltwake Gate-Warden | 1 | regular | Undead | Skeleton | — | Saltwake Gate-Warden | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Skeleton. |
| Saltwake Lieutenant | 1 | rare | Humanoid | — | — | Saltwake Lieutenant | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Sand-Gale Wisp | 1 | regular | Elemental | Air Elemental | — | Sand-Gale Wisp | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Sand-Skin Python | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Sand-Spitter Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Scarland Marksman | 1 | regular | Humanoid | — | — | Scarland Marksman | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scarland Ravager | 1 | regular | Humanoid | — | — | Scarland Ravager | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scarland Sharpshooter | 1 | regular | Humanoid | Goblin | — | Scarland Goblin Sharpshooter | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Scarred Brush-Mauler Savage | 1 | regular | Beast | Bear | — | Bear | Forslag |
| Scarred Steppe Sentinel Rose | 1 | rare | Humanoid | — | — | Scarred Steppe Sentinel Rose | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scarred Tribesman | 1 | regular | Humanoid | — | — | Scarred Tribesman | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Scorch-Runner Packling | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Scrap-Chitin Hunter | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Scroll-Seeker Vade | 1 | rare | Humanoid | — | — | Scroll-Seeker Vade | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Individuelt navn bevares; Scholar er rolle, ikke art. Race mangler. |
| Sentinel Mirage | 1 | rare | — | — | — | Sentinel Mirage | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Fysisk rovdyrs-mirage; ophav og grundart uklare. |
| Ser Caldris, the Drowned Blade | 1 | boss | Undead | — | — | Ser Caldris, the Drowned Blade | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Død druknet ridder; præcis undead-grundform afklares. |
| Shadow of the Stillpoint | 1 | rare | Spirit | Ghost | — | Shadow of the Stillpoint | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Shadow-Bound Mastiff | 1 | regular | Beast | Hound | — | Hound | Forslag |
| Shadow-Mane Doe | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Shadow-Pelt Ravager | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Shadow-Weaver Acolyte | 1 | regular | Humanoid | — | — | Shadow-Weaver Acolyte | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Shale-Viper Group | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| Shard-Bound Sentinel | 1 | regular | Construct | Golem | — | Shard-Bound Sentinel | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Golem. |
| Sharp-Tooth Rat | 1 | regular | Beast | Rat | — | Rat | Forslag |
| Shimmer-Skin Toad | 1 | regular | Amphibian | Toad | — | Toad | Forslag |
| Silent Row-Warden | 1 | regular | Humanoid | — | — | Silent Row-Warden | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Silken Larva | 1 | regular | Arthropod | — | — | Insect | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Silt-Sucker Lamprey | 1 | regular | Fish | Lamprey | — | Lamprey | Forslag. Lamprey er ikke en ål; navnet og den leech-lignende beskrivelse understøtter særskilt art. |
| Silver-Dappled Stag | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Silver-Dust Wisp | 1 | regular | Spirit | Wisp | — | Silver-Dust Wisp | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Wisp. |
| Silver-Gaze Owl | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Silver-Horn Hart captive | 1 | regular | Beast | Deer | — | Deer | Forslag |
| Silver-Pelt Stalker | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Silver-Tail Marmot | 1 | regular | Beast | Marmot | — | Marmot | Forslag |
| Silverback Stalker | 1 | rare | Beast | Wolf | — | Wolf | Forslag |
| Siren of the Peaks | 1 | regular | Elemental | Air Elemental | — | Siren of the Peaks | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Sister Veyra, the Drowned Saint | 1 | boss | Humanoid | — | — | Sister Veyra, the Drowned Saint | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Healer og historie er kendt; race og undead-status ikke sikre. |
| Skeldrath, the Shattered Peak | 1 | boss | Elemental | Earth Elemental | — | Skeldrath, the Shattered Peak | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Bjerget selv bevæger sig; naturform, ikke en bygget maskine. |
| Skerry Scavenger | 1 | regular | Humanoid | — | — | Skerry Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Skerry Snow-Hunter | 1 | regular | Humanoid | — | — | Skerry Snow-Hunter | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Slate-Wing Raptor | 1 | regular | Bird | — | — | Raptor | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rovfugl er bekræftet, men ingen mere præcis art; Raptor er et midlertidigt samlenavn, ikke en endelig Familiarity-art. |
| Slate-Wing RaptorCode | 1 | regular | Bird | Eagle | — | Eagle | Forslag |
| Snarling Stray | 1 | regular | Beast | Hound | — | Hound | Forslag |
| Snow-Grizzly | 1 | regular | Beast | Bear | — | Bear | Forslag |
| Snow-Leopard of the Glass-Step | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Sodden Drowner | 1 | regular | Undead | Zombie | — | Sodden Drowner | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Zombie. |
| Sodden Ghoul | 1 | regular | Undead | Zombie | — | Sodden Ghoul | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Zombie. |
| Solenne, the Last Lamplighter | 1 | boss | Spirit | Ghost | — | Solenne, the Last Lamplighter | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Translucent kvinde med stjålet lys; spektral fortolkning foreslået. |
| Soot-Feather Crane | 1 | regular | Bird | Crane | — | Crane | Forslag |
| Soot-Feathered Crow | 1 | regular | Bird | Crow | — | Crow | Forslag |
| Speckled Badger | 1 | regular | Beast | Badger | — | Badger | Forslag |
| Stair-Runner Thug | 1 | regular | Humanoid | — | — | Stair-Runner Thug | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Star-Bound Thespian | 1 | rare | Humanoid | — | — | Star-Bound Thespian | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Performer er rolle; art og levende/spektral oprindelse afklares. |
| Static Lynx | 1 | regular | Beast | Cat | — | Cat | Forslag. Fælles Cat-art; pels, miljø og magiske særtræk opretter ikke en variant i denne revision. |
| Steppe Scavenger | 1 | regular | Humanoid | — | — | Steppe Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Steppe Scavenger | 1 | regular | Humanoid | — | — | Steppe Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Steppe Scythe-Claw | 1 | regular | Arthropod | — | — | Insect | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Insekt bekræftet, men art ikke beskrevet. Larve/sværm/livsstadie må ikke skabe egen Familiarity-art. |
| Steppe Sky-Slider | 1 | regular | Reptile | Snake | — | Feathered Snake | Forslag. Fjer og svævebevægelse er en konkret anatomisk forskel, ikke et områdesuffiks; fælles Snake-art, ingen separat Familiarity. |
| Steppe Strider | 1 | regular | Humanoid | — | — | Steppe Strider | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Steppe-Watcher Nomad | 1 | regular | Bird | — | — | Bird | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Fugl bekræftet, præcis art mangler. Bird er midlertidigt visningsforslag, ikke en ny art. |
| Stillpoint Sentry | 1 | regular | Humanoid | — | — | Stillpoint Sentry | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Stilt-Walker Heron | 1 | regular | Bird | Heron | — | Heron | Forslag |
| Stone-Reader Elder | 1 | regular | Humanoid | — | — | Stone-Reader Elder | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Stray Bull | 1 | regular | Beast | Cattle | — | Bull | Forslag. Samme Cattle-art som Ox; køn skaber ikke separat Familiarity. |
| Sulfur-Back Tanker | 1 | regular | Arthropod | Beetle | — | Beetle | Forslag |
| Sun-Basker Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Sun-Basking Skink | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Swift-Strike Viper | 1 | regular | Reptile | Snake | — | Snake | Forslag |
| The Bell-Shell Matriarch | 1 | boss | Arthropod | Crab | — | The Bell-Shell Matriarch | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Crustacean beskrevet; Crab foreslået, ikke Turtle. |
| The Great White Hart | 1 | rare | Beast | Deer | — | The Great White Hart | Bevar særnavn; forslag. Legendarisk individuelt tilnavn bevares, selv om rank er rare; samme Deer-art. |
| The Hollowroot Warden | 1 | boss | Plant | Treant | — | The Hollowroot Warden | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Rod-/trækrop med gammel maske; Treant foreslået, ikke Humanoid Soldier. |
| The Kings Treasurer | 1 | regular | — | — | — | The Kings Treasurer | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Tom beskrivelse; bevar særlig titel. |
| The Mirelight Devourer | 1 | boss | — | — | — | The Mirelight Devourer | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Vandlevende rovdyr med lyslokkemad; hverken fisk eller padde kan fastslås. |
| The Penitent King | 1 | boss | — | — | — | The Penitent King | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Tom beskrivelse; hverken titel eller humanoid-markør er nok. |
| The Rot-King of Hollow-Rib | 1 | boss | Undead | Giant | — | The Rot-King of Hollow-Rib | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Udød giant står udtrykkeligt i beskrivelsen; Giant er grundidentitet, ikke rank. |
| Thicket Kobold Scout | 1 | regular | Humanoid | Kobold | — | Thicket Kobold Scout | Forslag. Kobold, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Thicket Prowler | 1 | regular | Humanoid | — | — | Thicket Prowler | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Sentry | 1 | regular | Humanoid | — | — | Thicket Sentry | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Sharpshooter | 1 | regular | Humanoid | — | — | Thicket Sharpshooter | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Trapper | 1 | regular | Humanoid | — | — | Thicket Trapper | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Thicket Wolf | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Thorn-Knit Blightgateman | 1 | regular | Plant | Vine | — | Thorn-Knit Blightgateman | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Vine. |
| Thorn-Stalker Widow | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Thorn-Wall Constrictor | 1 | regular | Plant | Vine | — | Thorn-Wall Constrictor | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Vine. |
| Threshold Sentinel | 1 | regular | — | — | — | Threshold Sentinel | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Røg-/silkeskikkelse, ingen bekræftet art. |
| Thrum the Stone-King | 1 | boss | Humanoid | Troll | — | Thrum the Stone-King | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Troll udtrykkeligt beskrevet. |
| Tidal Scribe | 1 | regular | Humanoid | — | — | Tidal Scribe | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Tide-Hunter Moray | 1 | rare | Fish | Eel | — | Eel | Forslag |
| Toll-Keeper Thug | 1 | regular | Humanoid | — | — | Toll-Keeper Thug | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Trench-Digger Badger | 1 | regular | Beast | Badger | — | Badger | Forslag |
| Tunnel Champion | 1 | rare | Humanoid | Goblin | — | Tunnel Goblin Champion | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Twilight Owl | 1 | regular | Bird | Owl | — | Owl | Forslag. Owl som grundart; den spektrale Glass-Feather Owl kræver senere miljøreview, ikke automatisk ny art. |
| Tyz'Balabalaax, the Black Wyrm | 1 | boss | Dragon | Dragon | — | Tyz'Balabalaax, the Black Wyrm | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Black dragon udtrykkeligt beskrevet. |
| Undercrag Miner | 1 | regular | Humanoid | Goblin | — | Undercrag Goblin Miner | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Undercrag Smith | 1 | regular | Humanoid | Goblin | — | Undercrag Goblin Smith | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Undercrag Wolf-Handler | 1 | regular | Humanoid | Goblin | — | Undercrag Goblin Wolf-Handler | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Unmade Singularity | 1 | regular | Aberration | — | — | Unmade Singularity | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Særlig entitetsidentitet bevares; raw unmaking energy, ikke nok til bestemt art. |
| Vaeroth, the Sleeping Hoard | 1 | boss | Dragon | Dragon | — | Vaeroth, the Sleeping Hoard | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Skæl, vinger og hoard understøtter Dragon. |
| Vanguard of the Nightfall | 1 | rare | Humanoid | Elf | — | Nightfall Dark Elf Vanguard | Forslag. Elf, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Varkhul, the Ashen Headsman | 1 | boss | Humanoid | — | — | Varkhul, the Ashen Headsman | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Executioner med rustning; ingen sikker race. |
| Varneth Historian | 1 | regular | Humanoid | — | — | Varneth Historian | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Vault Shadow-Stalker | 1 | regular | — | — | — | Vault Shadow-Stalker | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Skygge på loftet; humanoid-markør er ikke artsbevis. |
| Vel’kaar, the Unbound Executioner | 1 | boss | Spirit | Wraith | — | Vel’kaar, the Unbound Executioner | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Fleshless, drivende skikkelse; Wraith er foreløbig fortolkning. |
| Verbalis Warbler | 1 | regular | Bird | Warbler | — | Warbler | Forslag |
| Verge Ember-Fox | 1 | regular | Beast | Fox | — | Fox | Forslag |
| Verge Scavenger | 1 | regular | Humanoid | — | — | Verge Scavenger | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Verge Timberwolf | 2 | regular | Beast | Wolf | — | Wolf | Forslag |
| Veteran of the Salt-Guard | 1 | rare | Humanoid | — | — | Veteran of the Salt-Guard | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Vile-Vine Creeper Savage | 1 | regular | Plant | Vine | — | Vile-Vine Creeper Savage | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Vine. |
| Void-Slasher Hound | 1 | regular | Beast | Hound | — | Hound | Forslag |
| Void-Stitched Weaver | 1 | regular | Arthropod | Spider | — | Spider | Forslag |
| Votive Caretaker | 1 | regular | Humanoid | — | — | Votive Caretaker | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wailing Grass-Wraith | 1 | regular | Elemental | Air Elemental | — | Wailing Grass-Wraith | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Wall-Grip Creeper | 1 | regular | Plant | Vine | — | Wall-Grip Creeper | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Vine. |
| Wandering Ascetic | 1 | regular | Humanoid | — | — | Wandering Ascetic | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wandering Ash-Priest | 1 | regular | Humanoid | — | — | Wandering Ash-Priest | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Warren Sentry | 1 | regular | Humanoid | Goblin | — | Warren Goblin Sentry | Forslag. Goblin, tilhørsforhold/sted og rolle bevares i visningsnavnet. Rollen fragmenterer ikke den fælles Species-identitet. |
| Waste-Spitter Frill-Lizard | 1 | regular | Reptile | Lizard | — | Lizard | Forslag |
| Wastes Coyote | 1 | regular | Beast | Coyote | — | Coyote | Forslag |
| Wastes Drifter | 1 | regular | Humanoid | — | — | Wastes Drifter | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wastes LookoutLocal Bandits | 1 | regular | Humanoid | — | — | Wastes LookoutLocal Bandits | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wayfaring Scholar | 1 | regular | Humanoid | — | — | Wayfaring Scholar | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Waylaid Deserter | 1 | regular | Humanoid | — | — | Waylaid Deserter | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Waylaid Scoundrel | 1 | regular | Humanoid | — | — | Waylaid Scoundrel | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Weary Pilgrim | 1 | regular | Humanoid | — | — | Weary Pilgrim | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Weaver-in-the-Wind | 1 | regular | Spirit | Ghost | — | Weaver-in-the-Wind | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Web-Cloaked Ravager | 1 | regular | Beast | Wolf | — | Wolf | Forslag |
| Weeping Apparition | 1 | rare | Spirit | Ghost | — | Weeping Apparition | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Ghost. |
| Whispering Midge Swarm | 1 | regular | Arthropod | Midge | — | Midge Swarm | Forslag. En sværm er en visnings-/mødeform; grundarten er Midge, ikke Swarm. |
| Whispering Outcast | 1 | regular | Humanoid | — | — | Whispering Outcast | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Whispering Stalker | 1 | regular | Elemental | Air Elemental | — | Whispering Stalker | Bevar særligt udtryk. Det meningsfulde fysiske, magiske eller sociale udtryk bevares uden at oprette en ny Species eller Variant. Grundidentiteten er Air Elemental. |
| Wind-Sear Hermit | 1 | regular | Humanoid | — | — | Wind-Sear Hermit | Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Rolle er visningsnavn, ikke Species. Humanoid-grundform er foreslået; race/art fremgår ikke sikkert, så intet arts-ID foreslås endnu. |
| Wooly Hill-Grazer | 1 | regular | Beast | — | — | Wooly Hill-Grazer | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Stor græsæder; ikke nok til Goat/Sheep. |
| Yrsa Rimefeather, the Gale-Huntress | 1 | boss | Humanoid | — | — | Yrsa Rimefeather, the Gale-Huntress | Bevar navn; Species ikke fastlagt. Species efterlades tom indtil en senere område-/loregennemgang. Der oprettes ikke et kunstigt Unknown-/Afklares-arts-ID. Hele individuelle navn bevares. Navngiven huntress; race ikke angivet. |
| Zhar’gorath, the Chain of Cinders | 1 | boss | Elemental | Fire Elemental | — | Zhar’gorath, the Chain of Cinders | Bevar navn; identitet foreslået. Hele individuelle navn bevares. Levende ild og skygge; demon er muligt, men ikke fastslået. |
| ZZ_COMBAT2_TEST_BOSS_SENTINEL | 1 | boss | — | — | — | ZZ_COMBAT2_TEST_BOSS_SENTINEL | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_EQUAL_AGGRESSOR | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_EQUAL_AGGRESSOR | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_HIGH_BRUTE | 1 | rare | — | — | — | ZZ_COMBAT2_TEST_HIGH_BRUTE | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_HIGH_SKIRMISHER | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_HIGH_SKIRMISHER | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_LOW_AGGRESSOR | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_LOW_AGGRESSOR | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
| ZZ_COMBAT2_TEST_LOW_PASSIVE | 1 | regular | — | — | — | ZZ_COMBAT2_TEST_LOW_PASSIVE | Test; uændret. Testfixture helt uændret; ikke en verdensfamilie/art. |
