import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface ChangeRow {
  creature_id: string;
  previous_name: string;
  new_name: string;
  rarity: string;
  family: string;
  species: string;
  variant: string;
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index <= line.length; index += 1) {
    const char = line[index];
    if (quoted && char === '"' && line[index + 1] === '"') { value += '"'; index += 1; continue; }
    if (char === '"') { quoted = !quoted; continue; }
    if (index === line.length || (char === ',' && !quoted)) { fields.push(value); value = ''; continue; }
    value += char;
  }
  return fields;
}

function readChangeLog(): ChangeRow[] {
  const text = readFileSync('docs/operations/creature-identity-v3-change-log.csv', 'utf8');
  const [header, ...lines] = text.trim().split('\n');
  const keys = parseCsvLine(header) as (keyof ChangeRow)[];
  return lines.map(line => {
    const fields = parseCsvLine(line);
    return Object.fromEntries(keys.map((key, index) => [key, fields[index] ?? ''])) as unknown as ChangeRow;
  });
}

const rows = readChangeLog();
const sql = readFileSync('docs/operations/creature-identity-v3-implementation.sql', 'utf8');

describe('Creature Identity V3 implementation manifest', () => {
  it('addresses each existing creature by one immutable ID without merging duplicate names', () => {
    expect(rows).toHaveLength(459);
    expect(new Set(rows.map(row => row.creature_id)).size).toBe(459);
    expect(rows.filter(row => row.new_name === 'Wolf').length).toBeGreaterThan(1);
  });

  it('uses the approved 15 Families and 82 Species with genuinely empty unknowns', () => {
    expect(new Set(rows.filter(row => row.family).map(row => row.family)).size).toBe(15);
    expect(new Set(rows.filter(row => row.species).map(row => row.species)).size).toBe(82);
    expect(rows.some(row => /unknown|afklares/i.test(row.species))).toBe(false);
    expect(rows.some(row => row.variant)).toBe(false);
    const hounds = rows.filter(row => row.species === 'Hound');
    expect(new Set(hounds.map(row => row.family))).toEqual(new Set(['Beast', 'Undead']));
  });

  it('preserves every boss and test display name and leaves test identities unclassified', () => {
    expect(rows.filter(row => row.rarity === 'boss').every(row => row.previous_name === row.new_name)).toBe(true);
    const tests = rows.filter(row => row.previous_name.startsWith('ZZ_'));
    expect(tests).toHaveLength(6);
    expect(tests.every(row => row.previous_name === row.new_name && !row.family && !row.species && !row.variant)).toBe(true);
  });

  it('asserts in SQL that gameplay and reference fields survive unchanged', () => {
    expect(sql).toContain("to_jsonb(c)-ARRAY['name','family_id','species_id','variant']");
    expect(sql).toContain("Creature V3 gameplay/reference preservation verification failed");
    expect(sql).toContain("k NOT IN('name','description','family_id','species_id','variant')");
    expect(sql).toContain('family_id=desired.family_id,species_id=desired.species_id');
  });
});
