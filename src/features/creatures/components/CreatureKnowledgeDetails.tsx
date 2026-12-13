import type { FamiliarityCreature, SpeciesFamiliarity } from '../hooks/useCreatureFamiliarity';
import { familiarityRankLabel } from '../familiarity';

interface Props {
  creature: FamiliarityCreature;
  rank: number;
  familyName?: string | null;
  speciesName?: string | null;
  progress?: SpeciesFamiliarity | null;
}

function numeric(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Knowledge-only presentation: current and maximum HP are deliberately absent. */
export function CreatureKnowledgeDetails({ creature, rank, familyName, speciesName, progress }: Props) {
  const boss = creature.boss_cast;
  const specialLabel = typeof boss?.label === 'string' ? boss.label : null;
  const castMs = numeric(boss?.cast_ms);
  const cooldownMs = numeric(boss?.cooldown_ms);
  const targetMode = typeof boss?.target_mode === 'string' ? boss.target_mode.replaceAll('_', ' ') : null;
  const baseAmount = numeric(boss?.base_amount);
  const baseAoeAmount = numeric(boss?.base_aoe_amount);

  return <div className="space-y-4">
    <div>
      <p className="t-label text-primary">{familiarityRankLabel(rank)}</p>
      <h3 className="t-display-lg">{creature.name}</h3>
      <p className="t-meta">Level {creature.level} · {creature.rarity}</p>
    </div>

    <section className="surface-row rounded p-3">
      <h4 className="t-label mb-1">Description</h4>
      <p className="text-sm text-foreground/90 leading-relaxed italic">{creature.description || 'No description has been recorded.'}</p>
    </section>

    {rank >= 1 && <section className="surface-row rounded p-3">
      <h4 className="t-label mb-2">Identity</h4>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div><dt className="t-meta">Family</dt><dd>{familyName ?? 'Unclassified'}</dd></div>
        <div><dt className="t-meta">Species</dt><dd>{speciesName ?? 'Unclassified'}</dd></div>
      </dl>
    </section>}

    {rank >= 2 && <section className="surface-row rounded p-3">
      <h4 className="t-label mb-2">Observed behavior</h4>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div><dt className="t-meta">Temperament</dt><dd>{creature.is_aggressive ? 'Aggressive' : 'Neutral until engaged'}</dd></div>
        <div><dt className="t-meta">Form</dt><dd>{creature.is_humanoid ? 'Humanoid' : 'Non-humanoid'}</dd></div>
        <div><dt className="t-meta">Variant</dt><dd>{creature.variant || 'None recorded'}</dd></div>
        <div><dt className="t-meta">Victories</dt><dd>{progress?.victories ?? 0}</dd></div>
        {progress?.lowest_level != null && <div><dt className="t-meta">Observed levels</dt><dd>{progress.lowest_level}–{progress.highest_level ?? progress.lowest_level}</dd></div>}
      </dl>
    </section>}

    {rank >= 3 && <section className="surface-row rounded p-3">
      <h4 className="t-label mb-2">Combat characteristics</h4>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div><dt className="t-meta">Armor class</dt><dd>{creature.ac}</dd></div>
        {(['str', 'dex', 'con'] as const).filter(key => typeof creature.stats[key] === 'number').map(key => <div key={key}>
          <dt className="t-meta">{key.toUpperCase()}</dt><dd>{creature.stats[key]}</dd>
        </div>)}
      </dl>
    </section>}

    {rank >= 4 && <section className="surface-row rounded p-3">
      <h4 className="t-label mb-2">Special attacks</h4>
      {specialLabel ? <div className="space-y-1 text-sm">
        <p className="font-display">{specialLabel}</p>
        {targetMode && <p className="t-meta">Target: {targetMode}</p>}
        {castMs !== null && <p className="t-meta">Cast time: {(castMs / 1000).toFixed(castMs % 1000 === 0 ? 0 : 1)} seconds</p>}
        {cooldownMs !== null && <p className="t-meta">Cooldown: {(cooldownMs / 1000).toFixed(cooldownMs % 1000 === 0 ? 0 : 1)} seconds</p>}
        {rank >= 5 && baseAmount !== null && <p className="t-meta">Authored primary magnitude: {baseAmount}</p>}
        {rank >= 5 && baseAoeAmount !== null && <p className="t-meta">Authored secondary magnitude: {baseAoeAmount}</p>}
      </div> : <p className="text-sm text-muted-foreground">No special attack is authored for this creature.</p>}
    </section>}

    {rank >= 5 && <p className="text-xs text-primary">Mastered: all currently authored non-HP tactical details are available.</p>}
  </div>;
}
