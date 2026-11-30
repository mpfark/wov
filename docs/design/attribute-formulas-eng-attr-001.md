# ENG-ATTR-001 — Attributes i stedet for modifiers (fase 1: formeltabel)

Status: **godkendt af Mik 2026-11-30, implementeret i kildekoden; kampserveren er ikke udrullet endnu.**

Princip: hvert modifier-led `k × floor((A−10)/2)` bliver `k/2 × (A−10)`, og afrunding flyttes til sidst i formlen. Ved lige attributes giver det præcis samme tal som i dag; ved ulige attributes (13, 15, 17 …) tæller det halve point nu med, så skaleringen bliver jævn i stedet for trinvis.

Tal i tabellen er kun attribute-leddets bidrag.


## Max HP (CON)
- I dag: `base + 2×mod(CON) + 5×(lvl−1)`
- Nyt: `base + (CON−10) + 5×(lvl−1)`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -2 | 0 | 2 | 4 | 8 | 14 | 20 |
| Nyt | -2 | 0 | 3 | 4 | 8 | 14 | 20 |

## Max CP (INT,WIS)
- I dag: `30 + 3×(lvl−1) + 3×(max0 mod INT + mod WIS)`
- Nyt: `30 + 3×(lvl−1) + 1,5×(max0(INT−10)+max0(WIS−10)), rundet ned`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 3 | 6 | 12 | 21 | 30 |
| Nyt | 0 | 0 | 4 | 6 | 12 | 21 | 30 |

## Max MP (DEX)
- I dag: `100 + 10×max0 mod(DEX) + 2×(lvl−1)`
- Nyt: `100 + 5×max0(DEX−10) + 2×(lvl−1)`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 10 | 20 | 40 | 70 | 100 |
| Nyt | 0 | 0 | 15 | 20 | 40 | 70 | 100 |

## AC (DEX)
- I dag: `classAC + mod(DEX)`
- Nyt: `classAC + (DEX−10)/2, rundet ned`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -1 | 0 | 1 | 2 | 4 | 7 | 10 |
| Nyt | -1 | 0 | 1 | 2 | 4 | 7 | 10 |

## Våbenskade (STR)
- I dag: `1dX + mod(STR)`
- Nyt: `1dX + (STR−10)/2, rundet ned`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -1 | 0 | 1 | 2 | 4 | 7 | 10 |
| Nyt | -1 | 0 | 1 | 2 | 4 | 7 | 10 |

## INT træfbonus
- I dag: `min(5, √mod)`
- Nyt: `min(5, √((INT−10)/2))`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 1 | 1 | 2 | 2 | 3 |
| Nyt | 0 | 0 | 1 | 1 | 2 | 2 | 3 |

## DEX crit
- I dag: `min(4, √mod)`
- Nyt: `min(4, √((DEX−10)/2))`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0 | 0 | 1 | 1 | 2 | 2 | 3 |
| Nyt | 0 | 0 | 1 | 1 | 2 | 2 | 3 |

## WIS anti-crit %
- I dag: `min(15, 3×√mod)`
- Nyt: `min(15, 3×√((WIS−10)/2))`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 0.0 | 0.0 | 3.0 | 4.2 | 6.0 | 7.9 | 9.5 |
| Nyt | 0.0 | 0.0 | 3.7 | 4.2 | 6.0 | 7.9 | 9.5 |

## Shield block % (DEX)
- I dag: `5 + 4,5×√max0 mod`
- Nyt: `5 + 4,5×√max0((DEX−10)/2)`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 5.0 | 5.0 | 9.5 | 11.4 | 14.0 | 16.9 | 19.2 |
| Nyt | 5.0 | 5.0 | 10.5 | 11.4 | 14.0 | 16.9 | 19.2 |

## CHA salgspris %
- I dag: `50 + 3×√mod, max 80`
- Nyt: `50 + 3×√((CHA−10)/2), max 80`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 50.0 | 50.0 | 53.0 | 54.2 | 56.0 | 57.9 | 59.5 |
| Nyt | 50.0 | 50.0 | 53.7 | 54.2 | 56.0 | 57.9 | 59.5 |

## Bæreevne (STR)
- I dag: `max(10, 12 + mod)`
- Nyt: `max(10, 12 + (STR−10)/2 rundet ned)`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | 11 | 12 | 13 | 14 | 16 | 19 | 22 |
| Nyt | 11 | 12 | 13 | 14 | 16 | 19 | 22 |

## Ability-stat-led (fx 2×INT)
- I dag: `2×mod(INT)`
- Nyt: `1×(INT−10), rundet til sidst`

| Attribute | 8 | 10 | 13 | 14 | 18 | 24 | 30 |
|---|---|---|---|---|---|---|---|
| I dag | -2 | 0 | 2 | 4 | 8 | 14 | 20 |
| Nyt | -2 | 0 | 3 | 4 | 8 | 14 | 20 |

## Øvrige led med samme regel
Shield block-mængde (STR), Shield Wall (WIS/CON), CHA købsrabat og guldbonus, STR-skadegulv, MP-regen (DEX), creature-skade (STR) og alle stat-led i base/class abilities følger samme princip: `(A−10)/2` uden afrunding undervejs.

## Konsekvens
- Lige attributes: ingen ændring i balance.
- Ulige attributes: lidt stærkere (det halve point tæller). Max HP, CP og MP stiger fx med 1–5 ved ulige værdier.
- Ability-formler skrives om i databasen, så editoren viser fx `INT × 1` i stedet for `2 × INT-modifier`.
