import { creatureCondition } from './creature-condition';
import { Info, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Creature } from '@/features/creatures';
import { Combat2EffectPills } from '../Combat2EffectPills';
import { Combat2TelegraphIndicator } from '../Combat2TelegraphIndicator';
import { combat2CreatureLifeKey, type Combat2PresentationEffect, type Combat2PresentationTelegraph } from '../presentation';
import { shouldShowAttackControl } from '../attack-control';

interface Props {
  creatures: readonly Creature[];
  rosterActionable: boolean;
  playerAlive?: boolean;
  selectedTargetId?: string | null;
  activeTargetId?: string | null;
  engagedIds: readonly string[];
  pendingTargetId?: string | null;
  hpOverrides: Readonly<Record<string, number>>;
  effects?: Readonly<Record<string, readonly Combat2PresentationEffect[]>>;
  telegraphs?: Readonly<Record<string, Combat2PresentationTelegraph>>;
  tankByLife?: Readonly<Record<string, boolean>>;
  encounterTick: number;
  flashingIds?: ReadonlySet<string>;
  onSelectTarget?: (id: string) => void;
  onInspectCreature?: (id: string) => void;
  onAttack: (id: string) => void;
}

/** Roster authority and accepted projections only; no legacy debuff/cast inference. */
export function EngineCreatureRoster(props: Props) {
  return <div className="space-y-1" aria-label="Encounter creatures">
    {props.creatures.map(creature => {
      const life = combat2CreatureLifeKey(creature.id, creature.spawn_seq ?? 0);
      const hp = props.hpOverrides[creature.id] ?? creature.hp;
      const hpReady = props.rosterActionable || props.hpOverrides[creature.id] !== undefined;
      const living = creature.is_alive && hp > 0;
      const selected = props.selectedTargetId === creature.id;
      const engaged = props.engagedIds.includes(creature.id);
      const pending = props.pendingTargetId === creature.id;
      const active = props.activeTargetId === creature.id;
      const telegraph = props.telegraphs?.[life];
            const condition = creatureCondition(hp, creature.max_hp);
      // Selected target: gold edge. In the fight: orange edge. Aggression is shown by the background only.
      const border = selected ? 'border-2 border-primary/70' : engaged || active ? 'border-2 border-dwarvish/70' : 'border border-border';
      const bg = creature.is_aggressive ? 'bg-destructive/10' : 'bg-background/50';
      return <article key={life} aria-label={creature.name} data-engaged={engaged || undefined} data-aggressive={creature.is_aggressive || undefined} className={`relative min-w-0 rounded ${bg} px-2 py-1 ${border} ${props.flashingIds?.has(creature.id) ? 'motion-safe:animate-aggro-flash' : ''}`}>
          <button type="button" disabled={!living || !props.onSelectTarget} aria-pressed={selected}
            aria-label={`Target ${creature.name}`} onClick={() => props.onSelectTarget?.(creature.id)}
            className="absolute inset-0 rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default" />
        <div className="pointer-events-none relative flex items-center gap-1.5">
          <span className="flex h-6 min-w-0 shrink items-center gap-1.5 text-left">
            <span className="shrink-0 text-[10px] text-muted-foreground">L{creature.level}</span>
            <span className="min-w-0 truncate font-display text-xs">{creature.name}</span>
          </span>
          {props.onInspectCreature && <Button variant="ghost" size="icon" aria-label={`Inspect ${creature.name}`} title={`Inspect ${creature.name}`}
            onClick={() => props.onInspectCreature?.(creature.id)} className="pointer-events-auto h-6 w-6 shrink-0 p-0 text-muted-foreground">
            <Info className="h-3 w-3" />
          </Button>}
          <span className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
            <Combat2EffectPills effects={(props.effects?.[creature.id] ?? []).filter(effect => effect.kind !== 'autoattack')} />
          </span>
          {telegraph && <Combat2TelegraphIndicator telegraph={telegraph} encounterTick={props.encounterTick} />}
          <span aria-label={`${creature.name} HP`} className={`shrink-0 text-[10px] ${hpReady ? condition.tone : 'text-muted-foreground'}`}>
            {hpReady ? condition.label : <span role="status" aria-label={`Loading HP for ${creature.name}`}>Sizing up…</span>}
          </span>
          {shouldShowAttackControl({ authoritative: true, living, engaged, pending, legacyAvailable: false }) &&
            <Button size="icon" variant="destructive" aria-label="Attack" disabled={!props.rosterActionable || props.playerAlive === false || pending}
              title={props.rosterActionable ? 'Attack' : 'Confirming who stands here…'}
              onClick={() => { if (props.rosterActionable && living && props.playerAlive !== false) props.onAttack(creature.id); }}
              className={`pointer-events-auto h-6 w-6 shrink-0 p-0 ${pending ? 'opacity-50' : ''}`}><Swords className="h-3 w-3" /></Button>}
        </div>
      </article>;
    })}
  </div>;
}