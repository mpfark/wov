/** Local selection only: roster order never controls authoritative combat. */
export function nextLivingCreatureTarget(
  creatures: readonly { id: string; node_id: string; is_alive: boolean; hp: number }[],
  nodeId: string,
  selectedId: string | null,
): string | null {
  const living = creatures.filter(creature => creature.node_id === nodeId && creature.is_alive && creature.hp > 0);
  const index = living.findIndex(creature => creature.id === selectedId);
  return living[(index + 1) % living.length]?.id ?? null;
}