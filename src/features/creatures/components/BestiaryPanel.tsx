import { useEffect, useMemo, useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import { ServicePanelShell } from '@/components/ui/ServicePanelShell';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCreatureFamiliarity, type FamilyFamiliarity, type SpeciesFamiliarity } from '../hooks/useCreatureFamiliarity';
import { familiarityRank, familiarityRankLabel, familyFamiliarityRank, nextFamiliarityThreshold } from '../familiarity';
import { CreatureKnowledgeDetails } from './CreatureKnowledgeDetails';

interface Props {
  open: boolean;
  onClose: () => void;
  characterId: string;
  inspectedCreatureId?: string | null;
}

type Selection = { kind: 'species' | 'family' | 'creature'; id: string } | null;

function ProgressLine({ experience, thresholds }: { experience: number; thresholds: readonly number[] }) {
  const next = nextFamiliarityThreshold(experience, thresholds);
  const previous = [...thresholds].reverse().find(threshold => threshold <= experience) ?? 0;
  const percent = next === null ? 100 : Math.min(100, ((experience - previous) / (next - previous)) * 100);
  return <div>
    <div className="h-1.5 rounded-full bg-surface-3 overflow-hidden"><div className="h-full bg-primary" style={{ width: `${percent}%` }} /></div>
    <p className="t-meta mt-1">{next === null ? `${experience} XP · fully mastered` : `${experience} / ${next} XP`}</p>
  </div>;
}

export default function BestiaryPanel({ open, onClose, characterId, inspectedCreatureId }: Props) {
  const data = useCreatureFamiliarity(characterId, open);
  const [tab, setTab] = useState<'species' | 'family'>('species');
  const [selection, setSelection] = useState<Selection>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => { setSelection(null); setDetailError(null); }, [characterId]);
  useEffect(() => {
    if (open && inspectedCreatureId) {
      setTab('species');
      setSelection({ kind: 'creature', id: inspectedCreatureId });
    }
  }, [open, inspectedCreatureId]);
  useEffect(() => {
    if (!open || selection || inspectedCreatureId) return;
    if (tab === 'species' && data.speciesProgress[0]) setSelection({ kind: 'species', id: data.speciesProgress[0].species_id });
    if (tab === 'family' && data.familyProgress[0]) setSelection({ kind: 'family', id: data.familyProgress[0].family_id });
  }, [open, selection, inspectedCreatureId, tab, data.speciesProgress, data.familyProgress]);

  const speciesById = useMemo(() => new Map(data.speciesProgress.map(row => [row.species_id, row])), [data.speciesProgress]);
  const familyById = useMemo(() => new Map(data.familyProgress.map(row => [row.family_id, row])), [data.familyProgress]);
  const speciesNames = useMemo(() => new Map(data.speciesCatalog.map(row => [row.id, row.display_name])), [data.speciesCatalog]);
  const familyNames = useMemo(() => new Map(data.familyCatalog.map(row => [row.id, row.display_name])), [data.familyCatalog]);

  const familyRank = (row: FamilyFamiliarity) => familyFamiliarityRank({
    experience: row.experience,
    authoredSpeciesCount: data.authoredSpeciesCounts[row.family_id] ?? 0,
    encounteredSpeciesRanks: data.familySpecies.filter(evidence => evidence.family_id === row.family_id)
      .map(evidence => familiarityRank(speciesById.get(evidence.species_id)?.experience ?? 0, data.config.speciesThresholds)),
    config: data.config,
  });

  const selectedSpecies: SpeciesFamiliarity | null = selection?.kind === 'species' ? speciesById.get(selection.id) ?? null : null;
  const selectedFamily: FamilyFamiliarity | null = selection?.kind === 'family' ? familyById.get(selection.id) ?? null : null;
  const detailCreatureId = selection?.kind === 'creature' ? selection.id : selectedSpecies?.last_creature_id ?? null;
  const detailCreature = detailCreatureId ? data.creatures[detailCreatureId] : undefined;

  useEffect(() => {
    if (!open || !detailCreatureId || detailCreature) return;
    let active = true;
    setDetailError(null);
    data.loadCreature(detailCreatureId).catch(() => { if (active) setDetailError('Creature details could not be loaded.'); });
    return () => { active = false; };
  }, [open, detailCreatureId, detailCreature, data.loadCreature]);

  const inspectedSpeciesProgress = detailCreature?.species_id ? speciesById.get(detailCreature.species_id) ?? null : null;
  const detailRank = selectedSpecies
    ? familiarityRank(selectedSpecies.experience, data.config.speciesThresholds)
    : familiarityRank(inspectedSpeciesProgress?.experience ?? 0, data.config.speciesThresholds);

  const left = <div className="space-y-1">
    {data.loading && <p className="text-sm text-muted-foreground">Opening your journal…</p>}
    {data.error && <p role="alert" className="text-sm text-destructive">{data.error}</p>}
    {!data.loading && !data.error && tab === 'species' && data.speciesProgress.length === 0 && <div className="surface-row rounded p-4 text-sm text-muted-foreground">
      No creatures learned yet. Victories with meaningful participation will begin your personal journal.
    </div>}
    {!data.loading && !data.error && tab === 'family' && data.familyProgress.length === 0 && <div className="surface-row rounded p-4 text-sm text-muted-foreground">
      No Family knowledge yet. Ordinary-world victories with classified creatures will begin this journal.
    </div>}
    {tab === 'species' && data.speciesProgress.map(row => {
      const rank = familiarityRank(row.experience, data.config.speciesThresholds);
      const selected = selection?.kind === 'species' && selection.id === row.species_id;
      return <button key={row.species_id} type="button" onClick={() => setSelection({ kind: 'species', id: row.species_id })}
        className={`w-full rounded border p-2 text-left ${selected ? 'border-primary bg-primary/10' : 'border-border bg-background/40'}`}>
        <span className="flex items-center justify-between gap-2"><span className="font-display text-sm">{speciesNames.get(row.species_id) ?? 'Unnamed Species'}</span><span className="t-label text-primary">{familiarityRankLabel(rank)}</span></span>
        <span className="t-meta block mt-0.5">{row.last_creature_name ?? 'Observed creature'} · {row.victories} victories</span>
      </button>;
    })}
    {tab === 'family' && data.familyProgress.map(row => {
      const rank = familyRank(row);
      const selected = selection?.kind === 'family' && selection.id === row.family_id;
      return <button key={row.family_id} type="button" onClick={() => setSelection({ kind: 'family', id: row.family_id })}
        className={`w-full rounded border p-2 text-left ${selected ? 'border-primary bg-primary/10' : 'border-border bg-background/40'}`}>
        <span className="flex items-center justify-between gap-2"><span className="font-display text-sm">{familyNames.get(row.family_id) ?? 'Unnamed Family'}</span><span className="t-label text-primary">{familiarityRankLabel(rank)}</span></span>
        <span className="t-meta block mt-0.5">{row.victories} victories · {data.familySpecies.filter(evidence => evidence.family_id === row.family_id).length} Species encountered</span>
      </button>;
    })}
  </div>;

  const right = selectedFamily ? <div className="space-y-4">
    <div><p className="t-label text-primary">{familiarityRankLabel(familyRank(selectedFamily))}</p><h3 className="t-display-lg">{familyNames.get(selectedFamily.family_id)}</h3><p className="t-meta">Family Familiarity</p></div>
    <ProgressLine experience={selectedFamily.experience} thresholds={data.config.familyThresholds} />
    <section className="surface-row rounded p-3 text-sm space-y-2">
      <p>{selectedFamily.victories} victories across {data.familySpecies.filter(evidence => evidence.family_id === selectedFamily.family_id).length} Species in this Family.</p>
      {selectedFamily.lowest_level != null && <p className="t-meta">Observed levels {selectedFamily.lowest_level}–{selectedFamily.highest_level ?? selectedFamily.lowest_level}</p>}
      <p className="text-muted-foreground">Higher ranks require broader experience. Undiscovered Species names are not revealed.</p>
    </section>
  </div> : detailCreature ? <CreatureKnowledgeDetails
    creature={detailCreature}
    rank={detailRank}
    familyName={detailCreature.family_id ? familyNames.get(detailCreature.family_id) : null}
    speciesName={detailCreature.species_id ? speciesNames.get(detailCreature.species_id) : null}
    progress={selectedSpecies ?? inspectedSpeciesProgress}
  /> : <div className="surface-row rounded p-4 text-sm text-muted-foreground">
    {detailError ?? (selection ? 'Loading observed details…' : 'Select a journal entry, or inspect a creature in the area.')}
  </div>;

  return <ServicePanelShell
    open={open}
    onClose={onClose}
    title="Bestiary"
    subtitle={<span className="inline-flex items-center gap-1"><BookOpen className="h-3 w-3" />Your personal record of creatures learned through play</span>}
    headerActions={<Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Refresh Bestiary" onClick={data.refresh}><RefreshCw className="h-3.5 w-3.5" /></Button>}
    tabs={<Tabs value={tab} onValueChange={value => {
      const next = value as 'species' | 'family';
      setTab(next);
      setSelection(next === 'species'
        ? data.speciesProgress[0] ? { kind: 'species', id: data.speciesProgress[0].species_id } : null
        : data.familyProgress[0] ? { kind: 'family', id: data.familyProgress[0].family_id } : null);
    }}>
      <TabsList className="grid w-full grid-cols-2 h-8"><TabsTrigger value="species">Species ({data.speciesProgress.length})</TabsTrigger><TabsTrigger value="family">Families ({data.familyProgress.length})</TabsTrigger></TabsList>
    </Tabs>}
    left={left}
    right={right}
    leftTitle={tab === 'species' ? 'Learned Species' : 'Learned Families'}
    rightTitle="Knowledge"
  />;
}
