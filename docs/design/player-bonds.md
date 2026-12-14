# Player Bonds — stage 4 proposal (draft, not approved)

Owner direction: Mik 2026-12-14. Status: proposal for review; no schema, engine or Cloud change before approval.

## Owner direction (binding)
- Permanent, mutual relationship between exactly two characters.
- Progress is earned through meaningful shared activity.
- CHA changes progress speed, never the maximum strength.
- An established bond emits a small aura for the whole party, not only the pair.
- Aura active only when both bonded characters are alive, in the same party and on the same node.
- Every party member on that node benefits, including new players without bonds.
- Only the strongest active bond sets the aura; bonds never stack.
- Original idea: three tiers giving +1/+2/+3 to all attributes; values and thresholds still open.
- Guard against self-reinforcing progression through aura WIS/CHA.
- Principle: you do not just get stronger by playing together; you get better at playing together, and the whole group benefits.

## Proposed rules
1. **Earning.** Bond progress comes only from accepted reward claims (the existing exactly-once victory transaction), awarded to every pair of party members that both participated, were alive and on the node. No timer, no client writer, no heartbeat change (same authority as Familiarity).
2. **Meaningful activity.** Progress per victory scales with creature level relative to the pair (trivial kills give nothing, like the XP penalty floor), with a per-pair daily cap so bonds reward time together, not farming.
3. **CHA speed.** Rate multiplier `1 + max(CHA,0) / (max(CHA,0) + 50)` using the lower of the pair's base CHA, mirroring WIS learning. Thresholds are identical for everyone, so maximum strength is unaffected.
4. **No feedback loops.** Bond progress, Creature Familiarity learning and any other progression formula read base attributes without the aura. The aura only affects combat and resources.
5. **Tiers and aura (proposal).** Three tiers; aura `+1 / +2 / +3` to all six attributes is kept as a starting point, to be checked against ENG-ATTR-003: +3 all attributes on L1 characters with raw attributes around 8–16 is roughly 20–35 %, too strong early. Alternative: tier 1 +1, tier 2 +1 and +1 to the class primary, tier 3 +2. Balance tables come before approval.
6. **Display.** Party panel shows the active aura and which bond provides it; each character sees their own bonds and progress. No emoji.
7. **Lifecycle.** Bonds are permanent; deleting a character removes its bonds. No dissolving or transferring.

## Open decisions for Mik
- Aura values: the original +1/+2/+3 or the gentler variant.
- Thresholds: proposal of roughly 2 weeks / 2 months / 6 months of regular play together for tiers 1/2/3.
- Daily cap per pair: yes or no.
- Whether the aura also covers resources (HP/CP/MP), or attributes only through their existing formulas.

## Technical outline (after approval)
- New engine rule module for bond rate, tier and aura (pure TypeScript, tests).
- Storage: pair table with normalized character ordering and progress, written only inside the accepted reward claim.
- The aura is computed by the engine from the party/node/alive state at each round; it is never stored as a buff.
- Golden master and edge mirror updated; SQL goes through the normal handoff with separate approval.
