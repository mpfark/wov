/** Old-school MUD condition text for a creature's health; players never see creature HP numbers. */
export interface CreatureCondition { label: string; tone: string }

export function creatureCondition(hp: number, maxHp: number): CreatureCondition {
  if (hp <= 0) return { label: 'Dead', tone: 'text-muted-foreground' };
  const pct = hp / Math.max(1, maxHp) * 100;
  if (pct >= 100) return { label: 'Unhurt', tone: 'text-elvish' };
  if (pct >= 75) return { label: 'Scratched', tone: 'text-elvish/80' };
  if (pct >= 50) return { label: 'Wounded', tone: 'text-dwarvish' };
  if (pct >= 25) return { label: 'Badly wounded', tone: 'text-dwarvish' };
  if (pct >= 10) return { label: 'Gravely wounded', tone: 'text-destructive/80' };
  return { label: 'Near death', tone: 'text-destructive' };
}
