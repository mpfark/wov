# ENG-ATTR-002 — Formler med attributten direkte (fase 1: forslag til ny balance)

Status: **forslag, venter på Miks godkendelse. Intet i spillet er ændret.**

Princip: ingen formel omregner en attribut til bonus/modifier. Formlen ganger attributværdien direkte med en koefficient og runder én gang til sidst. Fordi INT 10 nu giver 10 i stedet for 0, er alle tal større; koefficienterne herunder er mit forslag til en ny balance fra bunden.

Tabellerne viser kun attribut-leddets bidrag.

## Max HP (CON)
- I dag: `base + 2×bonus(CON) + 5×(lvl−1)`
- Forslag: `base + CON + 5×(lvl−1)`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -2 | 0 | 3 | 4 | 8 | 14 | 20 |
| Forslag | 8 | 10 | 13 | 14 | 18 | 24 | 30 |

## Max CP (INT+WIS, vist for én attribut)
- I dag: `30 + 3×(lvl−1) + 3×bonus`
- Forslag: `30 + 3×(lvl−1) + INT + WIS`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 4 | 6 | 12 | 21 | 30 |
| Forslag | 8 | 10 | 13 | 14 | 18 | 24 | 30 |

## Max MP (DEX)
- I dag: `100 + 10×bonus(DEX) + 2×(lvl−1)`
- Forslag: `100 + 5×DEX + 2×(lvl−1)`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 15 | 20 | 40 | 70 | 100 |
| Forslag | 40 | 50 | 65 | 70 | 90 | 120 | 150 |

## AC (DEX)
- I dag: `classAC + bonus(DEX)`
- Forslag: `classAC + DEX ÷ 2, rundet ned`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -1 | 0 | 1 | 2 | 4 | 7 | 10 |
| Forslag | 4 | 5 | 6 | 7 | 9 | 12 | 15 |

## Våbenskade (STR)
- I dag: `1dX + bonus(STR)`
- Forslag: `1dX + STR ÷ 2, rundet ned`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -1 | 0 | 1 | 2 | 4 | 7 | 10 |
| Forslag | 4 | 5 | 6 | 7 | 9 | 12 | 15 |

## INT træfbonus
- I dag: `min(5, √bonus)`
- Forslag: `min(5, INT ÷ 5, rundet ned)`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 1 | 1 | 2 | 2 | 3 |
| Forslag | 1 | 2 | 2 | 2 | 3 | 4 | 5 |

## DEX crit-område
- I dag: `min(4, √bonus)`
- Forslag: `min(4, DEX ÷ 7, rundet ned)`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 1 | 1 | 2 | 2 | 3 |
| Forslag | 1 | 1 | 1 | 2 | 2 | 3 | 4 |

## WIS anti-crit %
- I dag: `min(15, 3×√bonus)`
- Forslag: `min(15, WIS ÷ 2)`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0.0 | 0.0 | 3.7 | 4.2 | 6.0 | 7.9 | 9.5 |
| Forslag | 4.0 | 5.0 | 6.5 | 7.0 | 9.0 | 12.0 | 15.0 |

## Shield block % (DEX)
- I dag: `5 + 4,5×√bonus`
- Forslag: `5 + DEX ÷ 2, max 25`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 5.0 | 5.0 | 10.5 | 11.4 | 14.0 | 16.9 | 19.2 |
| Forslag | 9.0 | 10.0 | 11.5 | 12.0 | 14.0 | 17.0 | 20.0 |

## CHA salgspris %
- I dag: `50 + 3×√bonus, max 80`
- Forslag: `40 + CHA, max 80`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 50.0 | 50.0 | 53.7 | 54.2 | 56.0 | 57.9 | 59.5 |
| Forslag | 48.0 | 50.0 | 53.0 | 54.0 | 58.0 | 64.0 | 70.0 |

## Bæreevne (STR)
- I dag: `max(10, 12 + bonus)`
- Forslag: `max(10, STR + 2)`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 11 | 12 | 13 | 14 | 16 | 19 | 22 |
| Forslag | 10 | 12 | 15 | 16 | 20 | 26 | 32 |

## Ability-stat-led (fx Fireball)
- I dag: `2 × bonus(INT)`
- Forslag: `0,5 × INT (koefficient pr. ability)`

| Attribut | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -2.0 | 0.0 | 3.0 | 4.0 | 8.0 | 14.0 | 20.0 |
| Forslag | 4.0 | 5.0 | 6.5 | 7.0 | 9.0 | 12.0 | 15.0 |

## Følgevirkninger, der skal balanceres med
- Væsner: deres træf, skade og HP følger samme regel, så de stiger på samme måde som spillerne (fx AC +5 ved DEX 10 modsvares af +5 til væsners træf).
- Alle abilities i databasen får nye koefficienter efter samme mønster (stat-led ganges med rå attribut).
- Eksisterende karakterers max HP/CP/MP genberegnes ved udrulning.
- Øvrige led (shield-mængde, Shield Wall, købsrabat, guldbonus, MP-regen, stances, procs) skrives som `k × attribut` med koefficienter, der giver samme forhold som tabellen.
