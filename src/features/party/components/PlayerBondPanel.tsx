import { Link2 } from 'lucide-react';
import { describePlayerBondProgress } from '@/shared/combat2/rules/player-bonds';
import { usePlayerBonds } from '../hooks/usePlayerBonds';

interface Props {
  characterId: string;
  inParty: boolean;
}

export default function PlayerBondPanel({ characterId, inParty }: Props) {
  const { state, unavailable } = usePlayerBonds(characterId, inParty);
  if (!inParty || unavailable || !state) return null;

  const bonds = [...state.bonds].sort((left, right) => right.level - left.level || left.partnerName.localeCompare(right.partnerName));
  return (
    <section className="gap-row rounded border border-border-subtle p-2" aria-label="Player Bonds">
      <h4 className="font-display text-[11px] text-muted-foreground flex items-center gap-1">
        <Link2 className="w-3 h-3" /> Player Bonds
      </h4>
      {state.auraLevel > 0 ? (
        <div className="rounded bg-primary/5 border border-primary/30 px-2 py-1.5">
          <p className="font-display text-[11px] text-primary">Party aura · Level {state.auraLevel}</p>
          <p className="text-[10px] text-muted-foreground">+{state.auraLevel} to all attributes for every party member here.</p>
          <p className="text-[10px] text-muted-foreground">Provided by {state.auraProviderNames.join(' and ')}.</p>
        </div>
      ) : (
        <p className="text-[10px] text-muted-foreground">No active Bond aura on this node.</p>
      )}
      {bonds.length > 0 && (
        <div className="gap-row">
          {bonds.map(bond => {
            const progress = describePlayerBondProgress(bond.progress);
            return (
              <div key={bond.bondKey} className="text-[11px] rounded surface-row px-2 py-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-foreground truncate">{bond.partnerName}</span>
                  <span className="text-primary shrink-0">{bond.level === 0 ? 'Developing' : `Level ${bond.level}`}</span>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {progress.nextThreshold === null
                    ? `${Math.floor(progress.total)} Bond progress · Maximum level`
                    : `${Math.floor(progress.pointsIntoLevel)} / ${progress.pointsRequired} toward Level ${bond.level + 1}`}
                </p>
                <p className={`text-[10px] ${bond.eligible ? 'text-elvish' : 'text-muted-foreground'}`}>
                  {bond.eligible ? 'Aura conditions met' : 'Aura conditions not met'}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
