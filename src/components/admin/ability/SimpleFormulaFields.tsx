import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { AbilityCalc, CalcInputs } from '@/shared/formulas/ability-calc';
import { evaluateCalc } from '@/shared/formulas/ability-calc';
import { readSimpleFormula, writeSimpleFormula } from '@/shared/config/simple-formula';

interface Props {
  title: string;
  value: AbilityCalc | null;
  onChange: (next: AbilityCalc) => void;
  sample: CalcInputs;
}

/** Base + Stat factor x stat + Level factor x level, with a live result. */
export default function SimpleFormulaFields({ title, value, onChange, sample }: Props) {
  const f = readSimpleFormula(value) ?? { base: 0, statMult: null, levelMult: null };
  let result: number | null = null;
  try { result = value ? evaluateCalc(value, sample) : null; } catch { result = null; }
  const num = (label: string, v: number | null, set: (n: number) => void, step = '0.1') => (
    <div className="space-y-1">
      <Label className="text-[11px]">{label}</Label>
      <Input
        type="number" step={step} aria-label={`${title} ${label}`}
        value={v == null ? '' : Number(v.toFixed(4))}
        placeholder="—"
        onChange={e => e.target.value !== '' && set(Number(e.target.value))}
        className="h-8 text-xs"
      />
    </div>
  );
  return (
    <div className="space-y-2 rounded border border-border/60 p-3" data-testid="simple-formula">
      <div className="text-xs font-display">{title}</div>
      <div className="grid grid-cols-3 gap-3">
        {num('Base', f.base, n => onChange(writeSimpleFormula(value, { base: n })), '1')}
        {num('Stat factor', f.statMult, n => onChange(writeSimpleFormula(value, { statMult: n })))}
        {num('Level factor', f.levelMult, n => onChange(writeSimpleFormula(value, { levelMult: n })))}
      </div>
      <p className="text-[10px] text-muted-foreground">
        Base + Stat factor x stat + Level factor x level.
        {result != null && <> Result at preview inputs: <span className="font-mono text-foreground">{Math.round(result)}</span></>}
      </p>
    </div>
  );
}
