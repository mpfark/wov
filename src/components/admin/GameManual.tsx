import { useState, useEffect } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AdminPageShell } from './common';
import { BookOpen, Wrench } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import WeaponProgressionTab from './loot/WeaponProgressionTab';
import PoolRulesTab from './loot/PoolRulesTab';
import XpBoostPanel from './XpBoostPanel';

const MANUAL_SECTIONS: { id: string; label: string }[] = [
  { id: 'levels', label: 'Level Progression' },
  { id: 'characters', label: 'Character Slots' },
  { id: 'stats', label: 'Character Stats' },
  { id: 'hp-ac', label: 'HP, AC & Regen' },
  { id: 'cp-system', label: 'Concentration (CP)' },
  { id: 'combat', label: 'Combat' },
  { id: 'wimp', label: 'Wimp (Auto-Flee)' },
  { id: 'xp-rewards', label: 'XP & Rewards' },
  { id: 'player-bonds', label: 'Player Bonds' },
  { id: 'abilities', label: 'Class Abilities' },
  { id: 'creatures', label: 'Creature Scaling' },
  { id: 'items', label: 'Items & Gear Rework' },
  { id: 'equipment-slots', label: 'Equipment Slots' },
  { id: 'gems', label: 'Gems & Stonebinder' },
  { id: 'weapon-affinity', label: 'Weapon Tags' },
  { id: 'stamina', label: 'Stamina' },
  { id: 'milestones', label: 'Milestone Rewards' },
  { id: 'teleports', label: 'Teleports (Public & Recall)' },
  { id: 'treasure-maps', label: 'Treasure Maps' },
  { id: 'contracts', label: 'Assassin Contracts' },
  { id: 'chat', label: 'Chat' },
  { id: 'renown', label: 'Renown' },
  { id: 'economy', label: 'Economy' },
  { id: 'death', label: 'Death & Respawn' },
  { id: 'slumber', label: 'World Slumber' },
];
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import {
  RACE_STATS, CLASS_STATS, CLASS_BASE_HP, CLASS_BASE_AC, CLASS_LEVEL_BONUSES,
  RACE_LABELS, CLASS_LABELS, STAT_LABELS, ITEM_RARITY_MULTIPLIER,
  ITEM_STAT_COSTS, getStatRegen,
  getXpForLevel, getCreatureXp,
  XP_RARITY_MULTIPLIER,
  CLASS_WEAPON_AFFINITY, WEAPON_TAG_LABELS,
} from '@/lib/game-data';
import { CLASS_ABILITIES } from '@/features/combat2/ui/class-abilities';
import publishedAbilities from '@/shared/combat/inventory/active-abilities.json';
import { PLAYER_BOND_THRESHOLDS } from '@/shared/combat2/rules/player-bonds';

const STAT_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const;
const MAX_LEVEL = 42;

export default function GameManual() {
  const { user } = useAuth();
  const { isValar } = useRole(user);
  const [playerCounts, setPlayerCounts] = useState<Record<number, number>>({});
  const [activeSection, setActiveSection] = useState<string>(MANUAL_SECTIONS[0].id);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('characters')
        .select('level');
      if (data) {
        const counts: Record<number, number> = {};
        data.forEach(c => { counts[c.level] = (counts[c.level] || 0) + 1; });
        setPlayerCounts(counts);
      }
    })();
  }, []);

  // Generate level progression data
  const levelData = Array.from({ length: MAX_LEVEL }, (_, i) => {
    const level = i + 1;
    const xpRequired = getXpForLevel(level);
    const totalXp = Array.from({ length: level }, (_, l) => getXpForLevel(l + 1)).reduce((a, b) => a + b, 0);
    const statGain = '+1 point';
    const classBonus = level > 1 && level % 3 === 0;
    const respec = [10, 20, 30, 40].includes(level);
    return { level, xpRequired, totalXp, statGain, classBonus, respec, players: playerCounts[level] || 0 };
  });

  const tools = (
    <nav className="py-2">
      {MANUAL_SECTIONS.map(s => {
        const active = s.id === activeSection;
        return (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`w-full text-left px-3 py-2 text-xs font-display transition-colors border-l-2 ${
              active
                ? 'bg-primary/10 text-primary border-primary'
                : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground border-transparent'
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </nav>
  );

  return (
    <AdminPageShell icon={<BookOpen className="w-4 h-4" />} title="Game Manual" tools={tools}>
      <ScrollArea className="h-full">
        <div className="p-4 space-y-2">

        <Accordion type="single" value={activeSection} className="[&>[data-state=closed]]:hidden [&_h3:has([data-manual-trigger])]:hidden">
          {/* 1. Level Progression */}
          <AccordionItem value="levels" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Level Progression (1–{MAX_LEVEL})
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <p className="text-xs text-muted-foreground mb-2">
                XP per level = <code className="text-primary">floor(level^2.0 × 50)</code>. You gain <strong className="text-foreground">1 stat point per level</strong> to allocate freely. Class bonuses every 3 levels. <strong className="text-foreground">Respec points</strong> at levels 10, 20, 30, 40.
              </p>
              <div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs w-12">Lv</TableHead>
                      <TableHead className="text-xs">XP Req</TableHead>
                      <TableHead className="text-xs">Total XP</TableHead>
                      <TableHead className="text-xs">Stat Point</TableHead>
                      <TableHead className="text-xs">Class Bonus</TableHead>
                      <TableHead className="text-xs">Respec</TableHead>
                      <TableHead className="text-xs">Players</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {levelData.map(row => (
                      <TableRow key={row.level} className={row.players > 0 ? 'bg-primary/5' : ''}>
                        <TableCell className="text-xs font-display">{row.level}</TableCell>
                        <TableCell className="text-xs">{row.xpRequired}</TableCell>
                        <TableCell className="text-xs">{row.totalXp.toLocaleString()}</TableCell>
                        <TableCell className="text-xs">{row.statGain}</TableCell>
                        <TableCell className="text-xs">{row.classBonus ? '✦ Yes' : '—'}</TableCell>
                        <TableCell className="text-xs">{row.respec ? '+1' : '—'}</TableCell>
                        <TableCell className="text-xs">
                          {row.players > 0 ? <Badge variant="secondary" className="text-xs">{row.players}</Badge> : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Card className="mt-3 bg-card/30">
                <CardContent className="p-3">
                  <p className="text-xs font-display text-primary mb-1">Class Level Bonuses (every 3 levels)</p>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(CLASS_LEVEL_BONUSES).map(([cls, bonuses]) => (
                      <div key={cls} className="text-xs">
                        <span className="font-display text-foreground">{CLASS_LABELS[cls]}: </span>
                        <span className="text-muted-foreground">
                          {Object.entries(bonuses).map(([s, v]) => `${STAT_LABELS[s]} +${v}`).join(', ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="mt-3 bg-card/30">
                <CardContent className="p-3">
                  <p className="text-xs font-display text-chart-5 mb-1"> Respec Points (Levels 10, 20, 30, 40)</p>
                  <p className="text-xs text-muted-foreground">
                    At each milestone level, you earn <strong className="text-foreground">1 respec point</strong>. 
                    Spending a respec point triggers a <strong className="text-foreground">full reset</strong> of all manually allocated stat points, returning them as unspent points to reallocate freely. 
                    Maximum of <strong className="text-foreground">4 respec points</strong> total across a character's lifetime.
                    Only manually allocated points are reset — base race, class, and level-up bonuses are permanent.
                    Both <strong className="text-foreground">stat allocation</strong> and <strong className="text-foreground">respec</strong> are now performed at <strong className="text-foreground"> Trainer</strong> nodes.
                  </p>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>

          {/* Character Slots */}
          <AccordionItem value="characters" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Character Slots & Multi-Character System
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>Each account can own multiple characters. The character list is the first screen after login.</p>
                <p><strong className="text-foreground">Naming:</strong> Character names must be a <strong>single word</strong> — no spaces, no titles. Titles (Lord, Baron, King…) are earned in-game and displayed automatically at the appropriate milestone.</p>
                <p><strong className="text-foreground">Sort order:</strong> Characters are sorted <strong>alphabetically</strong> in the picker for a stable list.</p>
                <p><strong className="text-foreground">Character deletion:</strong> Owners may request soft deletion of their own character. A confirmed deletion removes the character from selection and gameplay while preserving its data and its place in the five-character limit. Only Overlord may restore it within 30 days, with a recorded reason. Expiry does not automatically purge the character.</p>
                <p><strong className="text-foreground">First entry:</strong> On a brand-new character, the "Your journey begins…" intro plays once. Existing (level 2+) characters skip the intro and enter the world directly at their last saved node.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 2. Character Stats & Creation */}
          <AccordionItem value="stats" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Character Stats & Creation
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <p className="text-xs text-muted-foreground">
                Base stats: <code className="text-primary">8</code> in all attributes. Final = Base + race bonuses + earned growth + chosen investments.
                Race choice has a <strong className="text-foreground">major impact</strong> on derived stats — tough races (Dwarf, Edain) provide significantly more HP via CON, while INT increases the CP pool and WIS supports CP recovery and learning.
              </p>

              {/* What Each Attribute Does */}
              <Card className="bg-card/30 border-border">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary"> Attribute Effects</p>
                  <div className="text-xs text-muted-foreground space-y-1.5">
                    <p><strong className="text-foreground">STR</strong> — Carry capacity; Warrior and Templar damage and accuracy.</p>
                    <p><strong className="text-foreground">DEX</strong> — Universal AC and critical range; Ranger and Assassin damage and accuracy. Crit bonus: min(4, floor(DEX / 7)).</p>
                    <p><strong className="text-foreground">CON</strong> — HP, HP regeneration, Move Points, MP regeneration and authored defensive pools or durations.</p>
                    <p><strong className="text-foreground">INT</strong> — Universal maximum Concentration Points; Wizard, Healer and Bard damage, healing and accuracy.</p>
                    <p><strong className="text-foreground">WIS</strong> — CP regeneration and Creature Familiarity learning: 1 + WIS / (WIS + 50), using nonnegative effective WIS.</p>
                    <p><strong className="text-foreground">CHA</strong> — Existing vendor prices and humanoid gold bonuses. Player Bonds use the lower partner's permanent base CHA for earning speed only; NPC relations remain a future stage.</p>
                  </div>
                  <p className="text-[10px] text-muted-foreground/70">Raw attributes are used directly. Class growth grants +1 primary and +1 CON at existing milestones. Wayfarer uses the highest effective STR, DEX or INT for attacks and receives no class growth.</p>
                </CardContent>
              </Card>

              <div>
                <p className="text-xs font-display text-primary mb-1">Race Bonuses</p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Race</TableHead>
                      {STAT_KEYS.map(s => <TableHead key={s} className="text-xs">{STAT_LABELS[s]}</TableHead>)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(RACE_STATS).map(([race, stats]) => (
                      <TableRow key={race}>
                        <TableCell className="text-xs font-display">{RACE_LABELS[race]}</TableCell>
                        {STAT_KEYS.map(s => (
                          <TableCell key={s} className={`text-xs ${stats[s] > 0 ? 'text-green-400' : stats[s] < 0 ? 'text-red-400' : 'text-muted-foreground'}`}>
                            {stats[s] > 0 ? `+${stats[s]}` : stats[s] || '—'}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div>
                <p className="text-xs font-display text-primary mb-1">Class Starting Bonuses</p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Class</TableHead>
                      {STAT_KEYS.map(s => <TableHead key={s} className="text-xs">{STAT_LABELS[s]}</TableHead>)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(CLASS_STATS).map(([cls, stats]) => (
                      <TableRow key={cls}>
                        <TableCell className="text-xs font-display">{CLASS_LABELS[cls]}</TableCell>
                        {STAT_KEYS.map(s => (
                          <TableCell key={s} className={`text-xs ${stats[s] > 0 ? 'text-green-400' : 'text-muted-foreground'}`}>
                            {stats[s] > 0 ? `+${stats[s]}` : '—'}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </AccordionContent>
          </AccordionItem>


          {/* 3. HP, AC & Regen */}
          <AccordionItem value="hp-ac" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
HP, AC & Regeneration
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong className="text-foreground">Max HP</strong> = Base Class HP + CON + (level − 1) × 5 + gear HP</p>
                <p><strong className="text-foreground">AC</strong> = Base Class AC + DEX / 2 + gear AC (rounded once)</p>
                <p><strong className="text-foreground">Passive HP Regen</strong> (every 4s) = 2 + floor(√max(CON − 10, 0)) + gear + food + milestone + inn</p>
                <p className="text-amber-400 mt-1"> <strong>In Combat:</strong> Passive HP and Stamina regeneration are paused. Combat2 restores WIS-based passive CP once every 4 seconds; authored effects remain additive.</p>
                <p className="mt-1"> <strong>Inn Rest:</strong> +10 flat regen to HP, CP, and Stamina per tick.</p>
                <p className="mt-1">Example: CON 14 → base regen = <code className="text-primary">{getStatRegen(14)}</code> HP/tick, CON 20 → <code className="text-primary">{getStatRegen(20)}</code> HP/tick</p>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Class</TableHead>
                    <TableHead className="text-xs">Base HP</TableHead>
                    <TableHead className="text-xs">Base AC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.keys(CLASS_BASE_HP).map(cls => (
                    <TableRow key={cls}>
                      <TableCell className="text-xs font-display">{CLASS_LABELS[cls]}</TableCell>
                      <TableCell className="text-xs">{CLASS_BASE_HP[cls]}</TableCell>
                      <TableCell className="text-xs">{CLASS_BASE_AC[cls]}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AccordionContent>
          </AccordionItem>

          {/* 3b. Concentration Points (CP) */}
          <AccordionItem value="cp-system" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Concentration Points (CP)
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>CP is the resource that powers class abilities. Abilities retain their authored costs and cooldowns and are disabled when you do not have enough available CP.</p>
                <p><strong className="text-foreground">Max CP</strong> = <code className="text-primary">40 + (level − 1) × 4 + max(INT, 0)</code></p>
                <p>INT increases capacity; WIS increases recovery. Level growth keeps all classes viable without mandatory INT investment.</p>
                <p>Race bonuses remain unchanged. CP management remains tactical; class primary does not replace INT or WIS in the resource formulas.</p>
                <p><strong className="text-foreground">CP Regen:</strong> 2 + floor(sqrt(max(WIS − 10, 0))) + existing level milestone, every 4 seconds.</p>
                <p>Existing food, inn and authored effect bonuses remain additive.</p>
                <p><strong className="text-foreground"> Inn Rest</strong> = +10 flat CP regen per tick</p>
                <p><strong className="text-foreground"> Food Buff</strong> = Adds 50% of food's HP regen value as bonus CP regen for 5 minutes</p>
              </div>

              <div>
                <p className="text-xs font-display text-primary mb-1">Ability CP Costs by Tier</p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Tier</TableHead>
                      <TableHead className="text-xs">Level</TableHead>
                      <TableHead className="text-xs">CP Cost</TableHead>
                      <TableHead className="text-xs">Design Intent</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { tier: 1, level: 5, cost: 15, intent: 'Bread-and-butter, usable frequently' },
                      { tier: 2, level: 10, cost: 25, intent: 'Moderate cost, tactical choice' },
                      { tier: 3, level: 15, cost: 40, intent: 'Expensive, meaningful commitment' },
                      { tier: 4, level: 20, cost: 60, intent: 'Very expensive, fight-defining' },
                    ].map(row => (
                      <TableRow key={row.tier}>
                        <TableCell className="text-xs font-display">T{row.tier}</TableCell>
                        <TableCell className="text-xs">{row.level}</TableCell>
                        <TableCell className="text-xs">{row.cost} CP</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{row.intent}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>


            </AccordionContent>
          </AccordionItem>

          {/* 4. Combat */}
          <AccordionItem value="combat" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Combat
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong className="text-foreground">Attack Speed:</strong> Fixed <code className="text-primary">2.0s</code> heartbeat for all classes. One attack per tick.</p>
                <p><strong className="text-foreground">Autoattack Damage:</strong> Weapon-based — <code className="text-primary">1d{'{'}weaponDie{'}'} + class primary / 2</code>. Class no longer affects autoattack dice; class identity comes from <strong className="text-foreground">abilities</strong> (Fireball, Power Strike, Aimed Shot, etc.).</p>
                <p><strong className="text-foreground">Two-Handed Weapons:</strong> Benefit is expressed entirely through a larger weapon die — there is no separate damage multiplier.</p>
                <p><strong className="text-foreground">Unarmed:</strong> Falls back to <code className="text-primary">1d4 + class primary / 2</code> when no weapon is equipped.</p>
                <p><strong className="text-foreground">Weapon Affinity:</strong> When your class matches the equipped weapon, gain <code className="text-primary">+1 hit</code> and <code className="text-primary">×1.10 damage</code>.</p>
                <p><strong className="text-foreground">Attack Roll:</strong> d20 + floor(class primary / 3) + level proficiency + affinity versus target AC. No extra universal INT rider.</p>


                <p><strong className="text-foreground">Critical Hit:</strong> Existing class-specific crit ranges and multipliers are preserved. DEX adds min(4, floor(DEX / 7)) range bonus for every class.</p>

                <p><strong className="text-foreground">Shield Block:</strong> Authored shield abilities retain their mechanics. Shield Wall uses STR for chance and CON for amount; inactive passive helpers are not activated.</p>


                <p><strong className="text-foreground">Creature Critical Hit:</strong> <code className="text-primary">×1.25</code> damage (players crit for ×1.5). Deliberately lower so telegraphed boss casts remain the biggest single hit.</p>
                <p><strong className="text-foreground">Party Combat:</strong> Tank absorbs all hits; single counterattack per round</p>
                <p><strong className="text-foreground">Party XP Bonus:</strong> Grouped play grants a scaling XP bonus — 2 players: <code className="text-primary">×1.15</code>, 3 players: <code className="text-primary">×1.30</code>, 4 players: <code className="text-primary">×1.40</code></p>
                <p><strong className="text-foreground">Flee:</strong> All party members suffer opportunity attacks</p>
                <p><strong className="text-foreground">Durability:</strong> Each hit degrades 1 random equipped item by 1 durability</p>
                <p><strong className="text-foreground">XP Penalty:</strong> Graduated: −10%/lvl (Lv1-5), −15%/lvl (Lv6-10), −20%/lvl (Lv11+). Min 10% reward.</p>
              </div>
              {isValar && (
                <div className="mt-3 border border-primary/30 rounded bg-primary/5">
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-primary/30">
                    <Wrench className="w-3 h-3 text-primary" />
                    <span className="text-xs font-display text-primary">Overlord Tuning · Weapon Die Progression</span>
                  </div>
                  <WeaponProgressionTab />
                </div>
              )}
            </AccordionContent>
          </AccordionItem>

          {/* Wimp / Auto-Flee */}
          <AccordionItem value="wimp" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Wimp (Auto-Flee)
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>The Wimp system automatically flees combat when your HP drops too low. Configured per character from the world panel (compass control).</p>
                <p><strong className="text-foreground">HP threshold (<code>wimp_hp_threshold</code>):</strong> When your HP reaches this value or lower during combat, the client fires a single flee attempt. Set to <code className="text-primary">0</code> to disable Wimp.</p>
                <p><strong className="text-foreground">Direction (<code>wimp_direction</code>):</strong> The compass direction (N, NE, E, SE, S, SW, W, NW) to attempt to flee toward when the threshold trips. Movement respects normal MP cost, cooldowns, and opportunity-attack rules.</p>
                <p><strong className="text-foreground">One-shot per trigger:</strong> Wimp fires at most once per HP-drop event to avoid spamming movement while HP oscillates.</p>
                <p><strong className="text-foreground">Manual-move override:</strong> If you manually move in combat, the client calls <code className="text-primary">notifyPlayerMoved()</code>, which suppresses Wimp for the rest of that engagement — a deliberate manual move never gets fought by the auto-flee logic.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 4b. XP & Creature Rewards */}
          <AccordionItem value="xp-rewards" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
XP & Creature Rewards
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong className="text-foreground">XP Curve:</strong> XP to next level = <code className="text-primary">floor(level^2.0 × 50)</code></p>
                <p><strong className="text-foreground">Creature XP:</strong> <code className="text-primary">creature_level × 10 × rarity_mult</code></p>
                <p><strong className="text-foreground">Level Penalty:</strong> Graduated: −10%/lvl (Lv1-5), −15%/lvl (Lv6-10), −20%/lvl (Lv11+). Min 10% reward.</p>
                <p><strong className="text-foreground">Party Split:</strong> XP divided equally among party members at the node</p>
              </div>

              <div>
                <p className="text-xs font-display text-primary mb-1">Rarity XP Multipliers</p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Rarity</TableHead>
                      <TableHead className="text-xs">Multiplier</TableHead>
                      <TableHead className="text-xs">Lv 10 XP</TableHead>
                      <TableHead className="text-xs">Lv 20 XP</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(XP_RARITY_MULTIPLIER).map(([r, m]) => (
                      <TableRow key={r}>
                        <TableCell className="text-xs font-display capitalize">{r}</TableCell>
                        <TableCell className="text-xs">{m}×</TableCell>
                        <TableCell className="text-xs">{getCreatureXp(10, r)}</TableCell>
                        <TableCell className="text-xs">{getCreatureXp(20, r)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {isValar && (
                <div className="mt-3 border border-primary/30 rounded bg-primary/5">
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-primary/30">
                    <Wrench className="w-3 h-3 text-primary" />
                    <span className="text-xs font-display text-primary">Overlord Tuning · XP Boost</span>
                  </div>
                  <XpBoostPanel />
                </div>
              )}
            </AccordionContent>
          </AccordionItem>

          {/* Player Bonds */}
          <AccordionItem value="player-bonds" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Player Bonds
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">Approved baseline</Badge>
                <p className="text-xs text-muted-foreground">
                  Status on 17 December 2026: implemented in local source only; not installed, deployed, manually published or live-verified.
                </p>
              </div>

              <div className="space-y-2 text-xs text-muted-foreground">
                <p>
                  A Player Bond is a <strong className="text-foreground">permanent, mutual relationship between exactly two characters on different accounts</strong>.
                  It rewards long-term cooperation without making a party depend on one particular player. Player Bonds are separate from Class Bonds and class mastery.
                </p>
                <p>
                  The first qualifying shared victory automatically creates a level-0 pair. There is no invitation, acceptance step, pair limit, daily earning cap or calendar-time gate.
                  Level 0 records the developing relationship but provides no aura.
                </p>
              </div>

              <Card className="bg-card/30">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary">Earning progress together</p>
                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <p>Both characters must independently qualify for the same ordinary-world creature spawn while in the same party, and both must have accepted reward claims. Standing nearby, solo victories, Test Arena rewards, excluded test creatures and replayed claims give no Bond progress.</p>
                    <p>Each pair can earn once per creature spawn. A party of four can progress all six pairs from one victory, but both members of each pair must qualify. Neither the killing blow nor surviving until victory is required after participation has qualified.</p>
                    <p><strong className="text-foreground">Challenge:</strong> use the lower of the pair's existing XP-penalty multipliers for that creature. At the 10% XP floor the pair earns zero Bond progress. Higher-level creatures and creature rarity give no extra Bond multiplier.</p>
                    <p><strong className="text-foreground">CHA speed:</strong> <code className="text-primary">gain = challenge × (1 + C / (C + 50))</code>, where C is the lower partner's permanent base CHA before equipment and temporary effects. CHA changes speed only, never thresholds or maximum strength.</p>
                    <p>Progress keeps exact fractions across victories. Equipment and Player Bond aura CHA cannot accelerate Bond earning; aura WIS is likewise excluded from Creature Familiarity learning speed.</p>
                  </div>
                </CardContent>
              </Card>

              <div>
                <p className="text-xs font-display text-primary mb-1">Ten cumulative levels</p>
                <p className="text-xs text-muted-foreground mb-2">
                  Thresholds are total Bond points, not a fresh amount after each level. Level N grants a total +N to every attribute, not another +N stacked on earlier levels.
                </p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Bond level</TableHead>
                      <TableHead className="text-xs">Cumulative points</TableHead>
                      <TableHead className="text-xs">Points from previous level</TableHead>
                      <TableHead className="text-xs">Aura to each attribute</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PLAYER_BOND_THRESHOLDS.map((threshold, index) => (
                      <TableRow key={threshold}>
                        <TableCell className="text-xs font-display">{index + 1}</TableCell>
                        <TableCell className="text-xs">{threshold.toLocaleString()}</TableCell>
                        <TableCell className="text-xs">{(threshold - (index === 0 ? 0 : PLAYER_BOND_THRESHOLDS[index - 1])).toLocaleString()}</TableCell>
                        <TableCell className="text-xs">+{index + 1} to STR, DEX, CON, INT, WIS and CHA</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <p className="mt-2 text-xs text-muted-foreground">
                  Levels 6–10 contain 9,700 of the 10,000 total base points. The late levels are intentionally very slow; normal challenge and CHA determine how much shared play each threshold requires.
                </p>
              </div>

              <Card className="bg-card/30">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary">Party aura</p>
                  <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                    <li>Both bonded characters must be online, alive, accepted members of the same current party and on the same current node.</li>
                    <li>Every accepted party member on that node receives the aura, including a new member with no Bonds and no participation in the victory that created it.</li>
                    <li>Only the strongest eligible Bond supplies the aura. Multiple pairs never stack; equal-strength auras have identical effects.</li>
                    <li>A correct logout removes the aura immediately. After an unannounced disconnect, it ends when the provider's latest server-presence heartbeat is more than 30 seconds old.</li>
                    <li>If a provider dies during a combat round, the aura ends before any later action in that same round. Leaving the party or node also ends it.</li>
                    <li>The bonus affects attributes and their ordinary derived effects only. There is no separate flat HP, CP or MP bonus. Higher maxima do not fill current resources; losing the aura clamps current values to the lower maxima without damage, healing or refunds.</li>
                  </ul>
                </CardContent>
              </Card>

              <div className="space-y-2 text-xs text-muted-foreground">
                <p><strong className="text-foreground">Inspection:</strong> The party panel shows the active aura, its exact attribute bonus and both provider names. Each character can inspect their own pairs, exact level, progress toward the next threshold and whether each pair currently meets the aura conditions.</p>
                <p><strong className="text-foreground">Permanence:</strong> Bonds cannot be dissolved or transferred. Changing class or account display name does not remove them.</p>
                <p><strong className="text-foreground">Deletion:</strong> Soft deletion hides and deactivates a character's Bonds while preserving progress through the 30-day restoration window. Restoration revives them; only final character purge removes them.</p>
                <p><strong className="text-foreground">Balance note:</strong> A veteran +10 aura is deliberately substantial for a new or low-level party member. The steep late-level thresholds and strongest-only rule contain it; it is not a combat-neutral cosmetic bonus.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 5. Class Abilities */}
          <AccordionItem value="abilities" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Class Abilities
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <p className="text-xs text-muted-foreground mb-2">
                Each class gets a <strong>Tier 0</strong> class-identity ability from level 1 (Wizard Fireball, Warrior Power Strike, Ranger Aimed Shot, Assassin Backstab, Healer Smite, Bard Cutting Words, Templar Judgment). Higher-tier abilities unlock at Tier 1 (Lv 5), Tier 2 (Lv 10), Tier 3 (Lv 15), Tier 4 (Lv 20). Each ability costs Concentration Points (CP) to use.
              </p>
              <Accordion type="multiple">
                {Object.entries(CLASS_ABILITIES).map(([cls, abilities]) => (
                  <AccordionItem key={cls} value={`ability-${cls}`} className="border-none">
                    <AccordionTrigger className="py-2 text-xs font-display hover:no-underline">
                      {CLASS_LABELS[cls]}
                    </AccordionTrigger>
                    <AccordionContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs">Ability</TableHead>
                            <TableHead className="text-xs">Tier</TableHead>
                            <TableHead className="text-xs">Level</TableHead>
                            <TableHead className="text-xs">CP Cost</TableHead>
                            <TableHead className="text-xs">Description</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {abilities.map(a => (
                            <TableRow key={a.label}>
                              <TableCell className="text-xs font-display">{a.label}</TableCell>
                              <TableCell className="text-xs">{a.tier}</TableCell>
                              <TableCell className="text-xs">{a.levelRequired}</TableCell>
                              <TableCell className="text-xs">{a.cpCost} CP</TableCell>
                              <TableCell className="text-xs text-muted-foreground">{a.description}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>

              <div className="mt-3 space-y-2">
                <p className="text-xs font-display text-primary">Key Ability Formulas</p>
                <div className="p-2 bg-muted/30 rounded border border-border mb-2">
                  <p className="text-[10px] text-muted-foreground"><span className="text-elvish font-display"> Instant</span> — resolves immediately on button press (buffs, auras). <span className="text-dwarvish font-display">Heartbeat</span> — queued and executes on the next 2s server tick (heals, attacks, DoTs). Heartbeat abilities cannot be spammed — only one can be queued at a time.</p>
                </div>
                <div className="p-2 bg-soulforged/10 rounded border border-soulforged/40 mb-2">
                  <p className="text-[10px] text-foreground"><span className="text-soulforged font-display"> Stance</span> — toggle on/off. Locks a percentage of your max CP for as long as it is active and persists across combat / movement until you drop it or log out. Reservation cost: <strong>T1 = 10%</strong>, <strong>T2 = 15%</strong>, <strong>T3 = 20%</strong> of max CP (min 5). Dropping a stance frees the slot but <strong>does NOT refund the CP</strong> — you must regenerate it. Ignite and Envenom are mutually exclusive. Stances clear on logout, character load, death, and respec. Stances:Eagle Eye,Force Shield,Holy Shield (T1) · Arcane Surge,Battle Cry (T2) · Ignite,Envenom (T3).</p>
                </div>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <p>Ability formulas and descriptions come from the canonical composed class catalog. Primary attribute determines offense; explicitly defensive pools and durations may use CON. Costs, cooldowns, statuses and procs retain their authored rules.</p>
                  {Object.entries(CLASS_ABILITIES).map(([classKey]) => (
                    <div key={classKey}>
                      <p className="font-display text-primary">{CLASS_LABELS[classKey] ?? classKey}</p>
                      {publishedAbilities.abilities.filter(ability => ability.classKey === classKey).map(ability => <p key={ability.abilityKey}><strong className="text-foreground">{ability.label}:</strong> {ability.description}</p>)}
                    </div>
                  ))}
                  <p>Force Shield: CON pool, INT reformation outside combat. Eagle Eye: floor(0.25 × DEX), clamped 1–5. Barrage: two arrows, plus one at DEX 16 and one at DEX 18. All attributes include usable equipment bonuses.</p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 6. Creature Scaling */}
          <AccordionItem value="creatures" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Creature Scaling
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong className="text-foreground">Base Stat:</strong> 8 + floor(level × 0.7), multiplied by rarity</p>
                <p><strong className="text-foreground">HP:</strong> (15 + level × 8) × rarity HP multiplier</p>
                <p><strong className="text-foreground">AC:</strong> 10 + floor(level × 0.575) + rarity AC bonus (+2 regular/rare, +6 boss)</p>
                <p><strong className="text-foreground">Damage Die:</strong> rarity_base + floor(level × 0.7)</p>
                <p><strong className="text-foreground">Humanoid Gold:</strong> min = level × mult, max = level × 3 × mult</p>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Rarity</TableHead>
                    <TableHead className="text-xs">Stat ×</TableHead>
                    <TableHead className="text-xs">HP ×</TableHead>
                    <TableHead className="text-xs">AC +</TableHead>
                    <TableHead className="text-xs">Dmg Base</TableHead>
                    <TableHead className="text-xs">Gold ×</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { r: 'Regular', stat: 1, hp: 1, ac: 2, dmg: 4, gold: 1 },
                    { r: 'Rare', stat: 1.3, hp: 1.5, ac: 2, dmg: 6, gold: 1.5 },
                    { r: 'Boss', stat: 2.5, hp: 6.0, ac: 6, dmg: 10, gold: 3 },
                  ].map(row => (
                    <TableRow key={row.r}>
                      <TableCell className="text-xs font-display">{row.r}</TableCell>
                      <TableCell className="text-xs">{row.stat}×</TableCell>
                      <TableCell className="text-xs">{row.hp}×</TableCell>
                      <TableCell className="text-xs">+{row.ac}</TableCell>
                      <TableCell className="text-xs">d{row.dmg}</TableCell>
                      <TableCell className="text-xs">{row.gold}×</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AccordionContent>
          </AccordionItem>

          {/* 7. Items & Economy */}
          <AccordionItem value="items" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Items & Gear Rework
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <Card className="bg-primary/5 border-primary/30">
                <CardContent className="p-3 space-y-1 text-xs text-muted-foreground">
                  <p className="text-xs font-display text-primary"> Gear Rework — Plain Bases + Enhance</p>
                  <p>World and forge <strong className="text-foreground">Common / Uncommon</strong> gear now drops as <strong>plain bases with no rolled stats</strong>. Players choose which stats to add themselves by <strong className="text-foreground">socketing gems</strong> via the new <strong>Enhance</strong> tab at the Blacksmith and Jewelcrafter.</p>
                  <p><strong className="text-foreground">Enhance tab flow:</strong> pick an owned item on the left → select an eligible gem on the right → the gem is consumed and its stat is added to the item. Each socket costs salvage + gold, same scale as forging.</p>
                  <p><strong className="text-foreground">60% single-attribute cap:</strong> No single attribute may exceed <strong>60%</strong> of the item's total stat budget. This prevents monolithic all-STR / all-WIS bricks and keeps distributed builds competitive.</p>
                  <p><strong className="text-foreground">Rare / Unique / Soulforged gear:</strong> Not affected — those still drop or are forged with pre-rolled stats (no sockets).</p>
                  <p><strong className="text-foreground">No starting equipment:</strong> New characters spawn with empty slots. First gear comes from crafting a base at the Blacksmith (or early drops) — there is no class starting weapon and no universal starter kit.</p>
                </CardContent>
              </Card>

              <div className="space-y-1 text-xs text-muted-foreground">
                <p className="text-xs font-display text-primary mt-1">Stat Budget (used by Rare+ pre-rolled gear and by the enhance cap)</p>
                <p><strong className="text-foreground">Formula:</strong> max(2, floor((2 + (level − 1) × 0.24 × rarity_mult × hands_mult) × taper) + hybrid_bonus).</p>
                <p><strong className="text-foreground">hands_mult:</strong> 1h = 1.0, 2h = 1.5 (unique 2h = 1.35)</p>
                <p><strong className="text-foreground">Late-game taper:</strong> 1.0 (L≤30) · 0.90 (L31–35) · 0.80 (L36–40) · 0.72 (L41–42)</p>
                <p><strong className="text-foreground">Hybrid bonus:</strong> +1 budget point on uncommon items at L30+</p>
                <p><strong className="text-foreground">Repair Cost:</strong> ceil((100 − cur_dur) × value × rarity_mult / 100)</p>
                <p><strong className="text-foreground">Durability:</strong> All items have 100 max durability. Common/Uncommon can be repaired; Unique items are destroyed at 0.</p>
                <p><strong className="text-foreground">Gold Value:</strong> round(level × 2.5 × rarity²)</p>
                <p><strong className="text-foreground">Creature Loot:</strong> Drops are resolved via the shared <strong>Loot Table system</strong> — each creature has an optional <code className="text-primary">drop_chance</code> (0.0–1.0) override and a linked <code className="text-primary">loot_table_id</code>. For item_pool creatures, if <code className="text-primary">drop_chance</code> is null the resolver uses the per-rarity default configured in Loot Pool Rules (regular / rare / boss). On kill, if the drop roll succeeds, one item is selected from the pool using weighted random selection. Gold drops from humanoids use a separate inline configuration.</p>
                <p className="mt-1"><strong className="text-foreground">Unique proc-on-hit:</strong> Some Unique weapons carry procs — <strong>lifesteal</strong>, <strong>elemental damage</strong>, <strong>weaken</strong>, <strong>heal pulse</strong> — that fire on autoattack hits.</p>
                <p><strong className="text-soulforged">Soulforged tier:</strong> Endgame player-forged items (magenta glow) claimed at the Soulforge from level 30 onward. Higher stat budgets, and unlike Unique items, <em>duplicates are allowed</em> — each player forges their own.</p>
              </div>


              <Card className="bg-card/30 border-primary/20">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary">Naming Grammar (Common &amp; Uncommon)</p>
                  <p className="text-[11px] text-muted-foreground">
                    Common and uncommon gear use a deterministic <code className="text-foreground">[Tier Prefix] [Archetype] [Slot Noun]</code> grammar. Examples: <span className="text-foreground">Worn Vanguard Sword</span>, <span className="text-elvish">Fine Spellblade Dagger</span>. Lyrical / proper-noun names are reserved for Unique &amp; Soulforged tiers.
                  </p>

                  <div>
                    <p className="text-[10px] font-display text-foreground mb-1">Tier Prefix by Level</p>
                    <div className="grid grid-cols-3 gap-1 text-[10px]">
                      {[
                        ['L1–5', 'Worn'], ['L6–10', 'Sturdy'], ['L11–15', 'Fine'],
                        ['L16–20', 'Engraved'], ['L21–25', 'Runed'], ['L26–30', 'High'],
                        ['L31–35', 'Mythic'], ['L36–40', 'Ancient'], ['L41–42', 'Astral'],
                      ].map(([range, prefix]) => (
                        <div key={range} className="flex justify-between bg-muted/40 rounded px-1.5 py-0.5">
                          <span className="text-muted-foreground">{range}</span>
                          <span className="font-display text-foreground">{prefix}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-display text-foreground mb-1">Common = Primary Archetype (one canonical name per stat)</p>
                    <div className="text-[10px] text-muted-foreground space-y-0.5">
                      <p><span className="text-foreground">STR:</span> Vanguard · <span className="text-foreground">DEX:</span> Shadow · <span className="text-foreground">CON:</span> Stoneguard</p>
                      <p><span className="text-foreground">INT:</span> Spellwoven · <span className="text-foreground">WIS:</span> Sanctified · <span className="text-foreground">CHA:</span> Crowned</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-display text-elvish mb-1">Uncommon = Hybrid Archetype (8 pairs · 2 directional variants — dominant stat picks the name)</p>
                    <div className="text-[10px] text-muted-foreground space-y-0.5">
                      <p><span className="text-foreground">STR+CON:</span> Warlord / Fortress · <span className="text-foreground">STR+DEX:</span> Blademaster / Skirmisher</p>
                      <p><span className="text-foreground">DEX+WIS:</span> Stalker / Pathfinder · <span className="text-foreground">WIS+CON:</span> Justicar / Oathbound</p>
                      <p><span className="text-foreground">INT+WIS:</span> Mystic / Oracle · <span className="text-foreground">CHA+WIS:</span> Prophet / Hierophant</p>
                      <p><span className="text-foreground">CHA+DEX:</span> Troubadour / Duelist · <span className="text-foreground">CHA+STR:</span> Sovereign / Champion</p>
                    </div>
                  </div>

                  <p className="text-[10px] text-muted-foreground/80">
                    Archetype names are historical — the automated catalog generator has been retired. Common
                    and uncommon bases now drop with <strong>no rolled stats</strong>; players choose their own
                    stats by socketing gems. New items are authored by hand in the Item Manager.
                  </p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-display text-primary mb-1">Rarity Multipliers</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Rarity</TableHead>
                        <TableHead className="text-xs">Mult</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(ITEM_RARITY_MULTIPLIER).map(([r, m]) => (
                        <TableRow key={r}>
                          <TableCell className="text-xs capitalize">{r}</TableCell>
                          <TableCell className="text-xs">{m}×</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div>
                  <p className="text-xs font-display text-primary mb-1">Stat Costs</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Stat</TableHead>
                        <TableHead className="text-xs">Cost</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(ITEM_STAT_COSTS).map(([s, c]) => (
                        <TableRow key={s}>
                          <TableCell className="text-xs uppercase">{s}</TableCell>
                          <TableCell className="text-xs">{c}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
              {isValar && (
                <div className="mt-3 border border-primary/30 rounded bg-primary/5">
                  <div className="flex items-center gap-2 px-3 py-2 border-b border-primary/30">
                    <Wrench className="w-3 h-3 text-primary" />
                    <span className="text-xs font-display text-primary">Overlord Tuning · Loot Pool Rules</span>
                  </div>
                  <PoolRulesTab />
                </div>
              )}
            </AccordionContent>
          </AccordionItem>

          {/* Equipment Slots */}
          <AccordionItem value="equipment-slots" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Equipment Slots (9-Slot Paper Doll)
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>Characters have <strong className="text-foreground">9 equipment slots</strong> arranged in the Character Panel's paper doll:</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li><strong className="text-foreground">Head</strong>, <strong className="text-foreground">Trinket</strong>, <strong className="text-foreground">Chest</strong>, <strong className="text-foreground">Gloves</strong>, <strong className="text-foreground">Pants</strong></li>
                  <li><strong className="text-foreground">Main Hand</strong>, <strong className="text-foreground">Off Hand</strong> (weapon or shield)</li>
                  <li><strong className="text-foreground">Ring</strong>, <strong className="text-foreground">Ring 2</strong> — two ring slots for stacking milestone Soulforged Rings alongside a world ring.</li>
                </ul>
                <p className="mt-1"><strong className="text-foreground">Removed slots:</strong> Amulet, Shoulders, Belt, and Boots no longer exist. The old <strong>belt-potion quick-slot system</strong> is also gone — potions are used directly from the inventory.</p>
                <p><strong className="text-foreground">Locked in combat:</strong> Equipment cannot be swapped mid-fight. Unequip and equip actions are blocked while an active combat session is running on your node.</p>
                <p><strong className="text-foreground">2H weapons:</strong> Equipping a two-handed weapon in Main Hand disables the Off Hand slot.</p>
                <p><strong className="text-foreground">Portrait tab:</strong> Character Panel has a Portrait tab that regenerates an AI-generated portrait once per 24h based on your equipped gear and class.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Gems & Stonebinder */}
          <AccordionItem value="gems" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Gems & Stonebinder
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>Gems drive both the <strong className="text-foreground">forge-gating</strong> system (what item type the forge will produce) and the <strong className="text-foreground">Enhance</strong> system (which stats you add to plain gear).</p>

                <p className="font-display text-primary">Primary Gems (6 — one per attribute)</p>
                <p>
                  <span style={{ color: 'hsl(0,70%,55%)' }}>Garnet → STR</span> · <span style={{ color: 'hsl(50,90%,55%)' }}>Topaz → DEX</span> · <span style={{ color: 'hsl(140,60%,45%)' }}>Emerald → CON</span> · <span style={{ color: 'hsl(220,70%,60%)' }}>Sapphire → INT</span> · <span className="text-foreground">Pearl → WIS</span> · <span style={{ color: 'hsl(280,60%,65%)' }}>Amethyst → CHA</span>
                </p>
                <p><strong className="text-foreground">Drop rate:</strong> Every creature has a <code className="text-primary">10%</code> chance per kill to drop one primary gem (uniformly random from the 6).</p>
                <p><strong className="text-foreground">Trade at Jewelcrafter:</strong> Buy a chosen primary for <code className="text-primary">25 salvage</code> as bad-luck protection.</p>

                <p className="font-display text-primary mt-2">Hybrid Gems (6 — one per attribute pair)</p>
                <p>Fuse <strong>1 of each primary</strong> in the pair at the Jewelcrafter — no salvage cost, the two primaries are the price. Used to forge Uncommon items and to socket hybrid stats on plain gear.</p>

                <p className="font-display text-primary mt-2"> Stonebinder — Ascended (Turning) Stones</p>
                <p>An advanced Jewelcrafter recipe. Fuse <strong>two different primary Turning Stones</strong> into the matching <strong className="text-foreground">Ascended Stone</strong>. Ascended Stones follow <strong>world-unique exclusivity</strong> — only one instance of each Ascended stone can exist in the world at a time, and once used to forge, the pool is empty until it's destroyed / returned.</p>
                <p><strong className="text-foreground">No salvage cost</strong> — the sacrifice of two Turning Stones is the entire cost. Recipes are stat-identity based, so the Ascended Stone always matches the two primaries' combined identity.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* ── Weapon Affinity ── */}
          <AccordionItem value="weapon-affinity" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Weapon Tags & Class Affinity
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Weapons have a <strong className="text-foreground">weapon tag</strong> (sword, axe, mace, dagger, bow, staff, wand, shield). When your <strong className="text-foreground">main-hand</strong> weapon's tag matches your class affinity, you gain:</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li><strong className="text-primary">+1 hit bonus</strong> (flat, stacks with INT hit bonus)</li>
                  <li><strong className="text-primary">×1.10 damage multiplier</strong> (10% boost, applied before other buffs)</li>
                </ul>
                <p className="mt-2">A <Badge variant="outline" className="text-[10px] py-0 px-1">Proficient</Badge> badge appears on matching main-hand weapons in the Character Panel.</p>
              </div>

              <div>
                <p className="text-xs font-display text-primary mb-1">Class Weapon Proficiencies</p>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Class</TableHead>
                      <TableHead className="text-xs">Proficient Weapons</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(CLASS_WEAPON_AFFINITY).map(([cls, tags]) => (
                      <TableRow key={cls}>
                        <TableCell className="text-xs font-medium">{CLASS_LABELS[cls] || cls}</TableCell>
                        <TableCell className="text-xs">
                          {tags.map(t => WEAPON_TAG_LABELS[t] || t).join(', ')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-1 text-xs text-muted-foreground">
                <p className="font-display text-primary">Dual Wielding</p>
                <p>Any <strong className="text-foreground">1H weapon</strong> can be equipped in the off-hand using the second equip button () in the inventory. Off-hand weapons contribute their stats <strong className="text-foreground">and</strong> grant a <strong className="text-primary">bonus attack</strong> each combat tick:</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li><strong className="text-primary">30% damage</strong> of main-hand base damage</li>
                  <li><strong className="text-foreground">Separate hit roll</strong> — can miss independently of main-hand</li>
                  <li><strong className="text-foreground">Can crit independently</strong> using the same crit range</li>
                  <li>No affinity bonus from the off-hand weapon tag</li>
                  <li>No stealth/buff multipliers — raw damage only</li>
                  <li>Shields in the off-hand do <em>not</em> trigger a bonus attack</li>
                </ul>

                <p className="font-display text-primary mt-2">Shield Defensive Bonus</p>
                <p>To compensate for losing the off-hand bonus attack, equipping a <strong className="text-foreground">shield</strong> in the off-hand grants unique defensive bonuses:</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li><strong className="text-primary">+1 AC</strong> — flat bonus stacking with DEX-based AC and equipment AC</li>
                  <li><strong className="text-primary">+5% Crit Resistance</strong> — additive bonus stacking with WIS-based anti-crit (chance to downgrade incoming crits)</li>
                  <li><strong className="text-primary">Block</strong> — chance to reduce incoming damage by a flat amount (DEX → chance, STR → amount)</li>
                </ul>
                <p className="text-muted-foreground/70 italic mt-1">Trade-off: dual-wield weapons add ~2–4 DPS via bonus attacks; a shield sacrifices that offense for consistent damage mitigation and block.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 8. Stamina (MP) */}
          <AccordionItem value="stamina" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Stamina (Move Points)
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-3 text-xs text-muted-foreground">
                <p>Stamina (MP) limits how far you can travel before needing to rest. Each move between nodes costs <strong className="text-foreground">10 MP</strong>. A 500ms cooldown prevents rapid movement spam.</p>

                <div className="space-y-1">
                  <p><strong className="text-foreground">Max MP Formula:</strong> 100 + 5 × max(CON, 0) + 2 × (level − 1)</p>
                  <p><strong className="text-foreground">Regen Rate:</strong> round((5 + 0.25 × CON) × 0.67) MP per 2 seconds, settled every 4 seconds</p>
                  <p><strong className="text-foreground">Inn Bonus:</strong> Regen rate tripled (×3) while resting at an Inn</p>
                  <p><strong className="text-foreground">Movement Cost:</strong> 10 MP per node traversal (base)</p>
                </div>

                <div className="space-y-1 bg-background/40 p-2 rounded border border-border">
                  <p className="text-foreground font-display text-xs"> Encumbrance</p>
                  <p>Players have a <strong className="text-foreground">carry capacity</strong> based on Strength:</p>
                  <p><strong className="text-foreground">Carry Capacity</strong> = floor(STR + 2), minimum 10</p>
                  <p>Items have different <strong className="text-foreground">weights</strong>: equipment = 1 slot, consumables = ⅓ slot. Equipped items and belted potions don't count.</p>
                  <p>Exceeding capacity doesn't prevent picking up items, but <strong className="text-foreground">increases movement cost</strong>:</p>
                  <p><strong className="text-foreground">Move Cost</strong> = 10 + (weight over capacity × 5) MP</p>
                  <p className="text-muted-foreground">Example: STR 14 gives capacity 16. Equipped items do not count toward bag weight.</p>
                </div>

                <p className="text-muted-foreground">CON investment gives every class higher max MP and faster recovery. STR-focused classes like Warriors can carry more items before becoming encumbered.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="milestones" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Milestone Rewards
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-3 text-xs text-muted-foreground">
                <p>Character progression includes sustain, utility, and prestige milestones that reduce downtime and improve quality of life.</p>

                <Card className="bg-card/30">
                  <CardContent className="p-3 space-y-2">
                    <p className="text-xs font-display text-primary"> HP & CP Regeneration (Level 20+)</p>
                    <p>Starting at level 20, characters gain flat bonus regeneration per tick that scales every 5 levels. This stacks additively with CON regen, equipment regen, food, and inn bonuses.</p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Level</TableHead>
                          <TableHead className="text-xs">HP Regen</TableHead>
                          <TableHead className="text-xs">CP Regen</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow><TableCell className="text-xs">20</TableCell><TableCell className="text-xs">+2</TableCell><TableCell className="text-xs">+1</TableCell></TableRow>
                        <TableRow><TableCell className="text-xs">25</TableCell><TableCell className="text-xs">+4</TableCell><TableCell className="text-xs">+2</TableCell></TableRow>
                        <TableRow><TableCell className="text-xs">30</TableCell><TableCell className="text-xs">+6</TableCell><TableCell className="text-xs">+3</TableCell></TableRow>
                        <TableRow><TableCell className="text-xs">35</TableCell><TableCell className="text-xs">+8</TableCell><TableCell className="text-xs">+4</TableCell></TableRow>
                        <TableRow><TableCell className="text-xs">40</TableCell><TableCell className="text-xs">+10</TableCell><TableCell className="text-xs">+5</TableCell></TableRow>
                      </TableBody>
                    </Table>
                    <p className="text-[10px] text-muted-foreground/70">This reduces downtime between fights and makes high-level characters more self-sufficient without replacing consumables.</p>
                  </CardContent>
                </Card>

                <Card className="bg-card/30">
                  <CardContent className="p-3 space-y-2">
                    <p className="text-xs font-display text-primary"> Utility Unlocks</p>
                    <p><strong className="text-foreground">Level 22 — Teleport / Arcane Recall:</strong> Travel instantly between visited teleport nodes. When used from a non-teleport node, a temporary waymark is left for a return trip.</p>
                    <p><strong className="text-foreground">Level 26 — Summon Player:</strong> Summon any online player to your location by typing their name. Uses the same distance-based CP cost as teleportation. Does not require party membership — useful for meeting up with friends anywhere in the world.</p>
                  </CardContent>
                </Card>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Level</TableHead>
                      <TableHead className="text-xs">Reward</TableHead>
                      <TableHead className="text-xs">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow><TableCell className="text-xs">20</TableCell><TableCell className="text-xs"> Regen Milestone</TableCell><TableCell className="text-xs">+2 HP / +1 CP regen per tick</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">22</TableCell><TableCell className="text-xs"> Teleport</TableCell><TableCell className="text-xs">Arcane Recall from any non-combat node</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">25</TableCell><TableCell className="text-xs"> Regen Milestone</TableCell><TableCell className="text-xs">+4 HP / +2 CP regen per tick</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">26</TableCell><TableCell className="text-xs"> Summon Player</TableCell><TableCell className="text-xs">Summon any online player to your location (CP cost based on distance)</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">25</TableCell><TableCell className="text-xs"> Title: Lord / Lady</TableCell><TableCell className="text-xs">First nobility title</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">28</TableCell><TableCell className="text-xs"> Title: Baron / Baroness</TableCell><TableCell className="text-xs">Replaces previous title</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">30</TableCell><TableCell className="text-xs"> Soulforged Ring (Tier 1)</TableCell><TableCell className="text-xs">Claim your Soulforged Ring at the Soulforge</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">31</TableCell><TableCell className="text-xs"> Title: Count / Countess</TableCell><TableCell className="text-xs">Replaces previous title</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">33</TableCell><TableCell className="text-xs"> Tempered Soulforged Ring</TableCell><TableCell className="text-xs">Re-forge ring with a higher stat budget</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">34</TableCell><TableCell className="text-xs"> Title: Viscount / Viscountess</TableCell><TableCell className="text-xs">Replaces previous title</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">35</TableCell><TableCell className="text-xs"> Regen Milestone</TableCell><TableCell className="text-xs">+8 HP / +4 CP regen per tick</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">36</TableCell><TableCell className="text-xs"> Refined Soulforged Ring</TableCell><TableCell className="text-xs">Re-forge ring with a higher stat budget</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">37</TableCell><TableCell className="text-xs"> Title: Marquis / Marquise</TableCell><TableCell className="text-xs">Replaces previous title</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">39</TableCell><TableCell className="text-xs"> Masterwork Soulforged Ring</TableCell><TableCell className="text-xs">Re-forge ring with a higher stat budget</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">40</TableCell><TableCell className="text-xs"> Title: Duke / Duchess</TableCell><TableCell className="text-xs">+10 HP / +5 CP regen.</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">42</TableCell><TableCell className="text-xs"> Title: Prince / Princess +Ascended Ring</TableCell><TableCell className="text-xs">Maximum nobility title. Final ring re-forge.</TableCell></TableRow>
                    <TableRow><TableCell className="text-xs">—</TableCell><TableCell className="text-xs"> King / Queen</TableCell><TableCell className="text-xs">Killing blow on King Aldric. Lost after 30 min offline.</TableCell></TableRow>
                  </TableBody>
                </Table>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Teleports */}
          <AccordionItem value="teleports" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Teleports — Recall & Public Nodes
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p><strong className="text-foreground">Arcane Recall (level 22+):</strong> From any non-combat node, open the Teleport dialog to jump to a discovered teleport node. CP cost scales with grid distance.</p>
                <p><strong className="text-foreground">Discovered teleports:</strong> A teleport node normally appears in your Recall list only after you have physically visited it.</p>
                <p><strong className="text-foreground">Public teleports (Overlord-tagged):</strong> Nodes flagged <code className="text-primary">is_public_teleport</code> in the Node Editor are <strong>always visible</strong> in every player's Recall list, even before discovery. Use this to advertise class halls, capital cities, event hubs, or anywhere new players should be able to find without a guide.</p>
                <p><strong className="text-foreground">Summon Player (level 26+):</strong> Type a player's name in the teleport dialog to bring them to your node. Same distance-based CP cost as Recall. No party requirement.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Treasure Maps */}
          <AccordionItem value="treasure-maps" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Treasure Maps
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>Treasure Maps are <strong className="text-foreground">quest items</strong> that reveal the location of a specific node inside a region. Great for pointing players at class halls, hidden dungeons, or event nodes without a written guide.</p>
                <p><strong className="text-foreground">Authoring:</strong> In the Item Editor, choose the <code className="text-primary">treasure_map</code> item type and pick a target region + target node. The map stores <code className="text-primary">map_data.region_id</code> and <code className="text-primary">map_data.target_node_id</code>.</p>
                <p><strong className="text-foreground">In-game use:</strong> Right-click the map in inventory to open the Map dialog, which renders the region's mini-map with a red ✕ over the target node. The map is <strong>not consumed</strong> on open — players can re-check it as often as they like.</p>
                <p><strong className="text-foreground">Handing maps out:</strong> Any NPC can grant a map via the <code className="text-primary">grant_npc_gift</code> RPC hooked into a dialogue topic — the standard flow for class-hall directions given by an in-world NPC.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Assassin Contracts */}
          <AccordionItem value="contracts" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Assassin Contracts
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>The Assassin class has an exclusive contract system run by <strong className="text-foreground">Silra Vane</strong> in the Assassin class hall.</p>
                <p><strong className="text-foreground">Taking a contract:</strong> Talk to Silra and pick up a contract. It writes to <code className="text-primary">characters.active_contract</code> with the target creature, area, and level. Only one contract can be active at a time.</p>
                <p><strong className="text-foreground">Fulfilling:</strong> Kill the marked creature anywhere in the world. The contract is resolved on the killing blow, awarding gold and Renown (rare marks pay a bonus).</p>
                <p><strong className="text-foreground">Abandoning:</strong> Talk to Silra again to drop the current contract via <code className="text-primary">assassin_abandon_contract</code> — no penalty beyond losing that contract slot.</p>
                <p>Non-Assassin classes never see the contract topic in dialogue.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Chat */}
          <AccordionItem value="chat" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Chat (Say & Whisper)
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>Press <strong className="text-foreground">Enter</strong> to open the chat input at the bottom of the event log. Press <strong className="text-foreground">Escape</strong> to cancel.</p>
                <div className="space-y-1">
                  <p><strong className="text-foreground">Say</strong> — Type a message and press Enter. All players at your current node will see it.</p>
                  <p className="ml-3 text-muted-foreground/80">Example: <code className="text-primary">Hello everyone!</code></p>
                  <p><strong className="text-foreground">Whisper</strong> — Send a private message to a specific player using <code className="text-primary">/w PlayerName message</code> or <code className="text-primary">/whisper PlayerName message</code>.</p>
                  <p className="ml-3 text-muted-foreground/80">Example: <code className="text-primary">/w Gandalf Want to party up?</code></p>
                </div>
                <p>Chat messages are ephemeral — they are not stored and will disappear when you change nodes or refresh.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Renown */}
          <AccordionItem value="renown" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Renown
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-3 text-xs text-muted-foreground">
                <p><strong className="text-foreground">Earning Renown:</strong> Available from level 1.</p>
                <p>Kill <Badge variant="outline" className="text-xs">rare</Badge> creatures: <code className="text-primary">max(1, floor(creatureLevel × 0.10))</code> Renown.</p>
                <p>Kill <Badge variant="outline" className="text-xs">boss</Badge> creatures: <code className="text-primary">floor(creatureLevel × 0.50)</code> Renown.</p>
                <p>Renown is split among party members at the same node.</p>
                <p><strong className="text-foreground">Lifetime Renown</strong> is tracked separately from your spendable balance — it never decreases and will be used for the upcoming <strong className="text-foreground">Renown Board</strong>.</p>

                <div>
                  <p className="font-display text-foreground mb-1">Training (Level 30+)</p>
                  <p>Visit a <strong className="text-foreground"> Trainer</strong> node to spend Renown on permanent attribute ranks beyond the level cap. The same Trainer panel also handles level-up stat allocation and respec.</p>
                  <p><strong className="text-foreground">Cost:</strong> <code className="text-primary">20 × (rank + 1)</code> RP per attempt (success or fail).</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Rank</TableHead>
                        <TableHead className="text-xs">0→1</TableHead>
                        <TableHead className="text-xs">1→2</TableHead>
                        <TableHead className="text-xs">2→3</TableHead>
                        <TableHead className="text-xs">3→4</TableHead>
                        <TableHead className="text-xs">4→5</TableHead>
                        <TableHead className="text-xs">5→6</TableHead>
                        <TableHead className="text-xs">6→7</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="text-xs font-medium">Cost</TableCell>
                        <TableCell className="text-xs">20</TableCell>
                        <TableCell className="text-xs">40</TableCell>
                        <TableCell className="text-xs">60</TableCell>
                        <TableCell className="text-xs">80</TableCell>
                        <TableCell className="text-xs">100</TableCell>
                        <TableCell className="text-xs">120</TableCell>
                        <TableCell className="text-xs text-destructive">140</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <div>
                  <p className="font-display text-foreground mb-1">Success Chance</p>
                  <p>Formula: <code className="text-primary">max(1%, 95% − rank × 15%)</code></p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Rank</TableHead>
                        <TableHead className="text-xs">0→1</TableHead>
                        <TableHead className="text-xs">1→2</TableHead>
                        <TableHead className="text-xs">2→3</TableHead>
                        <TableHead className="text-xs">3→4</TableHead>
                        <TableHead className="text-xs">4→5</TableHead>
                        <TableHead className="text-xs">5→6</TableHead>
                        <TableHead className="text-xs">6→7</TableHead>
                        <TableHead className="text-xs">7+</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="text-xs font-medium">Chance</TableCell>
                        <TableCell className="text-xs">95%</TableCell>
                        <TableCell className="text-xs">80%</TableCell>
                        <TableCell className="text-xs">65%</TableCell>
                        <TableCell className="text-xs">50%</TableCell>
                        <TableCell className="text-xs">35%</TableCell>
                        <TableCell className="text-xs">20%</TableCell>
                        <TableCell className="text-xs">5%</TableCell>
                        <TableCell className="text-xs text-destructive">1%</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <p className="text-muted-foreground/80 italic">Each trained rank adds +1 to that attribute permanently. Ranks are tracked per-stat, so spreading points is easier than deep-stacking a single attribute.</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Economy */}
          <AccordionItem value="economy" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Economy — Gold, Salvage & Trading
            </AccordionTrigger>
            <AccordionContent className="px-4 space-y-3">
              <Card className="bg-card/30 border-border">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary"> Gold</p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>The primary trade currency. Earned from killing creatures and selling items.</p>
                    <p><strong className="text-foreground">Creature drops:</strong> Gold scales with creature level and rarity. Humanoid creatures give a CHA-based bonus: <code className="text-primary">min(25%, modifier × 5%)</code> extra gold.</p>
                    <p><strong className="text-foreground">Selling items:</strong> Items sell for a percentage of their value. CHA improves sell price up to <strong className="text-foreground">80%</strong> and gives a buy discount capped at <strong className="text-foreground">10%</strong>.</p>
                    <p><strong className="text-foreground">Death penalty:</strong> <span className="text-destructive">10%</span> of current gold is lost on death.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/30 border-border">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-dwarvish"> Salvage</p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>A crafting currency used at the <strong className="text-foreground">Blacksmith</strong> and <strong className="text-foreground">Jewelcrafter</strong> forges. Dropped only by <strong className="text-foreground">non-humanoid creatures</strong> (beasts, monsters, etc.).</p>
                    <p><strong className="text-foreground">Drop formula:</strong> <code className="text-primary">1 + floor(level / 5)</code></p>
                    <p><strong className="text-foreground">Rarity multiplier:</strong> Regular ×1, <span className="text-elvish">Rare ×2</span>, <span className="text-destructive">Boss ×4</span></p>
                    <p><strong className="text-foreground">Forge cost:</strong> <code className="text-primary"> 5 + level×2</code> salvage + <code className="text-primary">level×5</code> gold + <strong className="text-foreground">1 matching gem</strong> per attempt.</p>
                    <p><strong className="text-foreground">Forge output:</strong> Random item for chosen slot, gated by the gems you own (see Gems below). <span className="text-foreground">Common</span> requires a primary gem; <span className="text-elvish">Uncommon</span> requires a hybrid gem. Rare/Unique items cannot be forged.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/30 border-border">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary"> Gems — Forge Gating</p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>Gems are a second forging material. The gem you spend determines what kind of item the forge will offer — pool entries are filtered to only show items whose dominant attribute(s) match a gem you own.</p>
                    <p><strong className="text-foreground">Primary gems (6, one per attribute):</strong> <span style={{ color: 'hsl(0,70%,55%)' }}>Garnet → STR</span>, <span style={{ color: 'hsl(50,90%,55%)' }}>Topaz → DEX</span>, <span style={{ color: 'hsl(140,60%,45%)' }}>Emerald → CON</span>, <span style={{ color: 'hsl(220,70%,60%)' }}>Sapphire → INT</span>, <span className="text-foreground">Pearl → WIS</span>, <span style={{ color: 'hsl(280,60%,65%)' }}>Amethyst → CHA</span>. Used to forge <strong>Common</strong> items whose top stat matches the gem.</p>
                    <p><strong className="text-foreground">Hybrid gems (6, one per attribute pair):</strong> <span style={{ color: 'hsl(30,90%,55%)' }}>Citrine STR+DEX</span>, <span style={{ color: 'hsl(160,50%,50%)' }}>Jade DEX+CON</span>, <span style={{ color: 'hsl(190,70%,55%)' }}>Aquamarine CON+INT</span>, <span style={{ color: 'hsl(250,40%,70%)' }}>Opal INT+WIS</span>, <span style={{ color: 'hsl(210,20%,80%)' }}>Moonstone WIS+CHA</span>, <span style={{ color: 'hsl(20,85%,60%)' }}>Sunstone CHA+STR</span>. Used to forge <span className="text-elvish">Uncommon</span> items whose top-2 stats match the pair.</p>
                    <p><strong className="text-foreground">Drops:</strong> Every creature has a <code className="text-primary">10%</code> chance per kill to drop a primary gem (uniformly random from the 6). Hybrids never drop directly.</p>
                    <p><strong className="text-foreground">Trading salvage:</strong> At the Jewelcrafter you can buy a chosen primary gem for <code className="text-primary">25 salvage</code> as bad-luck protection.</p>
                    <p><strong className="text-foreground">Combining hybrids:</strong> At the Jewelcrafter, fuse <code className="text-primary">1 of each matching primary</code> into 1 hybrid gem (e.g. Garnet + Topaz → Citrine). No salvage cost — the two primaries are the price.</p>
                    <p><strong className="text-foreground">Forge cost:</strong> 1 matching gem is consumed in addition to the normal salvage + gold cost on every forge attempt.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/30 border-border">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary"> Vendor Trading</p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>Vendors are found at specific nodes and carry a fixed stock of items.</p>
                    <p><strong className="text-foreground">Buying:</strong> Prices are set per item. CHA discount: <code className="text-primary">min(10%, modifier × 2%)</code> off.</p>
                    <p><strong className="text-foreground">Selling:</strong> Base sell price is 50% of item value. CHA bonus: <code className="text-primary">min(80%, 50% + modifier × 5%)</code>.</p>
                    <p><strong className="text-foreground">Stock:</strong> Each vendor item has limited stock. Identical items are grouped in the UI.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/30 border-border">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary"> Party Loot Splitting</p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>When a creature dies, <strong className="text-foreground">XP and gold</strong> are split among qualified recipients. Every qualified recipient receives the full salvage amount: 1 / 2 / 4 for regular / rare / boss creatures.</p>
                    <p><strong className="text-foreground">Item drops:</strong> Loot drops to the ground at the creature's node of death. Any player can pick it up (first come, first served).</p>
                    <p><strong className="text-foreground">Remote kills:</strong> If a creature dies from a DoT while you've moved away, loot drops at the creature's node — not yours.</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/30 border-border">
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-display text-primary"> Blacksmith — Repairs</p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>Blacksmith nodes allow repairing damaged equipment for gold.</p>
                    <p><strong className="text-foreground">Repair cost:</strong> <code className="text-primary">ceil((100 − durability) × itemValue × rarityMult / 100)</code></p>
                    <p><strong className="text-foreground">Unique items:</strong> <span className="text-destructive">Cannot be repaired</span> — they are permanently destroyed at 0% durability.</p>
                    <p><strong className="text-foreground">Common/Uncommon:</strong> Persist at 0% but become unequipped and unusable until repaired.</p>
                  </div>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>

          {/* Death & Respawn */}
          <AccordionItem value="death" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
Death & Respawn
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-1 text-xs text-muted-foreground">
                <p><strong className="text-foreground">Incapacitation:</strong> 3 seconds before respawn.</p>
                <p><strong className="text-foreground">Respawn Location:</strong> Starting node with 1 HP.</p>
                <p><strong className="text-foreground">Gold Penalty:</strong> 10% of current gold lost on death.</p>
                <p className="mt-2 text-amber-400"><strong>Wake-up carryover (hybrid combat):</strong> Persistent DoTs and debuffs (bleed, poison, ignite burn, curse) that were on you when you died are re-applied on respawn, so a low-HP respawn can immediately tick down again if you don't clear the effect (e.g. rest at an inn, use a heal, or wait it out).</p>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* World Slumber */}
          <AccordionItem value="slumber" className="border border-border rounded-lg bg-card/50">
            <AccordionTrigger data-manual-trigger className="px-4 py-3 font-display text-sm hover:no-underline">
World Slumber
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>The world <strong className="text-foreground">sleeps</strong> when no non-admin players have been active in the last <strong className="text-foreground">5 minutes</strong>. While asleep, gameplay crons (creature ticks, expirations) are paused to save server credits.</p>
                <p>The world <strong className="text-foreground">wakes automatically</strong> the moment any player logs in or moves. There is no waiting period on the player side.</p>
                <p><strong className="text-foreground">Admin-only login:</strong> Signing in with an Overlord / Steward role does <em>not</em> wake the world — you can inspect the admin panel without incurring the run cost of a live tick loop. Admin heartbeats are suppressed for slumber purposes.</p>
                <p>Overlords can see the current sleep/wake state and recent transitions on the <strong className="text-foreground">Admin Dashboard → World Slumber</strong> card.</p>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        </div>
      </ScrollArea>
    </AdminPageShell>
  );
}
