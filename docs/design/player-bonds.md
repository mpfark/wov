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
- Owner confirmed 2026-12-14 10:18 UTC: ten levels; level N gives +N to all six attributes. Later levels must be very slow; exact thresholds remain open.
- No daily earning cap or calendar-time gate; progress depends on meaningful shared play.
- Attributes only, with no separate flat HP/CP/MP bonus. Existing attribute-derived resource effects require balance review.
- Guard against self-reinforcing progression through aura WIS/CHA.
- Principle: you do not just get stronger by playing together; you get better at playing together, and the whole group benefits.

## Proposed rules
1. **Earning.** Bond progress comes only from accepted reward claims (the existing exactly-once victory transaction), awarded to every pair of party members that both participated, were alive and on the node. No timer, no client writer, no heartbeat change (same authority as Familiarity).
2. **Meaningful activity.** Progress per victory scales with creature level relative to the pair (trivial kills give nothing, like the XP penalty floor), without a daily cap. Exact qualification and per-victory weights remain proposals, not approved rules.
3. **CHA speed.** Rate multiplier `1 + max(CHA,0) / (max(CHA,0) + 50)` using the lower of the pair's base CHA, mirroring WIS learning. Thresholds are identical for everyone, so maximum strength is unaffected.
4. **No feedback loops.** Bond progress, Creature Familiarity learning and any other progression formula read base attributes without the aura. The aura only affects combat and resources.
5. **Levels and aura (owner decision).** Ten bonus levels: level 1 gives +1 to each attribute, level 2 gives +2, through level 10 giving +10. Bonuses are the total aura, not accumulated per level. Only the strongest eligible bond applies. Progression thresholds must rise sharply for later levels; balance tables must assess low/high-level characters and new members receiving a veteran aura. No gentler alternative replaces the chosen values.
6. **Display.** Party panel shows the active aura and which bond provides it; each character sees their own bonds and progress. No emoji.
7. **Lifecycle.** Bonds are permanent; deleting a character removes its bonds. No dissolving or transferring.

## Remaining design work
- Propose ten increasingly steep cumulative progress thresholds using shared qualifying victories, not promised weeks/months or a daily cap.
- Compare +1 through +10 under ENG-ATTR-003, including class offense, DEX AC/crit, CON/INT/WIS resources and CHA economy. Attributes-only does not mean existing derived resource effects disappear.
- Resolve exact qualifying activities, victory weights and CHA input (the lower-pair curve above is a proposal).
- Verify the no-feedback-loop proposal for WIS/CHA without silently changing existing Familiarity rules.
- Keep permanent-pair lifecycle details as proposals until reviewed. No gameplay implementation or Cloud installation is authorized by these value decisions alone.

## Technical outline (after approval)
- New engine rule module for bond rate, tier and aura (pure TypeScript, tests).
- Storage: pair table with normalized character ordering and progress, written only inside the accepted reward claim.
- The aura is computed by the engine from the party/node/alive state at each round; it is never stored as a buff.
- Golden master and edge mirror updated; SQL goes through the normal handoff with separate approval.
