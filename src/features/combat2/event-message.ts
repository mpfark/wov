import inventory from '@/shared/combat/inventory/active-abilities.json';
import type { Combat2SafeEvent } from './delivery';

/** Labels only: no evaluator, orchestration, mutable configuration or IO. */
export function combat2AbilityLabel(key: unknown, classKey?: string): string {
  if (typeof key !== 'string' || !/^[a-z][a-z0-9_]{0,63}$/.test(key)) return 'Effect';
  const matches = inventory.abilities.filter(row =>
    (row.abilityKey === key || row.classAbilityKey === key) && (!classKey || row.classKey === classKey));
  const labels = new Set(matches.map(row => row.label).filter(Boolean));
  if (labels.size === 1) return [...labels][0];
  return key.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}

export interface MessageContext { characterId: string; classKey?: string; stanceActivated?: boolean }

/** Pure display-only projection. Null omits a row, never its delivery cursor. */
export function formatCombat2Event(event: Combat2SafeEvent, context: MessageContext): string | null {
  if (event.kind === 'pending_event') return null;
  const own = event.actor?.type === 'character' && event.actor.id === context.characterId;
  const ownTarget = event.target?.type === 'character' && event.target.id === context.characterId;
  const subject = own ? 'You' : event.actor?.name || (event.actor?.type === 'creature' ? 'The creature' : 'Someone');
  const target = ownTarget ? 'you' : event.target?.name || (event.target?.type === 'character' ? 'the character' : 'the creature');
  const label = combat2AbilityLabel(event.abilityKey ?? event.meta?.effectType, own ? context.classKey : undefined);
  const action = event.meta?.basicAttack === true ? subject
    : event.abilityKey ? (own ? `Your ${label}` : event.actor ? `${subject}'s ${label}` : label)
    : !event.actor && event.kind === 'effect_pulse' ? 'An effect' : subject;
  const amount = typeof event.amount === 'number' && Number.isFinite(event.amount) ? event.amount : null;
  const healingMagnitude = amount === null ? null : Math.abs(amount);
  const meta = event.meta ?? {};
  const verb = (singular: string, plural: string) => own ? plural : singular;
  const positive = (key: string) => typeof meta[key] === 'number' && Number.isFinite(meta[key]) && (meta[key] as number) > 0;
  const details = [['outgoingReduced', 'prevented by outgoing-damage reduction'], ['percentMitigated', 'prevented by percentage mitigation'], ['flatMitigated', 'prevented by flat mitigation'],
    ['blocked', 'blocked'], ['absorbed', 'absorbed'], ['critSoftened', 'critical bonus reduced']]
    .filter(([key]) => positive(key)).map(([key, text]) => `${meta[key]} ${text}`);
  const damage = () => `${action} ${!event.abilityKey && own ? 'deal' : 'deals'} ${amount === null ? 'damage' : amount === 0 ? 'no damage' : `${amount} damage`} to ${target}${details.length ? ` (${details.join('; ')})` : ''}.`;
  switch (event.kind) {
    case 'attack': case 'creature_attack':
      if (event.hitQuality === 'miss' || event.outcomeReason === 'missed' || event.outcomeReason === 'critical_miss') {
        const wasted = typeof meta.stacksConsumed === 'number'
          ? `; ${meta.stacksConsumed} ${String(meta.stackNoun ?? 'stack')} stack${meta.stacksConsumed === 1 ? '' : 's'} consumed`
          : '';
        return `${action} ${!event.abilityKey && own ? 'miss' : 'misses'} ${target}${event.outcomeReason === 'critical_miss' ? ' (critical miss)' : ''}${wasted}.`;
      }
      if (typeof meta.stacksConsumed === 'number') {
        const noun = String(meta.stackNoun ?? 'stack');
        return `${action} consumes ${meta.stacksConsumed} ${noun} stack${meta.stacksConsumed === 1 ? '' : 's'} and deals ${amount ?? 0} damage to ${target}.`;
      }
      return event.kind === 'creature_attack' && event.hitQuality === 'glancing'
        ? `${action} grazes ${target} for ${amount ?? 0} damage${details.length ? ` (${details.join('; ')})` : ''}.`
        : damage();
    case 'orb_attack':
      return event.hitQuality === 'miss'
        ? `An orb from ${label} misses ${target}.`
        : `An orb from ${label} strikes ${target} for ${amount ?? 0} damage.`;
    case 'stack_applied': {
      const stacks = typeof meta.stacks === 'number' ? meta.stacks : amount;
      const noun = String(meta.stackNoun ?? 'effect');
      return `${subject} ${verb('applies', 'apply')} ${label} to ${target}${stacks === null ? ''
        : ` (${stacks} ${noun} stack${stacks === 1 ? '' : 's'})`}.`;
    }
    case 'attack_evaded':
      return ownTarget ? `You evade ${subject} with ${label}.` : `${target} evades ${subject} with ${label}.`;
    case 'absorb':
      return `${label} absorbs ${amount ?? 0} damage for ${target}${meta.depleted === true ? ' and is depleted' : ` (${Number(meta.remaining ?? 0)} remaining)`}.`;
    case 'effect_pulse':
      return meta.healing === true
        ? `${action} restores ${healingMagnitude === null ? 'health' : `${healingMagnitude} HP`} to ${target}.`
        : damage();
    case 'party_restore': {
      const hp = Number(meta.hpApplied ?? amount ?? 0);
      const cp = Number(meta.cpApplied ?? 0);
      const waste = Number(meta.hpWasted ?? 0) + Number(meta.cpWasted ?? 0);
      return `${action} restores ${hp} HP${cp > 0 ? ` and ${cp} CP` : ''} to ${target}${waste > 0 ? ` (${waste} capped)` : ''}.`;
    }
    case 'consecrate_heal':
      return `${action} restores ${amount ?? 0} HP to ${target}${positive('wasted') ? ` (${meta.wasted} overheal)` : ''}.`;
    case 'consecrate_pulse':
      return `${action} deals ${amount ?? 0} holy damage to ${target}.`;
    case 'hp_transfer':
      return `${subject} ${verb('transfers', 'transfer')} ${Number(meta.removedFromCaster ?? 0)} HP with ${label}, restoring ${amount ?? 0} HP to ${target}${positive('wasted') ? ` (${meta.wasted} capped)` : ''}.`;
    case 'heal':
      return `${subject} ${verb('uses', 'use')} ${label}${event.target ? ` on ${own && ownTarget ? 'yourself' : target}` : ''}${healingMagnitude === null ? '' : ` (up to ${healingMagnitude} healing)`}.`;
    case 'dot_applied': case 'debuff_applied':
      return `${subject} ${verb('applies', 'apply')} ${label} to ${target}.`;
    case 'status_applied': {
      const status = combat2AbilityLabel(meta.status);
      return `${action} applies ${status} to ${target}.`;
    }
    case 'status_missed': {
      const status = combat2AbilityLabel(meta.status);
      return `${action} does not apply ${status} to ${target}.`;
    }
    case 'effect_invalidated':
      return `${combat2AbilityLabel(meta.effectType)} ends because its target is no longer valid.`;
    case 'stance_activated':
      return `${subject} ${verb('activates', 'activate')} ${label}${amount === null ? '' : `, reserving ${amount} CP`}.`;
    case 'stance_dropped': return `${subject} ${verb('drops', 'drop')} ${label}.`;
    case 'buff_applied':
      if (context.stanceActivated) return null;
      return `${subject} ${verb('uses', 'use')} ${label}.`;
    case 'effect_expired':
      // Expiry/pulse records may lack source identity. Never assume they are yours.
      return `${event.actor ? action : label} expires.`;
    case 'fighter_fled': return `${subject} ${verb('flees', 'flee')}.`;
    case 'fighter_moved': return `${subject} ${verb('escapes', 'escape')} to the chosen destination.`;
    case 'fighter_exit_failed': return `${subject} ${verb('cannot', 'cannot')} flee${event.outcomeReason === 'dead' ? ': defeated before escape' : ''}.`;
    case 'action_rejected': {
      const reasons: Record<string, string> = { insufficient_cp: 'not enough CP', no_target: 'no valid target',
        target_dead: 'target is dead', not_present_or_dead: 'not present or defeated',
        stance_already_active: 'stance already active', unknown_ability: 'unsupported ability',
        ability_unavailable: 'this ability is not yet available in Combat2', requires_shield: 'a shield is required',
        invalid_ally_target: 'select one living party member in this encounter',
        unexpected_ally_target: 'this ability does not accept an ally target' };
      return `${label} refused: ${reasons[event.outcomeReason ?? ''] ?? 'action unavailable'}.`;
    }
    case 'character_died': return `${target === 'you' ? 'You are' : `${event.target?.name || subject} is`} defeated.`;
    case 'creature_died': return `${event.target?.name || subject} is defeated.`;
    case 'familiarity_rank_up': {
      if (!own) return null;
      if (typeof meta.text === 'string' && meta.text.trim()) return meta.text.trim();
      const rankLabel = typeof meta.rankLabel === 'string' ? meta.rankLabel : null;
      const scope = meta.familiarityScope === 'family' ? 'family' : meta.familiarityScope === 'species' ? 'species' : null;
      const knowledgeName = scope === 'family' ? meta.familyName : meta.speciesName;
      if (!rankLabel || !scope || typeof knowledgeName !== 'string' || !knowledgeName.trim()) return null;
      return `Your familiarity with ${knowledgeName} rises to ${rankLabel}.`;
    }
    case 'xp_reward': return `${subject} ${verb('gains', 'gain')} ${amount ?? 0} experience.`;
    case 'gold_reward': return `${subject} ${verb('loots', 'loot')} ${amount ?? 0} gold.`;
    case 'salvage_reward': return own && amount !== null && amount > 0 ? `You gain ${amount} salvage.` : null;
    case 'renown_reward': return `${subject} ${verb('gains', 'gain')} ${amount ?? 0} renown.`;
    case 'loot_drop': return `Loot drops from ${event.target?.name || 'the creature'}.`;
    case 'loot_result':
      if (event.outcomeReason === 'no_drop' || event.outcomeReason === 'no_eligible_item') return `No item drops from ${event.target?.name || 'the creature'}.`;
      if (event.outcomeReason === 'unique_rejected') return `A unique drop was withheld by the authoritative loot boundary.`;
      return null;
    case 'item_proc_heal':
      return typeof meta.text === 'string' && meta.text.trim() ? meta.text.trim() : `Your equipped item restores ${amount ?? 0} HP.`;
    case 'item_proc_damage':
      return typeof meta.text === 'string' && meta.text.trim() ? meta.text.trim() : `Your equipped item deals ${amount ?? 0} damage to ${target}.`;
    // Ordinary wear is shown once on the affected equipment slot instead of
    // adding another routine log line. A break remains important enough to log.
    case 'durability_lost': return null;
    case 'equipment_broken': return `Your equipped ${String(meta.slot ?? 'item').replaceAll('_', ' ')} breaks.`;
    case 'boss_cast_evaded': return event.outcomeReason === 'no_target'
      ? `${action} lands on empty ground.` : `${action} is evaded.`;
    case 'boss_telegraph': return `${subject} begins preparing ${label}.`;
    // Unknown/internal rows remain cursor-bearing delivery evidence but have no
    // invented player-facing combat meaning.
    default: return null;
  }
}

/** The parser has no flee command. Do not echo unhandled input as combat success. */
export function combat2FleeCommandRefusal(owned: boolean, text: string): string | null {
  return owned && /^\/?flee(?:\s+.*)?$/i.test(text.trim())
    ? 'Command refused: flee is unavailable in this controlled Combat2 session. No flee request was sent.' : null;
}
