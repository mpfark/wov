import { abilityEditorPreview } from '@/shared/config/ability-editor-preview';
import type { AbilityCalc } from '@/shared/formulas/ability-calc';

export default function AbilityDamagePreview({ calc, damage = false }: { calc: AbilityCalc | null | undefined; damage?: boolean }) {
  const preview = abilityEditorPreview(calc);
  if (!preview) return <p className="text-xs text-muted-foreground">Level 10 · INT 14: no amount formula</p>;
  const format = (n: number) => Number(n.toFixed(2)).toString();
  const amount = preview.min === preview.max ? format(preview.min) : `${format(preview.min)}–${format(preview.max)}`;
  return <div className="space-y-1" aria-label="Level 10 ability preview">
    <p className="text-xs font-medium break-words">Level 10 · {preview.stats}: <span className="text-primary font-mono">{amount}</span> {damage ? 'damage' : (calc?.unit === 'hp' ? 'HP' : calc?.unit ?? 'amount')}</p>
    <p className="text-[10px] text-muted-foreground">{damage ? 'Normal hit, before defenses; excludes proc damage.' : 'Base formula result.'}{preview.assumptions.length > 0 ? ` ${preview.assumptions.join(' · ')}.` : ''}</p>
  </div>;
}