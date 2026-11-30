// ENG-ATTR-002 one-time conversion of authored calc data to raw attributes.
import { readFileSync, writeFileSync } from 'node:fs';
import { toRawAttributeCalc, toRawAttributeConfig } from '../src/shared/combat2/rules/raw-attribute-calc';

export function walk(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(walk);
  if (!v || typeof v !== 'object') return v;
  const o = v as Record<string, unknown>;
  if (Array.isArray(o.terms) && typeof o.base === 'number') return toRawAttributeCalc(o as never);
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(o)) out[k] = walk(x);
  return 'dot_stat' in out || 'pulse_damage_stat' in out ? toRawAttributeConfig(out) : out;
}

if (import.meta.main) {
  for (const p of process.argv.slice(2)) {
    const src = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify(walk(src), null, 2) + '\n');
    console.log('converted', p);
  }
}
