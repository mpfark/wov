import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const sql = readFileSync('docs/operations/creature-familiarity-v1.sql', 'utf8');

describe('ENG-FAMILIARITY-001 migration contract', () => {
  it('awards through the existing exactly-once reward claim and never a browser writer', () => {
    expect(sql).toContain('reward_claim_id uuid NOT NULL UNIQUE REFERENCES public.node_reward_claim(id)');
    expect(sql).toContain('AFTER INSERT ON public.node_reward_claim');
    expect(sql).toContain("np.qualification = 'qualified'");
    expect(sql).not.toMatch(/GRANT (INSERT|UPDATE|DELETE).*character_(?:species|family)_familiarity.*authenticated/i);
  });

  it('uses the approved thresholds and excludes test progression', () => {
    expect(sql).toContain('ARRAY[10,40,120,300,600]');
    expect(sql).toContain('{"regular":4,"rare":8,"boss":16}');
    expect(sql).toContain("v.test_arena_id IS NOT NULL OR left(v.creature_name, 3) = 'ZZ_'");
    expect(sql).toContain('GREATEST(1, floor(species_points * cfg.family_share))');
  });

  it('publishes only crossed ranks in the same committed batch', () => {
    expect(sql).toContain('AFTER INSERT ON public.node_tick_batch');
    expect(sql).toContain("'kind', 'familiarity_rank_up'");
    expect(sql).toContain('WHERE x.new_rank > x.old_rank');
    expect(sql).toContain('a.encounter_id = NEW.encounter_id AND a.announced_at IS NULL');
  });

  it('keeps Species global and Family breadth concrete', () => {
    expect(sql).toContain('PRIMARY KEY (character_id, species_id)');
    expect(sql).toContain('PRIMARY KEY (character_id, family_id, species_id)');
    expect(sql).toContain('count(DISTINCT c.species_id)');
    expect(sql).toContain('LEAST(cfg.breadth_species[candidate], authored_count)');
  });
});
