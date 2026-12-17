import { useCallback, useEffect, useRef, useState } from 'react';
import { useCombat2DeliverySession } from './useCombat2DeliverySession';
import { useCombat2EntrySession } from './useCombat2EntrySession';
import { useCombat2FleeSession } from './useCombat2FleeSession';
import { useCombat2IntentSession } from './useCombat2IntentSession';
import { useCombat2Presentation } from './useCombat2Presentation';
import { useCombat2RespawnSession } from './useCombat2RespawnSession';
import { deriveCombat2ActionReadiness } from './action-readiness';
import { combat2EquipmentDamageBetween, type Combat2EquipmentDamageFlash } from './equipment-damage';
import { notifyMaterialsChanged } from '@/features/inventory/hooks/useMaterials';
import { combat2MaterialRewardBetween } from './material-rewards';

export type { Combat2EquipmentDamageFlash } from './equipment-damage';

export interface Combat2ClientSessionProps {
  controlled?: boolean;
  inputLocked?: boolean;
  enabled: boolean;
  characterId: string | null;
  classKey?: string;
  nodeId: string | null;
  hasLivingCreatures: boolean | null;
  /** Current owner-read character HP covers reconnect without an encounter snapshot. */
  characterHp?: number;
  recoveryEnabled?: boolean;
  arenaNode?: boolean;
  departurePending?: boolean;
}

/** Shared client session: entry owns the identity consumed by delivery and intents. */
export function useCombat2ClientSession(props: Combat2ClientSessionProps) {
  const entry = useCombat2EntrySession(props);
  const enteredEncounterId = entry.status === 'entered' ? entry.encounterId : null;
  const enteredSessionKey = props.enabled && props.characterId && props.nodeId && enteredEncounterId
    ? `${props.characterId}:${props.nodeId}:${enteredEncounterId}:${entry.entrySeq ?? ''}`
    : null;
  const [releasedSessionKey, setReleasedSessionKey] = useState<string | null>(null);
  const [pendingFleeKey, setPendingFleeKey] = useState<string | null>(null);
  useEffect(() => {
    if (!enteredSessionKey) setReleasedSessionKey(null);
  }, [enteredSessionKey]);
  const encounterId = enteredSessionKey && releasedSessionKey !== enteredSessionKey ? enteredEncounterId : null;
  const delivery = useCombat2DeliverySession({
    enabled: props.enabled,
    characterId: props.characterId,
    encounterId,
    entrySeq: entry.entrySeq,
    preserveOnDetach: true,
  });
  const presentation = useCombat2Presentation(enteredSessionKey, delivery, props.classKey);
  const [equipmentDamageFlash, setEquipmentDamageFlash] = useState<Combat2EquipmentDamageFlash | null>(null);
  const inventoryRefreshCursor = useRef<{ key: string | null; tick: number }>({ key: null, tick: 0 });
  useEffect(() => {
    if (inventoryRefreshCursor.current.key !== enteredSessionKey) {
      inventoryRefreshCursor.current = { key: enteredSessionKey, tick: 0 };
      setEquipmentDamageFlash(null);
    }
    if (!enteredSessionKey || delivery.lastAppliedTick <= inventoryRefreshCursor.current.tick) return;
    const damage = combat2EquipmentDamageBetween(delivery.batches, props.characterId,
      inventoryRefreshCursor.current.tick, delivery.lastAppliedTick);
    if (combat2MaterialRewardBetween(delivery.batches, props.characterId,
      inventoryRefreshCursor.current.tick, delivery.lastAppliedTick)) notifyMaterialsChanged(props.characterId);
    inventoryRefreshCursor.current.tick = delivery.lastAppliedTick;
    if (damage.flash) setEquipmentDamageFlash(damage.flash);
    if (damage.durabilityCommitted) window.dispatchEvent(new Event('inventory:changed'));
  }, [delivery.batches, delivery.lastAppliedTick, enteredSessionKey, props.characterId]);
  const model = presentation.model;
  const dead = model ? model.character.hp <= 0 || model.fighterExitState === 'dead' : props.characterHp === 0;
  const testArenaDeath = dead
    && (props.arenaNode === true || (delivery.snapshot?.encounter as Record<string, unknown> | null | undefined)?.test_arena_id != null);
  const respawn = useCombat2RespawnSession({
    enabled: props.recoveryEnabled ?? props.enabled,
    canSubmit: props.controlled ? dead && !testArenaDeath && !props.inputLocked : dead,
    characterId: props.characterId,
    nodeId: props.nodeId,
  });
  const pendingFleeFromServer = !!enteredSessionKey && (pendingFleeKey === enteredSessionKey || model?.fighterExitState === 'pending');
  const fighter = delivery.snapshot?.fighter as Record<string, unknown> | null | undefined;
  const pendingFlee = pendingFleeFromServer || !!props.departurePending;
  const actionReadiness = deriveCombat2ActionReadiness({
    inputLocked: !!props.inputLocked,
    encounterId,
    presentationStatus: presentation.status,
    model,
    dead,
    pendingFlee,
    fighter: fighter ?? null,
    characterId: props.characterId,
  });
  const actionsReady = actionReadiness.ready;
  const intents = useCombat2IntentSession({
    canSubmit: props.controlled ? actionsReady : true,
    enabled: props.enabled,
    characterId: props.characterId,
    nodeId: props.nodeId,
    encounterId,
    authoritativeTick: model?.encounterTick ?? null,
    deliveryStatus: presentation.status,
  });
  const onExited = useCallback((sessionKey: string) => setReleasedSessionKey(sessionKey), []);
  const flee = useCombat2FleeSession({
    canSubmit: props.controlled ? actionsReady : true,
    onQueued: () => setPendingFleeKey(enteredSessionKey),
    enabled: props.enabled,
    characterId: props.characterId,
    nodeId: props.nodeId,
    encounterId,
    entrySeq: entry.entrySeq ?? null,
    onExited,
  });
  useEffect(() => {
    if (enteredSessionKey && presentation.model && (
      presentation.model.fighterExitState === 'exited'
      || presentation.model.fighterExitState === 'dead'
      || presentation.model.encounterStatus !== 'active'
      || !presentation.model.fighterPresent
    )) {
      setReleasedSessionKey(enteredSessionKey);
    }
  }, [enteredSessionKey, presentation.model]);
  const ownsActiveCombat = !!model && model.encounterStatus === 'active' && model.fighterPresent
    && model.character.hp > 0 && model.creatures.some(creature => creature.isAlive && creature.hp > 0 && creature.engaged);
  return {
    entry,
    intents,
    flee,
    respawn,
    delivery,
    presentation,
    actionReadiness,
    actionsReady,
    dead,
    testArenaDeath,
    pendingFlee,
    encounterId,
    equipmentDamageFlash,
    ownsActiveCombat,
    sessionStatus: encounterId ? 'active' as const : releasedSessionKey === enteredSessionKey && enteredSessionKey
      ? 'exited' as const
      : 'idle' as const,
  };
}

/** Isolated, invisible bridge retained for consumers that need delivery only. */
export function Combat2ClientSession(props: Combat2ClientSessionProps) {
  useCombat2ClientSession(props);
  return null;
}
