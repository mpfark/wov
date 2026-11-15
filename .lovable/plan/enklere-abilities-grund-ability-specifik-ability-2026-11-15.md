# Enklere abilities: Grund-ability + specifik ability

## Maal
To tydelige trin, samme matematik som i dag:

```text
Grund-ability (fx Spell Attack)        Specifik ability (fx Frostbolt / Fireball)
- hvad den goer (skade, heal, skjold)  - navn, tekst, skadetype, klasse
- formel: base + stat x faktor + level - hvilken stat (INT, WIS ...)
- CP-pris, varighed                    - skalering (fx 1.2 = 20 % staerkere)
                                       - valgfri proc (Ignite, Poison, Bleed ...) + chance
```

## Hvad aendres for dig
1. **Grund-ability editor** viser kun 4-6 felter i almindeligt sprog: Base, Stat-faktor, Level-faktor, CP-pris, Varighed (hvis relevant), Maal (fjende/allieret/selv). Den avancerede formel-bygger flyttes bag "Avanceret".
2. **Specifik ability editor** viser kun: Navn, Beskrivelse, Kampteskt, Skadetype, Stat, Skalering (en enkelt skyder/tal), Proc (dropdown + chance %). Ingen formler her.
3. **Live preview**: "Ved level 10 med INT 14: 18-22 skade" for baade grund og specifik, saa man kan se effekten af skaleringen med det samme.
4. **"Ny ability fra grund"**: vaelg Spell Attack, giv navn, vaelg stat, faerdig. Felter forudfyldes.
5. Fireball og Frostbolt bruger den samme grundformel; kun deres skalering, stat, skadetype og proc er forskellige.

## Hvad der IKKE aendres
- Kampens matematik og resultater. Eksisterende abilities giver praecis samme tal (golden-master testene skal staa groent).
- Mekanikkerne i koden (spell_attack, weapon_attack, heal osv.).

## Oprydning i data
I dag har hver specifik ability (fx Frostbolt, Smite) sin egen kopi af formlen, der bare gentager grundens. Kopierne fjernes, saa formlen kun findes paa grunden; skalering ligger kun paa den specifikke ability. Abilities hvor kopien faktisk afviger fra grunden bevares som "Avanceret tilsidesaettelse" og vises tydeligt, saa intet tal aendres i det stille.

## Teknisk sektion
- Ny simpel formel-form paa grund: `{ base, stat_mult, level_mult, soft_cap }` der kompileres til den eksisterende `AbilityCalc` i `compose-ability.ts` (og Edge-spejlet). Eksisterende `amount_calc` laeses stadig (legacy fallback).
- Specifik ability: `class_scale` omdoebes i UI til "Skalering"; `on_hit_effect` + `status_chance_pct` bliver "Proc".
- Data-migration (Drizzle, gennem normal godkendelse): saet `abilities.amount_calc/duration_calc/mechanic_calcs` til NULL hvor de er identiske med grundens (bortset fra stat-binding, som allerede ligger i `primary_attribute`). Afvigende raekker beholdes.
- Test: for hver eksisterende ability beregnes skade/heal foer og efter ved flere level/stat-kombinationer; skal vaere identisk. Golden master + edge-mirror test koeres.
- UI: `BaseAbilityEditor`, `ClassAbilityCreateDialog`, `AbilityConfigManager` forenkles; `CalcBuilder` bliver kun "Avanceret".
- Opdater game-engine spec og roadmap (ingen regelaendring, kun forfatter-model). Ingen publicering.
