import { useState, useEffect } from 'react';
// Allocation/respec confirmation dialogs removed — handled in TrainerPanel.
import { Character } from '@/features/character';
import { InventoryItem } from '@/features/inventory';
import { RACE_LABELS, CLASS_LABELS, getCharacterTitle, getCarryCapacity, getBagWeight, getStatRegen, getCpRegen, getMpRegenRate, getAccuracyBonus, getAccuracyProficiency, getDexCritBonus, getChaSellMultiplier, getChaBuyDiscount, getStrDamageFloor, CLASS_LEVEL_BONUSES, calculateStats, CLASS_WEAPON_AFFINITY, WEAPON_TAG_LABELS, getEffectiveMaxHp, getEffectiveMaxCp, getEffectiveMaxMp, getEffectiveAC } from '@/lib/game-data';
import { getWisAntiCrit, SHIELD_AC_BONUS, SHIELD_ANTI_CRIT_BONUS, OFFHAND_DAMAGE_MULT, isShield, isOffhandWeapon, getCreatureAttackBonus, getShieldBlockChance, getShieldBlockAmount, getShieldWallChanceBonus, getShieldWallAmountBonus } from '@/shared/formulas';
import { getWeaponDieForItem } from '@/shared/formulas/combat';
import { useWeaponProgression } from '@/features/combat/hooks/useWeaponProgression';
import { getClassCritRange, getClassPrimaryValue } from '@/shared/formulas/classes';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ArrowDownToLine, ArrowUpDown, BookOpen, Heart, Package, Pin, PinOff, Shield, Trash2, Map as MapIcon, TriangleAlert } from 'lucide-react';
import _vitruvianMan from '@/assets/vitruvian-man.png';
// StatPlannerDialog has moved into the Trainer service panel.
import ItemTooltipCard from '@/components/items/ItemTooltipCard';
import { getEffectiveStats } from '@/features/inventory/hooks/useInventory';

import { STAT_CONTRIBUTIONS, type StatKey } from '@/features/character/utils/statContributions';
import { GemPouch } from '@/features/inventory/components/GemPouch';
import { MaterialsSection } from '@/features/inventory/components/MaterialsSection';
import { useMaterials } from '@/features/inventory/hooks/useMaterials';
// import PortraitTab from './PortraitTab'; // disabled — feature coming later
import ClassBondRow from './ClassBondRow';
import AbilityLoadoutTab from './AbilityLoadoutTab';
import type { AbilityLoadoutState } from '@/hooks/useAbilityLoadout';


interface Props {
  character: Character;
  equipped: InventoryItem[];
  unequipped: InventoryItem[];
  equipmentBonuses: Record<string, number>;
  equipmentLockReason?: string | null;
  onEquip: (inventoryId: string, slot: string) => void;
  onUnequip: (inventoryId: string) => void;
  onDrop: (inventoryId: string) => void;
  onDestroy?: (inventoryId: string) => void;
  onUseConsumable?: (inventoryId: string) => void;
  onTogglePin?: (inventoryId: string) => void;
  onOpenMap?: (inventoryId: string) => void;
  onOpenBestiary?: () => void;
  
  // Regen info
  isAtInn?: boolean;
  regenTick?: boolean;
  baseRegen?: number;
  itemHpRegen?: number;
  foodBuff?: { flatRegen: number; expiresAt: number };
  critBuff?: { bonus: number; expiresAt: number };
  battleCryBuff?: { damageReduction: number; critReduction: number; expiresAt: number } | null;
  poisonBuff?: { expiresAt: number } | null;
  damageBuff?: { expiresAt: number } | null;
  evasionBuff?: { dodgeChance: number; expiresAt: number; source?: 'cloak' | 'disengage' } | null;
  igniteBuff?: { expiresAt: number } | null;
  absorbBuff?: { shieldHp: number; expiresAt: number } | null;
  partyRegenBuff?: { healPerTick: number; expiresAt: number } | null;
  inspireBuff?: { hpPerTick: number; cpPerTick: number; expiresAt: number; durationMs: number; casterId: string } | null;
  inCombat?: boolean;
  actionBindings?: Record<string, string[]>;
  /** Per-character ability loadout state (owned by GamePage). */
  abilityLoadout?: AbilityLoadoutState;
  /** Transient soft glow on equipped Soulforged ring slots (fires on tier-up). */
  soulringGlow?: boolean;
  /** Latest committed wear/break event; matching inventory id pulses once. */
  equipmentDamageFlash?: { id: string; inventoryId: string } | null;
  // Stat allocation, respec, and Renown training are now handled exclusively
  // at trainer nodes via TrainerPanel. CharacterPanel only displays balances.

}

const RARITY_COLORS: Record<string, string> = {
  common: 'text-foreground',
  uncommon: 'text-elvish',
  rare: 'text-blue-400',
  unique: 'text-primary text-glow',
  soulforged: 'text-soulforged text-glow-soulforged',
};

const getItemColor = (item: { rarity: string; is_soulbound?: boolean }) =>
  item.is_soulbound ? 'text-soulforged text-glow-soulforged' : (RARITY_COLORS[item.rarity] || '');

const STAT_FULL_NAMES: Record<string, string> = {
  str: STAT_CONTRIBUTIONS.str.full, dex: STAT_CONTRIBUTIONS.dex.full, con: STAT_CONTRIBUTIONS.con.full,
  int: STAT_CONTRIBUTIONS.int.full, wis: STAT_CONTRIBUTIONS.wis.full, cha: STAT_CONTRIBUTIONS.cha.full,
};

const STAT_DESCRIPTIONS: Record<string, string> = {
  str: STAT_CONTRIBUTIONS.str.short, dex: STAT_CONTRIBUTIONS.dex.short, con: STAT_CONTRIBUTIONS.con.short,
  int: STAT_CONTRIBUTIONS.int.short, wis: STAT_CONTRIBUTIONS.wis.short, cha: STAT_CONTRIBUTIONS.cha.short,
};

const SLOT_LABELS: Record<string, string> = {
  main_hand: 'Main Hand', off_hand: 'Off Hand',
  head: 'Head', chest: 'Chest', gloves: 'Gloves', pants: 'Pants',
  ring: 'Ring', ring_2: 'Ring', trinket: 'Trinket',
};

function EquipSlot({ slot, item, blocked, onUnequip, locked, classKey, weaponProgression, badge, glow, equipmentDamageFlash }: {
  slot: string; item: InventoryItem | undefined; blocked: boolean; onUnequip: (id: string) => void; locked?: boolean;
  classKey?: string; weaponProgression?: import('@/shared/formulas/combat').WeaponProgressionConfig;
  badge?: React.ReactNode;
  glow?: boolean;
  equipmentDamageFlash?: { id: string; inventoryId: string } | null;
}) {
  const flashId = item && equipmentDamageFlash?.inventoryId === item.id ? equipmentDamageFlash.id : null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          key={flashId ?? 'stable'}
          data-durability-flash={flashId ?? undefined}
          className={`w-full flex items-center gap-2 px-2 py-1 border rounded transition-colors ${
            locked ? 'cursor-not-allowed opacity-60' : item && !blocked ? 'cursor-pointer' : ''
          } ${
            blocked ? 'border-border/30 bg-background/10 opacity-50' :
            item ? 'border-primary/50 bg-primary/5' : 'surface-row'
          } ${glow ? 'soulring-glow' : ''} ${flashId ? 'equipment-durability-flash' : ''}`}
          onClick={() => item && !blocked && !locked && onUnequip(item.id)}
        >
          <div className="text-[10px] text-muted-foreground capitalize w-16 shrink-0">{SLOT_LABELS[slot]}</div>
          {blocked ? (
            <div className="text-[10px] text-muted-foreground/50 flex-1">2H — blocked</div>
          ) : item ? (
            <>
              <div className={`text-[11px] font-display truncate flex-1 ${getItemColor(item.item)}`}>
                {item.item.name}
                {item.item.hands === 2 && <span className="text-[9px] text-muted-foreground ml-1">(2H)</span>}
              </div>
              {badge}
              <div className="text-[10px] text-muted-foreground tabular-nums shrink-0">{item.current_durability}%</div>
            </>
          ) : (
            <>
              {badge}
              <div className="text-[10px] text-muted-foreground/50 flex-1 text-right">Empty</div>
            </>
          )}
        </div>
      </TooltipTrigger>
      {item && !blocked && (
        <TooltipContent className="z-50 !bg-transparent !border-0 !shadow-none !p-0">
          <ItemTooltipCard
            item={item.item as any}
            weaponProgression={weaponProgression}
            classKey={classKey}
            durabilityPct={item.current_durability}
            appliedGems={item.applied_gems}
            statOverride={item.stat_override}
          />

        </TooltipContent>
      )}
    </Tooltip>
  );
}

// Duration constants for buff background calculation (in ms)
const BUFF_DURATIONS: Record<string, number> = {
  Potion: 120_000, Inspire: 90_000, Food: 300_000, 'Eagle Eye': 30_000, 'Battle Cry': 30_000, Envenom: 30_000, 'Arcane Surge': 25_000, 'Cloak of Shadows': 15_000, Ignite: 30_000, 'Force Shield': 20_000, Crescendo: 25_000,
};

export function ActiveBuffs({ isAtInn, foodBuff, critBuff, battleCryBuff, poisonBuff, damageBuff, evasionBuff, igniteBuff, absorbBuff, partyRegenBuff, inspireBuff }: { isAtInn?: boolean; foodBuff?: { flatRegen: number; expiresAt: number }; critBuff?: { bonus: number; expiresAt: number }; battleCryBuff?: { damageReduction: number; critReduction: number; expiresAt: number } | null; poisonBuff?: { expiresAt: number } | null; damageBuff?: { expiresAt: number } | null; evasionBuff?: { dodgeChance: number; expiresAt: number; source?: 'cloak' | 'disengage' } | null; igniteBuff?: { expiresAt: number } | null; absorbBuff?: { shieldHp: number; expiresAt: number } | null; partyRegenBuff?: { healPerTick: number; expiresAt: number } | null; inspireBuff?: { hpPerTick: number; cpPerTick: number; expiresAt: number; durationMs: number; casterId: string } | null }) {
  const [now, setNow] = useState(Date.now());
  const foodActive = foodBuff && now < foodBuff.expiresAt;
  const critActive = critBuff && now < critBuff.expiresAt;
  const acActive = battleCryBuff && now < battleCryBuff.expiresAt;
  const poisonActive = poisonBuff && now < poisonBuff.expiresAt;
  const dmgBuffActive = damageBuff && now < damageBuff.expiresAt;
  const evasionActive = evasionBuff && now < evasionBuff.expiresAt;
  const igniteActive = igniteBuff && now < igniteBuff.expiresAt;
  const absorbActive = absorbBuff && now < absorbBuff.expiresAt;
  const partyRegenActive = partyRegenBuff && now < partyRegenBuff.expiresAt;
  const inspireActive = inspireBuff && now < inspireBuff.expiresAt;

  useEffect(() => {
    if (!foodActive && !isAtInn && !critActive && !acActive && !poisonActive && !dmgBuffActive && !evasionActive && !igniteActive && !absorbActive && !partyRegenActive && !inspireActive) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [foodActive, isAtInn, critActive, acActive, poisonActive, dmgBuffActive, evasionActive, igniteActive, absorbActive, partyRegenActive, inspireActive]);

  const buffs: { label: string; detail: string; color: string; bgColor: string; pct: number }[] = [];

  if (isAtInn) {
    buffs.push({ label: 'Inn Rest', detail: '+10 regen', color: 'text-elvish', bgColor: 'bg-elvish/15', pct: 100 });
  }

  if (foodActive) {
    const dur = BUFF_DURATIONS['Food'] || 120_000;
    const pct = Math.max(0, Math.min(100, ((foodBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Food',
      detail: `+${foodBuff!.flatRegen} regen`,
      color: 'text-elvish',
      bgColor: 'bg-elvish/15',
      pct,
    });
  }

  if (critActive) {
    const dur = BUFF_DURATIONS['Eagle Eye'] || 30_000;
    const pct = Math.max(0, Math.min(100, ((critBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Eagle Eye',
      detail: `Crit ${20 - critBuff!.bonus}-20`,
      color: 'text-primary',
      bgColor: 'bg-primary/15',
      pct,
    });
  }

  if (acActive) {
    const dur = BUFF_DURATIONS['Battle Cry'] || 30_000;
    const pct = Math.max(0, Math.min(100, ((battleCryBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Battle Cry',
      detail: `DR ${Math.round(battleCryBuff!.damageReduction * 100)}%`,
      color: 'text-dwarvish',
      bgColor: 'bg-dwarvish/15',
      pct,
    });
  }

  if (poisonActive) {
    const dur = BUFF_DURATIONS['Envenom'] || 30_000;
    const pct = Math.max(0, Math.min(100, ((poisonBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Envenom',
      detail: '40% poison proc',
      color: 'text-elvish',
      bgColor: 'bg-elvish/15',
      pct,
    });
  }

  if (dmgBuffActive) {
    const dur = BUFF_DURATIONS['Arcane Surge'] || 25_000;
    const pct = Math.max(0, Math.min(100, ((damageBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Arcane Surge',
      detail: `dmg ↑ (scales with INT)`,
      color: 'text-elvish',
      bgColor: 'bg-elvish/15',
      pct,
    });
  }

  if (evasionActive) {
    const isDisengage = evasionBuff!.source === 'disengage';
    const dur = isDisengage ? 8_000 : (BUFF_DURATIONS['Cloak of Shadows'] || 15_000);
    const pct = Math.max(0, Math.min(100, ((evasionBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: isDisengage ? 'Disengage' : 'Cloak of Shadows',
      detail: isDisengage ? '100% dodge + next hit bonus' : '50% dodge',
      color: isDisengage ? 'text-accent' : 'text-primary',
      bgColor: isDisengage ? 'bg-accent/15' : 'bg-primary/15',
      pct,
    });
  }

  if (igniteActive) {
    const dur = BUFF_DURATIONS['Ignite'] || 30_000;
    const pct = Math.max(0, Math.min(100, ((igniteBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Ignite',
      detail: '40% burn proc',
      color: 'text-dwarvish',
      bgColor: 'bg-dwarvish/15',
      pct,
    });
  }

  if (absorbActive) {
    const dur = BUFF_DURATIONS['Force Shield'] || 20_000;
    const pct = Math.max(0, Math.min(100, ((absorbBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Force Shield',
      detail: `${absorbBuff!.shieldHp} HP`,
      color: 'text-primary',
      bgColor: 'bg-primary/15',
      pct,
    });
  }

  if (partyRegenActive) {
    const dur = BUFF_DURATIONS['Crescendo'] || 25_000;
    const pct = Math.max(0, Math.min(100, ((partyRegenBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Crescendo',
      detail: `+${partyRegenBuff!.healPerTick} HP/3s`,
      color: 'text-elvish',
      bgColor: 'bg-elvish/15',
      pct,
    });
  }

  if (inspireActive) {
    const dur = inspireBuff!.durationMs || 90_000;
    const pct = Math.max(0, Math.min(100, ((inspireBuff!.expiresAt - now) / dur) * 100));
    buffs.push({
      label: 'Inspire',
      detail: `+${inspireBuff!.hpPerTick} HP & +${inspireBuff!.cpPerTick} CP regen`,
      color: 'text-elvish',
      bgColor: 'bg-elvish/15',
      pct,
    });
  }


  if (buffs.length === 0) return (
    <div className="text-[9px] text-muted-foreground/40 italic">No buffs</div>
  );

  return (
    <div className="flex flex-wrap gap-1">
      {buffs.map(b => (
        <Tooltip key={b.label}>
          <TooltipTrigger asChild>
            <span
              className={`relative inline-flex items-center gap-0.5 px-1.5 py-1 rounded border border-border overflow-hidden text-sm font-display ${b.color} cursor-default`}
            >
              <span className={`absolute inset-0 ${b.bgColor} origin-left transition-transform duration-1000 ease-linear`} style={{ transform: `scaleX(${b.pct / 100})` }} />
              <span className="relative z-10">{b.label}</span>
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            <span className="font-display">{b.label}</span> — {b.detail}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

export default function CharacterPanel({
  character, equipped, unequipped, equipmentBonuses, onEquip, onUnequip, onDrop, onDestroy, onUseConsumable, onTogglePin, onOpenMap, onOpenBestiary,
  isAtInn, regenTick: _regenTick, baseRegen: _baseRegen = 1, itemHpRegen = 0, foodBuff, critBuff, battleCryBuff,
  poisonBuff, damageBuff, evasionBuff, igniteBuff, absorbBuff, partyRegenBuff, inspireBuff,
  inCombat = false, equipmentLockReason,
  actionBindings: _actionBindings,
  soulringGlow = false,
  equipmentDamageFlash = null,
  abilityLoadout,
}: Props) {
  const equipmentLocked = inCombat || !!equipmentLockReason;
  const [inventorySort, setInventorySort] = useState<'default' | 'name' | 'rarity' | 'type'>('default');
  const weaponProgression = useWeaponProgression();
  const { byCategory } = useMaterials(character.id);
  const ownedGems = (() => {
    const m: Record<string, number> = {};
    for (const e of byCategory('gem')) if (e.count > 0) m[e.key] = e.count;
    return m;
  })();
  const getEquippedInSlot = (slot: string) => equipped.find(i => i.equipped_slot === slot);
  const mainHandItem = getEquippedInSlot('main_hand');
  const isTwoHanded = mainHandItem && mainHandItem.item.hands === 2;
  const mainHandTag = mainHandItem?.item?.weapon_tag as string | undefined;
  const mainHandLevel = (mainHandItem?.item as any)?.level as number | null | undefined;
  const mainHandRarity = (mainHandItem?.item as any)?.rarity as string | null | undefined;
  const isProficient = !!(mainHandTag && CLASS_WEAPON_AFFINITY[character.class]?.includes(mainHandTag));
  const offHandItem = getEquippedInSlot('off_hand');
  const offHandTag = offHandItem?.item?.weapon_tag as string | undefined;
  const offHandIsShield = isShield(offHandTag);
  const offHandIsWeapon = isOffhandWeapon(offHandTag);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="h-full flex flex-col p-3 gap-section overflow-y-auto">
        {/* Name & Identity */}
        <div className="text-center gap-row">
          <h2 className="t-display-lg text-lg">{character.name}{character.family_name ? ` ${character.family_name}` : ''}</h2>
          {(() => {
            const isKing = !!character.king_slayer_at;
            const title = getCharacterTitle(character.level, character.gender, isKing);
            return title ? (
              <p className={`t-label ${isKing ? 'text-soulforged text-glow-soulforged' : 'text-primary/70'}`}>{title}</p>
            ) : null;
          })()}
          <p className="t-meta">
            {RACE_LABELS[character.race]} {CLASS_LABELS[character.class]} — Lvl {character.level}
          </p>
        </div>

        {onOpenBestiary && <Button type="button" variant="ghost" size="sm" onClick={onOpenBestiary} className="h-7 gap-1.5 self-center text-xs">
          <BookOpen className="h-3.5 w-3.5" />Bestiary
        </Button>}

        {/* Tabs: Equipment & Attributes */}
        <Tabs defaultValue="equipment" className="gap-row">
          <TabsList className="h-7 w-full bg-surface-3/60 p-0.5">
            <TabsTrigger value="equipment" className="t-label text-[10px] tracking-wide h-6 flex-1 data-[state=active]:text-primary">Equipment</TabsTrigger>
            <TabsTrigger value="inventory" className="t-label text-[10px] tracking-wide h-6 flex-1 data-[state=active]:text-primary">
              Inventory
            </TabsTrigger>
            <TabsTrigger value="attributes" className="t-label text-[10px] tracking-wide h-6 flex-1 relative data-[state=active]:text-primary">
              Attributes
              {character.unspent_stat_points > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
              )}
            </TabsTrigger>
            <TabsTrigger value="abilities" className="t-label text-[10px] tracking-wide h-6 flex-1 data-[state=active]:text-primary">Spellbook</TabsTrigger>
            {/* Portrait tab temporarily disabled — feature coming later. */}
          </TabsList>

          {/* Gold — always visible */}
          <div className="flex justify-center">
            <span className="t-numeric text-primary text-xs">Gold {character.gold}</span>
          </div>

          {/* Tab content */}
          <div>
            {/* Equipment */}
            <TabsContent value="equipment" className="mt-0">
              <div className="flex flex-col gap-1">
                <EquipSlot
                  slot="main_hand" item={getEquippedInSlot('main_hand')} blocked={false}
                  onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash}
                  badge={isProficient ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-[9px] font-display bg-primary/20 text-primary border border-primary/30 rounded px-1 whitespace-nowrap cursor-help shrink-0">Proficient</span>
                      </TooltipTrigger>
                      <TooltipContent side="left" className="text-xs">+1 Hit, +10% Damage ({WEAPON_TAG_LABELS[mainHandTag!] || mainHandTag})</TooltipContent>
                    </Tooltip>
                  ) : undefined}
                />
                <EquipSlot
                  slot="off_hand" item={getEquippedInSlot('off_hand')} blocked={!!isTwoHanded}
                  onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash}
                  badge={offHandIsShield ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-[9px] font-display bg-accent/20 text-accent-foreground border border-accent/30 rounded px-1 whitespace-nowrap cursor-help shrink-0"> Shield</span>
                      </TooltipTrigger>
                      <TooltipContent side="left" className="text-xs">+1 AC, +5% Crit Resistance, Block chance</TooltipContent>
                    </Tooltip>
                  ) : undefined}
                />
                <EquipSlot slot="head" item={getEquippedInSlot('head')} blocked={false} onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash} />
                <EquipSlot slot="chest" item={getEquippedInSlot('chest')} blocked={false} onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash} />
                <EquipSlot slot="gloves" item={getEquippedInSlot('gloves')} blocked={false} onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash} />
                <EquipSlot slot="pants" item={getEquippedInSlot('pants')} blocked={false} onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash} />
                <EquipSlot slot="trinket" item={getEquippedInSlot('trinket')} blocked={false} onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash} />
                <EquipSlot slot="ring" item={getEquippedInSlot('ring')} blocked={false} onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash} glow={soulringGlow && !!getEquippedInSlot('ring')?.item?.is_soulbound} />
                <EquipSlot slot="ring_2" item={getEquippedInSlot('ring_2')} blocked={false} onUnequip={onUnequip} locked={equipmentLocked} classKey={character.class} weaponProgression={weaponProgression} equipmentDamageFlash={equipmentDamageFlash} glow={soulringGlow && !!getEquippedInSlot('ring_2')?.item?.is_soulbound} />
              </div>

              {/* Belt-potion system removed with the belt slot. */}



              {/* Materials (salvage + gems + future) */}
              <div className="mt-2 gap-group rounded surface-row p-2">
                <div className="t-label flex items-center gap-1">
                  <Package className="w-3 h-3 shrink-0" aria-hidden />
                  Material Pouch
                </div>
                <MaterialsSection characterId={character.id} />
                <GemPouch owned={ownedGems} showEmpty={false} />
              </div>

              {/* Consumables & Quest Items */}
              {(() => {
                const bagItems = unequipped;
                const consumableAndQuestItems = bagItems.filter(i => i.item.item_type === 'consumable' || i.item.item_type === 'quest');
                if (consumableAndQuestItems.length === 0) return null;
                const grouped: { representative: InventoryItem; all: InventoryItem[] }[] = [];
                const map = new Map<string, InventoryItem[]>();
                for (const inv of consumableAndQuestItems) {
                  const key = inv.item_id;
                  if (!map.has(key)) { map.set(key, []); grouped.push({ representative: inv, all: map.get(key)! }); }
                  map.get(key)!.push(inv);
                }
                return (
                  <div className="mt-3 flex flex-col">
                    <h3 className="t-label mb-1.5">
                      Consumables <span className="t-numeric text-xs ml-1">{consumableAndQuestItems.length}</span>
                    </h3>
                    <div className="gap-row">
                      {grouped.map(({ representative: inv, all }) => {
                        const isBroken = inv.current_durability <= 0;
                        return (
                          <div key={inv.item_id} className={`flex items-center justify-between p-1.5 rounded surface-row text-xs ${isBroken ? 'opacity-50' : ''}`}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className={`font-display truncate flex-1 cursor-help ${getItemColor(inv.item)}`}>
                                  {inv.is_pinned && <Pin className="inline h-3 w-3 text-primary mr-0.5" />}
                                  {inv.item.name}
                                  {all.length > 1 && <span className="text-[9px] text-muted-foreground ml-1">×{all.length}</span>}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent className="z-50 !bg-transparent !border-0 !shadow-none !p-0">
                                <ItemTooltipCard item={inv.item as any} qty={all.length} appliedGems={inv.applied_gems} statOverride={inv.stat_override} />
                              </TooltipContent>
                            </Tooltip>
                            <div className="flex gap-0.5 shrink-0 ml-1">
                              {!isBroken && inv.item.item_type === 'consumable' && ((inv.item.stats?.hp as number) > 0 || (inv.item.stats?.hp_regen as number) > 0) && onUseConsumable && !inCombat && (
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                  onClick={() => onUseConsumable(all[0].id)}>
                                  <Heart className="w-3 h-3 text-blood" />
                                </Button>
                              )}
                              {inv.item.item_type === 'quest' && (inv.item as any).map_target_node_id && onOpenMap && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                      onClick={() => onOpenMap(all[0].id)}>
                                      <MapIcon className="h-3 w-3" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="text-xs">Open map</TooltipContent>
                                </Tooltip>
                              )}
                              {!inv.item.is_soulbound && onTogglePin && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                      onClick={() => onTogglePin(all[0].id)}>
                                      {inv.is_pinned ? <PinOff className="w-3 h-3 text-primary" /> : <Pin className="w-3 h-3 text-muted-foreground" />}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="text-xs">{inv.is_pinned ? 'Unpin (allow selling)' : 'Pin (prevent selling)'}</TooltipContent>
                                </Tooltip>
                              )}
                              {!inv.item.is_soulbound && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                      onClick={() => onDrop(all[0].id)}>
                                      <ArrowDownToLine className="w-3 h-3 text-muted-foreground" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent side="top" className="text-xs">Drop on ground</TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </TabsContent>

            {/* Inventory Tab */}
            <TabsContent value="inventory" className="mt-0">
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-1.5">
                  {(() => {
                    const bagItems = unequipped;
                    const inventoryItems = bagItems.filter(i => i.item.item_type !== 'consumable' && i.item.item_type !== 'quest');
                    const bagWeight = getBagWeight(bagItems);
                    const effectiveStr = character.str + (equipmentBonuses.str || 0);
                    const capacity = getCarryCapacity(effectiveStr);
                    const isOver = bagWeight > capacity;
                    return (
                      <h3 className="t-label">
                        Items <span className="t-numeric text-xs ml-1">{inventoryItems.length}</span> — <span className={`t-numeric text-xs ${isOver ? 'text-destructive' : ''}`}>{bagWeight}/{capacity}{isOver ? '' : ''}</span>
                      </h3>
                    );
                  })()}
                  <button
                    onClick={() => setInventorySort(prev => prev === 'default' ? 'name' : prev === 'name' ? 'rarity' : prev === 'rarity' ? 'type' : 'default')}
                    className="flex items-center gap-0.5 text-[9px] text-muted-foreground hover:text-foreground transition-colors"
                    title="Sort inventory"
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    <span className="capitalize">{inventorySort === 'default' ? '' : inventorySort}</span>
                  </button>
                </div>
                <div className="gap-row">
                  {(() => {
                    const bagItems = unequipped;
                    const inventoryItems = bagItems.filter(i => i.item.item_type !== 'consumable' && i.item.item_type !== 'quest');
                    if (inventoryItems.length === 0) return <p className="text-[10px] text-muted-foreground/50 italic">Empty</p>;
                    const grouped: { representative: InventoryItem; all: InventoryItem[] }[] = [];
                    const map = new Map<string, InventoryItem[]>();
                    for (const inv of inventoryItems) {
                      const key = inv.item_id;
                      if (!map.has(key)) { map.set(key, []); grouped.push({ representative: inv, all: map.get(key)! }); }
                      map.get(key)!.push(inv);
                    }
                    const RARITY_ORDER: Record<string, number> = { common: 0, uncommon: 1, rare: 2, unique: 3 };
                    if (inventorySort === 'name') {
                      grouped.sort((a, b) => a.representative.item.name.localeCompare(b.representative.item.name));
                    } else if (inventorySort === 'rarity') {
                      grouped.sort((a, b) => (RARITY_ORDER[b.representative.item.rarity] ?? 0) - (RARITY_ORDER[a.representative.item.rarity] ?? 0));
                    } else if (inventorySort === 'type') {
                      grouped.sort((a, b) => a.representative.item.item_type.localeCompare(b.representative.item.item_type));
                    }
                    return grouped.map(({ representative: inv, all }) => {
                      const isBroken = inv.current_durability <= 0;
                      return (
                      <div key={inv.item_id} className={`flex items-center justify-between p-1.5 rounded surface-row text-xs ${isBroken ? 'opacity-50' : ''}`}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className={`font-display truncate flex-1 cursor-help ${getItemColor(inv.item)}`}>
                              {inv.is_pinned && <Pin className="inline h-3 w-3 text-primary mr-0.5" />}
                              {isBroken && <TriangleAlert className="inline h-3 w-3 text-destructive mr-1" />}
                              {inv.item.name}
                              {all.length > 1 && <span className="text-[9px] text-muted-foreground ml-1">×{all.length}</span>}
                              {inv.item.hands && <span className="text-[9px] text-muted-foreground ml-1">({inv.item.hands}H)</span>}
                              {isBroken && <span className="text-[9px] text-destructive ml-1">(Broken)</span>}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent className="z-50 !bg-transparent !border-0 !shadow-none !p-0">
                            {(() => {
                              // Build comparison
                              let comparison: { label: string; diffs: { key: string; diff: number }[] } | null = null;
                              if (inv.item.slot) {
                                const isTwoHandedItem = inv.item.hands === 2;
                                const currentlyEquipped = equipped.find(e => e.equipped_slot === inv.item.slot);
                                const newStats = getEffectiveStats(inv);
                                const oldStats: Record<string, number> = {};
                                if (isTwoHandedItem) {
                                  const mh = equipped.find(e => e.equipped_slot === 'main_hand');
                                  const oh = equipped.find(e => e.equipped_slot === 'off_hand');
                                  for (const it of [mh, oh]) {
                                    if (it) for (const [k, v] of Object.entries(getEffectiveStats(it))) oldStats[k] = (oldStats[k] || 0) + (v as number);
                                  }
                                } else {
                                  const mh = equipped.find(e => e.equipped_slot === 'main_hand');
                                  const mainIs2H = mh && mh.item.hands === 2;
                                  if (mainIs2H && (inv.item.slot === 'main_hand' || inv.item.slot === 'off_hand')) {
                                    for (const [k, v] of Object.entries(getEffectiveStats(mh!))) oldStats[k] = (v as number) || 0;
                                  } else if (currentlyEquipped) {
                                    for (const [k, v] of Object.entries(getEffectiveStats(currentlyEquipped))) oldStats[k] = (v as number) || 0;
                                  }
                                }

                                const allKeys = new Set([...Object.keys(newStats), ...Object.keys(oldStats)]);
                                const diffs: { key: string; diff: number }[] = [];
                                for (const k of allKeys) {
                                  const nv = (newStats[k] as number) || 0;
                                  const ov = oldStats[k] || 0;
                                  if (nv - ov !== 0) diffs.push({ key: k, diff: nv - ov });
                                }
                                if (diffs.length > 0) {
                                  const label = isTwoHandedItem
                                    ? (equipped.find(e => e.equipped_slot === 'main_hand') || equipped.find(e => e.equipped_slot === 'off_hand') ? 'main + off hand' : 'empty slots')
                                    : (currentlyEquipped ? currentlyEquipped.item.name : 'empty slot');
                                  comparison = { label, diffs };
                                }
                              }
                              return (
                                <ItemTooltipCard
                                  item={inv.item as any}
                                  weaponProgression={weaponProgression}
                                  classKey={character.class}
                                  durabilityPct={inv.current_durability}
                                  qty={all.length}
                                  isBroken={isBroken}
                                  comparison={comparison}
                                  appliedGems={inv.applied_gems}
                                  statOverride={inv.stat_override}
                                />
                              );

                            })()}
                          </TooltipContent>
                        </Tooltip>
                        <div className="flex gap-0.5 shrink-0 ml-1">
                          {!isBroken && !equipmentLocked && inv.item.slot && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                  onClick={() => onEquip(all[0].id, inv.item.slot!)}>
                                  <Shield className="w-3 h-3 text-primary" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">
                                {inv.item.slot === 'main_hand' ? 'Equip Main Hand' : `Equip ${SLOT_LABELS[inv.item.slot] || inv.item.slot}`}
                              </TooltipContent>
                            </Tooltip>
                          )}
                          {/* Treat a missing `hands` value as one-handed — many unique
                              weapons never had the column set, and they were losing the
                              off-hand equip action entirely. */}
                          {!isBroken && !equipmentLocked && inv.item.slot === 'main_hand' && (inv.item.hands ?? 1) === 1 && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                  onClick={() => onEquip(all[0].id, 'off_hand')}>
                                  <Shield className="w-3 h-3 text-accent-foreground" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">Equip Off Hand</TooltipContent>
                            </Tooltip>
                          )}
                          {!isBroken && !equipmentLocked && inv.item.slot === 'ring' && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                  onClick={() => onEquip(all[0].id, 'ring_2')}>
                                  <Shield className="w-3 h-3 text-accent-foreground" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">Equip Ring 2</TooltipContent>
                            </Tooltip>
                          )}
                          {!inv.item.is_soulbound && onTogglePin && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                  onClick={() => onTogglePin(all[0].id)}>
                                  {inv.is_pinned ? <PinOff className="w-3 h-3 text-primary" /> : <Pin className="w-3 h-3 text-muted-foreground" />}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">{inv.is_pinned ? 'Unpin (allow selling)' : 'Pin (prevent selling)'}</TooltipContent>
                            </Tooltip>
                          )}
                          {!inv.item.is_soulbound && !inCombat && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                  onClick={() => onDrop(all[0].id)}>
                                  <ArrowDownToLine className="w-3 h-3 text-muted-foreground" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">Drop on ground</TooltipContent>
                            </Tooltip>
                          )}
                          {onDestroy && !inv.item.is_soulbound && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button size="sm" variant="ghost" className="h-5 w-5 p-0"
                                  onClick={() => onDestroy(all[0].id)}>
                                  <Trash2 className="w-3 h-3 text-destructive" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">Destroy permanently</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="attributes" className="mt-0">
              <div className="gap-group.5">
                {/* Base stats — single column: STR, DEX, CON, INT, WIS, CHA */}
                {(character.unspent_stat_points > 0 || (character.respec_points || 0) > 0) && (
                  <div className="text-[10px] font-display text-center py-1 px-2 bg-primary/10 rounded border border-primary/20 gap-row">
                    <div className="flex justify-center gap-3 items-center">
                      {character.unspent_stat_points > 0 && (
                        <span className="text-primary">{character.unspent_stat_points} stat point{character.unspent_stat_points > 1 ? 's' : ''}</span>
                      )}
                      {(character.respec_points || 0) > 0 && (
                        <span className="text-chart-5">{character.respec_points} respec point{(character.respec_points || 0) > 1 ? 's' : ''}</span>
                      )}
                    </div>
                    <p className="text-muted-foreground italic">Visit a Trainer to spend them.</p>
                  </div>
                )}
                <div className="space-y-0">
                  {['str', 'dex', 'con', 'int', 'wis', 'cha'].map(stat => {
                    const base = (character as any)[stat] as number;
                    const bonus = equipmentBonuses[stat] || 0;
                    const effective = base + bonus;
                    const renown = ((character.bhp_trained || {}) as Record<string, number>)[stat] || 0;
                    const basePoints = base - renown;
                    // Calculate non-manual base: creation stats + class level bonuses
                    const creationStats = calculateStats(character.race, character.class);
                    const levelBonuses = CLASS_LEVEL_BONUSES[character.class] || {};
                    const levelBonusTotal = Math.floor((character.level - 1) / 3) * (levelBonuses[stat] || 0);
                    const nonManualBase = (creationStats[stat] || 8) + levelBonusTotal;
                    const manualPoints = basePoints - nonManualBase;
                    
                    // Derive contributions live from formula functions (single source of truth)
                    const contributions = STAT_CONTRIBUTIONS[stat as StatKey]?.effects ?? [];
                    const derivedLines = contributions.map(eff => `${eff.label}: ${eff.value(effective, character.level)}`);
                    
                    return (
                      <Tooltip key={stat}>
                        <TooltipTrigger asChild>
                          <div className="flex items-center justify-between text-xs py-0.5 px-1 rounded hover:bg-accent/30 cursor-help">
                            <span className="flex items-center gap-1">
                              {/* Stat allocation moved to Trainer panel */}
                              <span className="font-display text-foreground">{STAT_FULL_NAMES[stat]}</span>
                            </span>
                            <span className="flex gap-1.5 t-numeric text-xs">
                              <span>{basePoints}</span>
                              <span className="text-elvish w-5 text-right">{renown > 0 ? `+${renown}` : ''}</span>
                              <span className="t-numeric-pos w-5 text-right">{bonus > 0 ? `+${bonus}` : ''}</span>
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent className="bg-popover border-border z-50">
                          <p className="font-display text-sm">{STAT_FULL_NAMES[stat]}</p>
                          <p className="text-xs text-muted-foreground">{STAT_DESCRIPTIONS[stat]}</p>
                          <p className="text-[10px] text-muted-foreground">
                            Base {basePoints}
                            {renown > 0 && <> + Renown {renown}</>}
                            {bonus > 0 && <> + Gear {bonus}</>}
                            {' '}= {effective}
                          </p>
                          {derivedLines.length > 0 && (
                            <div className="mt-0.5 border-t border-border-subtle/50 pt-0.5 space-y-0">
                              {derivedLines.map((line, i) => (
                                <p key={i} className="text-[10px] text-chart-2">{line}</p>
                              ))}
                            </div>
                          )}
                          {manualPoints > 0 && <p className="text-[10px] text-chart-5 mt-0.5">{manualPoints} manually allocated</p>}
                          {renown > 0 && (
                            <p className="text-[10px] text-elvish mt-0.5"> +{renown} Renown trained</p>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>

                {/* Renown Balance + Lifetime */}
                {(character.bhp > 0 || (character.rp_total_earned || 0) > 0 || character.level >= 30) && (
                  <div className="gap-row">
                    <div className="flex items-center justify-between text-xs px-1 py-0.5 bg-elvish/10 rounded border border-elvish/20">
                      <span className="font-display text-elvish"> Available Renown</span>
                      <span className="font-display text-elvish tabular-nums">{character.bhp || 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs px-1 py-0.5 bg-elvish/5 rounded border border-elvish/10">
                      <span className="font-display text-elvish/80">Lifetime Renown</span>
                      <span className="font-display text-elvish/80 tabular-nums">{character.rp_total_earned || 0}</span>
                    </div>
                  </div>
                )}

                {/* Derived Stats */}
                {(() => {
                  const now = Date.now();
                  const battleCryActive = battleCryBuff && now < battleCryBuff.expiresAt;
                  const critBuffActive = critBuff && now < critBuff.expiresAt;
                  const reservedBuffs = ((character as any).reserved_buffs ?? {}) as Record<string, unknown>;
                  const eagleEyeActive = !!reservedBuffs.eagle_eye;
                  const evasionActive = evasionBuff && now < evasionBuff.expiresAt;
                  const dmgBuffActive = damageBuff && now < damageBuff.expiresAt;
                  const absorbActive = absorbBuff && now < absorbBuff.expiresAt;
                  
                  const poisonActive = poisonBuff && now < poisonBuff.expiresAt;
                  const igniteActive = igniteBuff && now < igniteBuff.expiresAt;

                  const eStr = character.str + (equipmentBonuses.str || 0);
                  const eCon = character.con + (equipmentBonuses.con || 0);
                  const eDex = character.dex + (equipmentBonuses.dex || 0);
                  const eInt = character.int + (equipmentBonuses.int || 0);
                  const eWis = character.wis + (equipmentBonuses.wis || 0);
                  const eCha = character.cha + (equipmentBonuses.cha || 0);
                  const hpRegen = getStatRegen(eCon) + (itemHpRegen || 0);
                  const maxCp = getEffectiveMaxCp(character.level, character.int, equipmentBonuses);
                  const maxMp = getEffectiveMaxMp(character.level, character.con, equipmentBonuses);
                  const baseCpRegen = getCpRegen(eWis);
                  const mpRegen = getMpRegenRate(eCon);

                  // Regen — additive only, no multipliers
                  const foodBuffActive = foodBuff && now < foodBuff.expiresAt;
                  const partyRegenActive = partyRegenBuff && now < partyRegenBuff.expiresAt;
                  const inspireActive = inspireBuff && now < inspireBuff.expiresAt;
                  const innFlat = isAtInn ? 10 : 0;
                  const milestoneHpFlat = (() => { if (character.level >= 40) return 10; if (character.level >= 35) return 8; if (character.level >= 30) return 6; if (character.level >= 25) return 4; if (character.level >= 20) return 2; return 0; })();
                  const effectiveHpRegen = Math.max(Math.floor(hpRegen + milestoneHpFlat + (foodBuffActive ? foodBuff!.flatRegen : 0) + innFlat + (partyRegenActive ? partyRegenBuff!.healPerTick : 0) + (inspireActive ? inspireBuff!.hpPerTick : 0)), 1);
                  const hpRegenBuffed = foodBuffActive || partyRegenActive || milestoneHpFlat > 0 || isAtInn;

                  // ENG-ATTR-003: class primary drives basic accuracy and damage.
                  const primary = getClassPrimaryValue(character.class, {
                    str: eStr, dex: eDex, con: eCon, int: eInt, wis: eWis, cha: eCha,
                  });
                  const weaponDie = getWeaponDieForItem(mainHandTag ?? null, isTwoHanded ? 2 : 1, mainHandLevel ?? null, weaponProgression, mainHandRarity ?? null);
                  const dmgMod = primary / 2;
                  const hitMod = getAccuracyBonus(primary);
                  const proficiency = getAccuracyProficiency(character.level);
                  const dexCrit = getDexCritBonus(eDex);
                  const baseCritRange = getClassCritRange(character.class) - dexCrit;
                  const eagleEyeBonus = eagleEyeActive
                    ? Math.max(1, Math.min(5, Math.floor(Math.max(0, eDex) * 0.25)))
                    : 0;
                  const critStanceActive = eagleEyeActive || !!critBuffActive;
                  const critBonusAmount = eagleEyeActive ? eagleEyeBonus : (critBuffActive ? critBuff!.bonus : 0);
                  const effectiveCrit = baseCritRange - critBonusAmount;
                  const wisAntiCritChance = getWisAntiCrit(eWis) + (offHandIsShield ? SHIELD_ANTI_CRIT_BONUS : 0);
                  const strFloor = getStrDamageFloor(primary);
                  const sellMult = getChaSellMultiplier(eCha);
                  const buyDisc = getChaBuyDiscount(eCha);

                  const totalAC = getEffectiveAC(character.class, character.dex, equipmentBonuses, offHandIsShield);

                   const affinityHit = isProficient ? 1 : 0;
                   const totalHitBonus = proficiency + hitMod + affinityHit;
                   const sameLevelAC = Math.round(10 + character.level * 0.575 + 2);
                   // Player hit chance vs same-level regular creature
                   const playerCritThreshold = 20 - dexCrit;
                   const playerCritHits = 20 - playerCritThreshold + 1;
                   const playerRollNeeded = sameLevelAC - totalHitBonus;
                   const playerNormalFloor = Math.max(2, playerRollNeeded);
                   const playerNormalCeiling = playerCritThreshold - 1;
                   const playerNormalHits = playerNormalCeiling >= playerNormalFloor ? playerNormalCeiling - playerNormalFloor + 1 : 0;
                   const totalHits = Math.min(19, playerCritHits + playerNormalHits);
                   const hitChance = Math.round((totalHits / 20) * 100);

                   // Creature hit chance vs player AC (same-level regular creature)
                   const creatureBaseStat = Math.round(10 + character.level * 0.7);
                   const creatureAtkMod = Math.floor((creatureBaseStat - 10) / 2) + getCreatureAttackBonus(character.level);
                   const creatureDexStat = Math.round(10 + character.level * 0.7 - 1);
                   const creatureCritBonus = getDexCritBonus(creatureDexStat);
                   const creatureCritThreshold = 20 - creatureCritBonus;
                   const crCritHits = 20 - creatureCritThreshold + 1;
                   const crRollNeeded = totalAC - creatureAtkMod;
                   const crNormalFloor = Math.max(2, crRollNeeded);
                   const crNormalCeiling = creatureCritThreshold - 1;
                   const crNormalHits = crNormalCeiling >= crNormalFloor ? crNormalCeiling - crNormalFloor + 1 : 0;
                   const creatureTotalHits = Math.min(19, crCritHits + crNormalHits);
                   const getHitChance = Math.round((creatureTotalHits / 20) * 100);

                   // Evasion buff dodge bonus
                   const baseDodge = 100 - getHitChance;
                   const effectiveDodge = evasionActive ? Math.min(100, baseDodge + Math.round(evasionBuff!.dodgeChance * 100)) : baseDodge;

                   const atkSpeed = '2.0';

                  // Damage multiplier text
                  const dmgMultParts: string[] = [];
                  if (dmgBuffActive) dmgMultParts.push(`Arcane Surge (scales with INT)`);

                  type DerivedRow = { label: string; value: string; tip: string; buffed?: boolean; buffColor?: string };

                  const poolRows: DerivedRow[] = [
                    (() => { const effMaxHp = getEffectiveMaxHp(character.class, character.con, character.level, equipmentBonuses); return { label: 'Max HP', value: `${effMaxHp}${absorbActive ? ` (+${absorbBuff!.shieldHp})` : ''}`, tip: `Base ${character.max_hp} + gear bonuses${absorbActive ? ` + ${absorbBuff!.shieldHp} Force Shield` : ''}`, buffed: !!absorbActive, buffColor: 'text-primary' }; })(),
                    { label: 'HP Regen', value: `${effectiveHpRegen}/tick`, tip: `Base ${hpRegen}${foodBuffActive ? ` + ${foodBuff!.flatRegen} food` : ''}${isAtInn ? ' + 10 inn' : ''}${milestoneHpFlat > 0 ? ` + ${milestoneHpFlat} milestone` : ''}${partyRegenActive ? ` + ${partyRegenBuff!.healPerTick} Crescendo` : ''}${inspireActive ? ` + ${inspireBuff!.hpPerTick} Inspire` : ''} (every 4s)`, buffed: hpRegenBuffed || inspireActive, buffColor: 'text-elvish' },
                     { label: 'Max CP', value: `${maxCp}`, tip: `30 + (level-1)×3 + INT + WIS` },
                     (() => {
                       const foodCpBonus = foodBuffActive ? foodBuff!.flatRegen : 0;
                       const milestoneCpFlat = (() => { const l = character.level; if (l >= 40) return 5; if (l >= 35) return 4; if (l >= 30) return 3; if (l >= 25) return 2; if (l >= 20) return 1; return 0; })();
                       const inspireCpBonus = inspireActive ? inspireBuff!.cpPerTick : 0;
                       const effectiveCpRegen = Math.max(Math.floor(baseCpRegen + foodCpBonus + innFlat + milestoneCpFlat + inspireCpBonus), 1);
                       const cpRegenBuffed = foodBuffActive || isAtInn || inspireActive;
                       return { label: 'CP Regen', value: `${effectiveCpRegen}/tick`, tip: `Base ${baseCpRegen}${foodBuffActive ? ` + ${foodCpBonus} food` : ''}${isAtInn ? ' + 10 inn' : ''}${milestoneCpFlat > 0 ? ` + ${milestoneCpFlat} milestone` : ''}${inspireActive ? ` + ${inspireCpBonus} Inspire` : ''} (every 4s)`, buffed: cpRegenBuffed, buffColor: 'text-elvish' } as DerivedRow;
                     })(),
                    { label: 'Max Stamina', value: `${maxMp}`, tip: `100 + CON×5 + (level-1)×2` },
                    (() => {
                      const baseMpPerTick = mpRegen * 2; // game loop applies ×2 per 4s tick
                      const effectiveMpRegen = baseMpPerTick + innFlat;
                      return { label: 'Stamina Regen', value: `${effectiveMpRegen}/tick`, tip: `${baseMpPerTick} from CON${isAtInn ? ' + 10 inn' : ''} (every 4s)`, buffed: isAtInn, buffColor: 'text-elvish' } as DerivedRow;
                    })(),
                  ];

                  const offenseRows: DerivedRow[] = [
                    { label: 'Attack', value: `1d${weaponDie} +${Math.floor(dmgMod)}${isProficient ? '' : ''}${dmgMultParts.length > 0 ? ' ✦' : ''}`, tip: `Autoattack damage: 1d${weaponDie} weapon die + class primary/2${isTwoHanded ? ' (two-handed)' : ''}${mainHandTag ? '' : ' (unarmed)'}\nAccuracy uses the same class primary; DEX still owns critical range.${isProficient ? '\n Proficient: +1 Hit, ×1.10 Damage' : ''}${dmgMultParts.length > 0 ? '\n' + dmgMultParts.join(', ') : ''}`, buffed: dmgMultParts.length > 0, buffColor: 'text-elvish' },
                    { label: 'Atk Speed', value: `${atkSpeed}s`, tip: `Fixed 2.0s heartbeat` },
                    { label: 'Hit Chance', value: `${hitChance}%`, tip: `d20 + ${proficiency} proficiency + ${hitMod} class-primary accuracy${affinityHit ? ' + 1 Affinity' : ''} → ${hitChance}% vs same-level creature (AC ${sameLevelAC})\n(Basic damage and accuracy use class primary. Wayfarer uses the highest of STR, DEX and INT.)` },
                    { label: 'Crit Range', value: effectiveCrit === 20 ? '20' : `${effectiveCrit}–20`, tip: `${dexCrit > 0 ? `+${dexCrit} from DEX` : 'DEX 7+ widens crit range'}${critStanceActive ? `, +${critBonusAmount} Eagle Eye` : ''}`, buffed: critStanceActive, buffColor: 'text-primary' },
                    { label: 'Min Damage', value: strFloor > 0 ? `+${strFloor}` : '–', tip: strFloor > 0 ? 'From class primary: minimum damage floor on basic attacks' : 'Class primary 8+ for minimum damage floor on basic attacks' },
                  ];

                  // Off-hand info row
                  if (offHandIsWeapon) {
                    offenseRows.push({ label: 'Off-Hand', value: `${Math.round(OFFHAND_DAMAGE_MULT * 100)}% dmg`, tip: `Bonus attack each tick at ${Math.round(OFFHAND_DAMAGE_MULT * 100)}% of main-hand base damage (separate hit roll, can crit)` });
                  } else if (offHandIsShield) {
                    offenseRows.push({ label: 'Off-Hand', value: 'Shield', tip: `+${SHIELD_AC_BONUS} AC, +${Math.round(SHIELD_ANTI_CRIT_BONUS * 100)}% Crit Resistance, Block chance (no bonus attack)` });
                  }

                  // Procs line
                  if (poisonActive || igniteActive) {
                    const procs: string[] = [];
                    if (poisonActive) procs.push('40% Poison');
                    if (igniteActive) procs.push('40% Ignite');
                    offenseRows.push({ label: 'Procs', value: procs.join(' / '), tip: procs.join(', ') + ' on hit', buffed: true, buffColor: 'text-elvish' });
                  }

                  // Shield block stats (boosted by Shield Wall stance — STR chance, CON amount)
                  const shieldWallActive = !!((character as any).reserved_buffs && (character as any).reserved_buffs.shield_wall);
                  const baseBlockChance = offHandIsShield ? getShieldBlockChance(eDex) : 0;
                  const baseBlockAmount = offHandIsShield ? getShieldBlockAmount(character.str + (equipmentBonuses.str || 0)) : 0;
                  const swChanceBonus = shieldWallActive ? getShieldWallChanceBonus(eStr) : 0;
                  const swAmountBonus = shieldWallActive ? getShieldWallAmountBonus(eCon) : 0;
                  const blockChance = Math.min(0.95, baseBlockChance + swChanceBonus);
                  const blockAmount = baseBlockAmount + swAmountBonus;

                  const defenseRows: DerivedRow[] = [
                    { label: 'AC', value: `${totalAC}`, tip: `Base ${totalAC}${offHandIsShield ? ' (incl. +1 Shield)' : ''} vs regular creature atk +${creatureAtkMod}` },
                    ...(battleCryActive ? [{ label: 'Dmg Reduction', value: `${Math.round(battleCryBuff!.damageReduction * 100)}%`, tip: `Battle Cry reduces incoming damage by ${Math.round(battleCryBuff!.damageReduction * 100)}%. Crits reduced by additional ${Math.round(battleCryBuff!.critReduction * 100)}%.`, buffed: true, buffColor: 'text-dwarvish' }] : []),
                    { label: 'Dodge', value: `${effectiveDodge}%${evasionActive ? ' ✦' : ''}`, tip: `Chance a same-level creature misses you (AC ${totalAC})${evasionActive ? `\n+${Math.round(evasionBuff!.dodgeChance * 100)}% ${evasionBuff!.source === 'disengage' ? 'Disengage' : 'Cloak of Shadows'}` : ''}`, buffed: !!evasionActive, buffColor: 'text-primary' },
                    { label: 'Crit Resistance', value: wisAntiCritChance > 0 ? `${Math.round(wisAntiCritChance * 100)}%` : '–', tip: wisAntiCritChance > 0 ? `From WIS: chance to downgrade incoming crits${offHandIsShield ? ' (incl. +5% Shield)' : ''}` : 'WIS above 0 gives crit resistance' },
                    ...(offHandIsShield ? [{ label: 'Block', value: `${Math.round(blockChance * 100)}% / ${blockAmount}${shieldWallActive ? ' ✦' : ''}`, tip: `${Math.round(blockChance * 100)}% chance to block, reducing damage by ${blockAmount} (DEX → chance, STR → amount)${shieldWallActive ? `\n Shield Wall: +${Math.round(swChanceBonus * 100)}% block chance (STR), +${swAmountBonus} block amount (CON) — base ${Math.round(baseBlockChance * 100)}% / ${baseBlockAmount}` : ''}`, buffed: shieldWallActive, buffColor: 'text-dwarvish' }] : []),
                    { label: 'Vendor Bonus', value: buyDisc > 0 ? `-${Math.round(buyDisc * 100)}% / +${Math.round(sellMult * 100)}%` : '–', tip: buyDisc > 0 ? 'CHA bonus: better buy/sell prices' : 'CHA 12+ for better buy/sell prices' },
                  ];

                  const renderSection = (title: string, rows: DerivedRow[], cols: boolean = false) => (
                    <div className="border-t border-border-subtle pt-1.5">
                      <h4 className="t-label mb-1">{title}</h4>
                      <div className={cols ? 'grid grid-cols-2 gap-x-3' : 'space-y-0'}>
                        {rows.map(r => (
                          <Tooltip key={r.label}>
                            <TooltipTrigger asChild>
                              <div className="flex items-center justify-between text-xs py-0.5 px-1 rounded hover:bg-accent/30 cursor-help">
                                <span className="text-muted-foreground">{r.label}</span>
                                <span className={`t-numeric ${r.buffed ? `${r.buffColor || 'text-elvish'} font-semibold` : ''}`}>{r.value}</span>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-popover border-border z-50">
                              <p className="t-display-sm">{r.label}</p>
                              <p className="t-meta whitespace-pre-line">{r.tip}</p>
                            </TooltipContent>
                          </Tooltip>
                        ))}
                      </div>
                    </div>
                  );

                  return (
                    <>
                      {renderSection('Pools', poolRows, true)}
                      {renderSection('Offense', offenseRows)}
                      {renderSection('Defense', defenseRows)}
                    </>
                  );
                })()}

                <ClassBondRow
                  characterId={character.id}
                  isClassless={(character as any).is_classless}
                  activeClass={(character as any).class ?? null}
                />

              </div>
            </TabsContent>

            {/* Abilities — per-character loadout choices */}
            <TabsContent value="abilities" className="mt-0">
              <AbilityLoadoutTab character={character} inCombat={inCombat} loadout={abilityLoadout} />
            </TabsContent>


          </div>
        </Tabs>


      </div>

      {/* Stat allocation, respec, and Renown training are handled at trainer nodes via TrainerPanel. */}
    </TooltipProvider>
  );
}
