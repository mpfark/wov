import { Party, PartyMember } from '@/features/party';
import { PlayerPresence } from '@/features/world';
import { Character } from '@/features/character';
import { Button } from '@/components/ui/button';
import { getCharacterTitle } from '@/lib/game-data';
import { Users, Crown, Shield, UserPlus, LogOut, X, Footprints, Crosshair, Sparkles } from 'lucide-react';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import type { ActiveBuffs } from '@/features/world/components/MapPanel';
import PlayerBondPanel from './PlayerBondPanel';

interface Props {
  character: Character;
  party: Party | null;
  members: PartyMember[];
  pendingInvites: { party_id: string; id: string; leader_name: string }[];
  outgoingInvites: { party_id: string; id: string; character_id: string; character_name: string }[];
  operationMessage: string;
  isLeader: boolean;
  isTank: boolean;
  myMembership: PartyMember | undefined;
  playersHere: PlayerPresence[];
  onCreateParty: () => void;
  onInvite: (charId: string) => void;
  onAcceptInvite: (membershipId: string) => void;
  onDeclineInvite: (membershipId: string) => void;
  onCancelInvite: (membershipId: string) => void;
  onLeave: () => void;
  onKick: (charId: string) => void;
  onSetTank: (charId: string | null) => void;
  onToggleFollow: (following: boolean) => void;
  onSummonMember?: (charId: string, name: string) => void;
  canSummon?: boolean;
  currentNodeId?: string | null;
  activeBuffs?: ActiveBuffs;
  abilityTargetId?: string | null;
  onSetAbilityTarget?: (charId: string | null) => void;
  showTargetSelector?: boolean;
}

export default function PartyPanel({
  character, party, members, pendingInvites, outgoingInvites, operationMessage, isLeader, isTank: _isTank, myMembership,
  playersHere, onCreateParty, onInvite, onAcceptInvite, onDeclineInvite, onCancelInvite,
  onLeave, onKick, onSetTank, onToggleFollow, onSummonMember, canSummon, currentNodeId, activeBuffs,
  abilityTargetId, onSetAbilityTarget, showTargetSelector,
}: Props) {
  // Players at same node who aren't in the party
  const invitablePlayers = playersHere.filter(
    p => p.id !== character.id && !members.some(m => m.character_id === p.id)
  );

  const BUFF_ICONS: { key: keyof ActiveBuffs; label: string; color: string }[] = [
    
    { key: 'stealth', label: 'Shadowstep', color: 'text-primary' },
    { key: 'damageBuff', label: 'Arcane Surge', color: 'text-elvish' },
    { key: 'battleCry', label: 'Battle Cry', color: 'text-dwarvish' },
    { key: 'poison', label: 'Envenom', color: 'text-elvish' },
    { key: 'evasion', label: 'Evasion', color: 'text-primary' },
    { key: 'ignite', label: 'Orbs of Fire', color: 'text-dwarvish' },
    { key: 'absorb', label: 'Force Shield', color: 'text-primary' },
    { key: 'root', label: 'Entangle', color: 'text-elvish' },
    { key: 'sunder', label: 'Sunder', color: 'text-dwarvish' },
  ];

  return (
    <TooltipProvider delayDuration={200}>
    <div className="gap-group">
      <h3 className="font-display text-xs text-muted-foreground flex items-center gap-1">
        <Users className="w-3 h-3" /> Party
      </h3>

      {/* Pending invites */}
      {pendingInvites.map(inv => (
        <div key={inv.id} className="p-2 rounded border border-primary/50 bg-primary/5 text-xs gap-row">
          <p className="text-foreground"><span className="text-primary font-display">{inv.leader_name}</span> invites you!</p>
          <div className="flex gap-1">
            <Button size="sm" variant="default" className="h-6 text-[10px]" onClick={() => onAcceptInvite(inv.id)}>Accept</Button>
            <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => onDeclineInvite(inv.id)}>Decline</Button>
          </div>
        </div>
      ))}
      {isLeader && outgoingInvites.map(inv => (
        <div key={inv.id} className="flex items-center justify-between rounded border p-2 text-xs">
          <span>Invitation pending for <b>{inv.character_name}</b></span>
          <Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => onCancelInvite(inv.id)}>Cancel</Button>
        </div>
      ))}
      {operationMessage && <p role="status" className="text-xs text-muted-foreground">{operationMessage}</p>}

      {!party ? (
        <Button size="sm" variant="outline" className="w-full text-xs font-display" onClick={onCreateParty}>
          <Users className="w-3 h-3 mr-1" /> Create Party
        </Button>
      ) : (
        <div className="gap-row">
          {/* Members list */}
          {members.map(m => {
            if (!m.character) return null;
            const isMe = m.character_id === character.id;
            const effectiveTankId = party.tank_id ?? party.leader_id;
            const isMemberTank = effectiveTankId === m.character_id;
            const isMemberLeader = party.leader_id === m.character_id;
            return (
              <div key={m.id} className="gap-row">
                <div className="flex items-center justify-between p-1.5 rounded surface-row text-xs">
                  <div className="flex items-center gap-1 truncate">
                    {isMemberLeader && <Crown className="w-3 h-3 text-primary shrink-0" />}
                    {isMemberTank && <Shield className="w-3 h-3 text-chart-2 shrink-0" />}
                    {m.is_following && <Footprints className="w-3 h-3 text-muted-foreground shrink-0" />}
                    <span className={`font-display truncate ${isMe ? 'text-primary' : 'text-foreground'}`}>
                      {m.character.name}{(m.character as any).family_name ? ` ${(m.character as any).family_name}` : ''}
                    </span>
                    <span className="text-muted-foreground text-[10px]">L{m.character.level}</span>
                    {getCharacterTitle(m.character.level, m.character.gender) && (
                      <span className="text-[9px] text-primary/70 font-display tracking-wide uppercase">{getCharacterTitle(m.character.level, m.character.gender)}</span>
                    )}
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    {/* Ability target icon — shown for classes with targeted abilities */}
                    {showTargetSelector && !isMe && onSetAbilityTarget && (
                      <Button size="sm" variant="ghost" className="h-5 w-5 p-0" title="Set as ability target"
                        onClick={() => onSetAbilityTarget(abilityTargetId === m.character_id ? null : m.character_id)}>
                        <Crosshair className={`w-3 h-3 ${abilityTargetId === m.character_id ? 'text-elvish' : 'text-muted-foreground'}`} />
                      </Button>
                    )}
                    {canSummon && onSummonMember && !isMe && currentNodeId
                      && m.character.current_node_id
                      && m.character.current_node_id !== currentNodeId && (
                      <Button size="sm" variant="ghost" className="h-5 w-5 p-0" title={`Summon ${m.character.name}`}
                        onClick={() => onSummonMember(m.character_id, m.character.name)}>
                        <Sparkles className="w-3 h-3 text-primary" />
                      </Button>
                    )}
                    {isLeader && !isMe && (
                      <>
                        <Button size="sm" variant="ghost" className="h-5 w-5 p-0" title="Set as Tank"
                          onClick={() => onSetTank(isMemberTank ? null : m.character_id)}>
                          <Shield className={`w-3 h-3 ${isMemberTank ? 'text-chart-2' : 'text-muted-foreground'}`} />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-5 w-5 p-0" title="Kick"
                          onClick={() => onKick(m.character_id)}>
                          <X className="w-3 h-3 text-destructive" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {/* Active buffs on the tank (only shown for "me" since buffs are local) */}
                {isMe && isMemberTank && activeBuffs && (() => {
                  const active = BUFF_ICONS.filter(b => activeBuffs[b.key]);
                  if (active.length === 0) return null;
                  return (
                    <div className="flex flex-wrap gap-0.5 pl-6">
                      {active.map(b => (
                        <Tooltip key={b.key}>
                          <TooltipTrigger asChild>
                            <span className={`text-[10px] ${b.color} cursor-default`}>{b.label}</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">
                            {b.label}
                            {b.key === 'battleCry' && activeBuffs.battleCryDr ? ` (DR ${activeBuffs.battleCryDr}%)` : ''}
                            {b.key === 'absorb' && activeBuffs.absorbHp ? ` (${activeBuffs.absorbHp} HP)` : ''}
                          </TooltipContent>
                        </Tooltip>
                      ))}
                    </div>
                  );
                })()}
              </div>
            );
          })}

          <PlayerBondPanel characterId={character.id} inParty />

          {/* Follow toggle */}
          {!isLeader && myMembership && (
            <Button size="sm" variant={myMembership.is_following ? 'default' : 'outline'}
              className="w-full text-xs font-display h-7"
              onClick={() => onToggleFollow(!myMembership.is_following)}>
              <Footprints className="w-3 h-3 mr-1" />
              {myMembership.is_following ? 'Following Leader' : 'Follow Leader'}
            </Button>
          )}

          {/* Invite nearby players */}
          {isLeader && invitablePlayers.length > 0 && (
            <div className="gap-row">
              <p className="text-[10px] text-muted-foreground">Nearby:</p>
              {invitablePlayers.map(p => (
                <div key={p.id} className="flex items-center justify-between text-xs p-1 rounded surface-row border-border-subtle">
                  <span className="text-elvish font-display truncate">{p.name}</span>
                  <Button size="sm" variant="ghost" className="h-5 p-0 px-1 text-[10px]"
                    onClick={() => onInvite(p.id)}>
                    <UserPlus className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Leave / Disband */}
          <Button size="sm" variant="ghost" className="w-full text-xs text-destructive h-7"
            onClick={onLeave}>
            <LogOut className="w-3 h-3 mr-1" />
            {isLeader ? 'Disband Party' : 'Leave Party'}
          </Button>
        </div>
      )}
    </div>
    </TooltipProvider>
  );
}
