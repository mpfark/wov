import { CREATURE_ADMIN_ENABLED, CREATURE_ADMIN_GATE, mutateCreature } from './creature-admin';
import { useState, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Save, Trash2, Plus, Unlink, Skull, MessageSquare, Shield, Clock, Sparkles, Loader2, Pencil, Lock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { type AreaType } from '@/features/world';
import { useAreaTypes } from '@/features/world';
import ItemPickerList from './ItemPickerList';
import NodePicker from './NodePicker';
import CreaturePicker from './CreaturePicker';
import ItemPicker from './ItemPicker';
import IllustrationEditor from './IllustrationEditor';
import { areaTypePlaceholderUrl } from '@/lib/area-placeholder';
import { AdminEditorHeader, AdminStickyActions } from './common';
import { CLASS_LABELS, getPlayableClassKeys } from '@/shared/formulas/classes';
import { createLatestRequestGuard, createSubmissionFence } from './admin-operation-guards';
import { createConnectionRequestTracker, directionalMetadata, findExactConnection, submitReciprocalConnection, type NodeDirection } from './node-connection-admin';
import { createAdjacentNodeRequestTracker, submitAdjacentNode } from './adjacent-node-admin';

interface VendorEntry {
  id: string;
  item_id: string;
  price: number;
  stock: number;
  item?: { name: string; rarity: string };
}

interface NodeEditorPanelProps {
  nodeId: string | null;
  regions: any[];
  initialRegionId: string;
  allNodesGlobal: any[];
  onClose: () => void;
  onSaved: (newNodeId?: string) => void;
  isValar: boolean;
  adjacentToNodeId?: string | null;
  adjacentDirection?: string | null;
  nodePositions?: Map<string, { px: number; py: number }>;
}

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

const RARITY_COLORS: Record<string, string> = {
  regular: 'text-foreground',
  rare: 'text-blue-400',
  boss: 'text-primary',
};

const ITEM_RARITY_COLORS: Record<string, string> = {
  common: 'text-muted-foreground',
  uncommon: 'text-elvish',
  rare: 'text-blue-400',
  unique: 'text-primary',
};

function formatRespawn(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

/** Rich label for a node: name if set, otherwise AreaName (flags) (#shortId) */
function getNodeLabel(node: any, areas: any[]): string {
  if (node?.name?.trim()) return node.name;
  const flags: string[] = [];
  if (node?.is_inn) flags.push('Inn');
  if (node?.is_vendor) flags.push('Vendor');
  if (node?.is_blacksmith) flags.push('Blacksmith');
  if (node?.is_jewelcrafter) flags.push('Jewelcrafter');
  if (node?.is_teleport) flags.push(node?.is_public_teleport ? 'Teleport★' : 'Teleport');
  if (node?.is_trainer) flags.push('Trainer');
  if ((node as any)?.is_heraldry) flags.push('Heraldry');
  const area = node?.area_id ? areas.find((a: any) => a.id === node.area_id) : null;
  const areaName = area?.name || 'Unknown';
  const flagStr = flags.length > 0 ? ` (${flags.join(', ')})` : '';
  const shortId = `#${(node?.id || '').slice(0, 4)}`;
  return `${areaName}${flagStr} (${shortId})`;
}

/* ─── AI Suggest Lock Hint Button ────────────────────── */
function AiSuggestHintButton({ lockKey, direction, nodeName, nodeDescription, regionName, onSuggestion }: {
  lockKey: string;
  direction: string;
  nodeName: string;
  nodeDescription: string;
  regionName: string;
  onSuggestion: (hint: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const suggest = async () => {
    if (!lockKey.trim()) {
      toast.error('Set a Lock Key first');
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-name-suggest', {
        body: {
          type: 'lock_hint',
          context: {
            lock_key: lockKey,
            direction,
            node_name: nodeName,
            node_description: nodeDescription,
            region_name: regionName,
          },
        },
      });
      if (error) throw error;
      if (!data?.hint) throw new Error('No hint returned');
      onSuggestion(data.hint);
      toast.success('Hint suggested');
    } catch (e: any) {
      toast.error(e.message || 'AI suggestion failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={suggest}
      disabled={loading || !lockKey.trim()}
      title={lockKey.trim() ? 'AI Suggest hint from lock key + location' : 'Enter a Lock Key first'}
      className="h-8 shrink-0"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
    </Button>
  );
}

/* ─── ConnectionsManager ─────────────────────────────── */
function ConnectionsManager({ nodeId, connections, allNodesGlobal, allAreas, allRegions, onUpdated, onConnectionsChanged, suggestedNodes, nodeName: parentNodeName, nodeDescription, regionName }: {
  nodeId: string;
  connections: string;
  allNodesGlobal: any[];
  allAreas: any[];
  allRegions: any[];
  onUpdated: () => void;
  onConnectionsChanged?: (connectionsJson: string) => void;
  suggestedNodes?: Array<{ id: string; direction: string; name: string }>;
  nodeName: string;
  nodeDescription: string;
  regionName: string;
}) {
  const [addDir, setAddDir] = useState('N');
  const [addNodeId, setAddNodeId] = useState('');
  const [addLabel, setAddLabel] = useState('');
  const [addHidden, setAddHidden] = useState(false);
  const [addLocked, setAddLocked] = useState(false);
  const [addLockKey, setAddLockKey] = useState('');
  const [addLockHint, setAddLockHint] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingConnId, setEditingConnId] = useState<string | null>(null);
  const [editDir, setEditDir] = useState('N');
  const [editLabel, setEditLabel] = useState('');
  const [editHidden, setEditHidden] = useState(false);
  const [editLocked, setEditLocked] = useState(false);
  const [editLockKey, setEditLockKey] = useState('');
  const [editLockHint, setEditLockHint] = useState('');
  const operationFence = useRef(createSubmissionFence());
  const refreshGuard = useRef(createLatestRequestGuard());
  const requestTracker = useRef(createConnectionRequestTracker());

  useEffect(() => () => { operationFence.current.invalidate(); refreshGuard.current.invalidate(); }, [nodeId]);

  const parsed: { node_id: string; direction: string; label?: string; hidden?: boolean; locked?: boolean; lock_key?: string; lock_hint?: string }[] = (() => {
    try { return JSON.parse(connections) || []; } catch { return []; }
  })();

  const nodeName = (id: string) => {
    const n = allNodesGlobal.find((n: any) => n.id === id);
    return n ? getNodeLabel(n, allAreas) : `#${id.slice(0, 6)}`;
  };

  const startEditConnection = (c: { node_id: string; direction: string; label?: string; hidden?: boolean; locked?: boolean; lock_key?: string; lock_hint?: string }) => {
    setEditingConnId(c.node_id);
    setEditDir(c.direction);
    setEditLabel(c.label || '');
    setEditHidden(!!c.hidden);
    setEditLocked(!!c.locked);
    setEditLockKey(c.lock_key || '');
    setEditLockHint(c.lock_hint || '');
  };

  const refreshFromDb = async () => {
    const request = refreshGuard.current.begin();
    const { data } = await supabase.from('nodes').select('connections').eq('id', nodeId).single();
    if (data && onConnectionsChanged && refreshGuard.current.isCurrent(request)) {
      onConnectionsChanged(JSON.stringify(data.connections ?? [], null, 2));
    }
  };

  const saveEditConnection = async () => {
    if (!editingConnId) return;
    const operation = operationFence.current.tryAcquire();
    if (operation === false) return;
    setSaving(true);
    const source = findExactConnection(parsed, editingConnId);
    const targetNode = allNodesGlobal.find((n: any) => n.id === editingConnId);
    const target = findExactConnection(targetNode?.connections, nodeId);
    const result = await submitReciprocalConnection({ operation: 'edit', sourceNodeId: nodeId, targetNodeId: editingConnId, expectedSourceEntry: source, expectedTargetEntry: target, desiredDirection: editDir as NodeDirection, desiredHidden: editHidden, desiredSourceDirectionalMetadata: directionalMetadata({ label: editLabel, locked: editLocked, lock_key: editLockKey, lock_hint: editLockHint }) }, requestTracker.current);
    if (!operationFence.current.release(operation)) return;
    if (!result.ok) { setSaving(false); toast.error(`Connection update refused: ${result.kind}`); return; }
    await refreshFromDb();
    toast.success('Connection updated');
    setEditingConnId(null);
    setSaving(false);
    onUpdated();
  };

  const addConnection = async () => {
    if (!addNodeId) return toast.error('Select a target node');
    if (parsed.some(c => c.node_id === addNodeId)) return toast.error('Already connected to that node');
    const operation = operationFence.current.tryAcquire();
    if (operation === false) return;
    setSaving(true);
    const result = await submitReciprocalConnection({ operation: 'create', sourceNodeId: nodeId, targetNodeId: addNodeId, expectedSourceEntry: null, expectedTargetEntry: null, desiredDirection: addDir as NodeDirection, desiredHidden: addHidden, desiredSourceDirectionalMetadata: directionalMetadata({ label: addLabel, locked: addLocked, lock_key: addLockKey, lock_hint: addLockHint }) }, requestTracker.current);
    if (!operationFence.current.release(operation)) return;
    if (!result.ok) { setSaving(false); toast.error(`Connection creation refused: ${result.kind}`); return; }
    await refreshFromDb();
    toast.success('Connection added');
    setAddNodeId('');
    setAddLabel('');
    setAddHidden(false);
    setAddLocked(false);
    setAddLockKey('');
    setAddLockHint('');
    setSaving(false);
    onUpdated();
  };

  const removeConnection = async (targetId: string) => {
    const source = findExactConnection(parsed, targetId);
    const targetNode = allNodesGlobal.find((n: any) => n.id === targetId);
    const target = findExactConnection(targetNode?.connections, nodeId);
    if (!source || !target) return toast.error('Connection is not a valid ordinary reciprocal pair');
    if (!window.confirm(`Remove the reciprocal connection to "${nodeName(targetId)}"?`)) return;
    const operation = operationFence.current.tryAcquire();
    if (operation === false) return;
    setSaving(true);
    const result = await submitReciprocalConnection({ operation: 'remove', sourceNodeId: nodeId, targetNodeId: targetId, expectedSourceEntry: source, expectedTargetEntry: target }, requestTracker.current);
    if (!operationFence.current.release(operation)) return;
    if (!result.ok) { setSaving(false); toast.error(`Connection removal refused: ${result.kind}`); return; }
    await refreshFromDb();
    toast.success('Connection removed');
    setSaving(false);
    onUpdated();
  };

  const availableNodes = allNodesGlobal.filter((n: any) => n.id !== nodeId && !parsed.some(c => c.node_id === n.id));

  // Quick-connect a suggested node with a specific direction
  const quickConnect = async (targetId: string, direction: string) => {
    if (parsed.some(c => c.node_id === targetId)) return;
    const operation = operationFence.current.tryAcquire();
    if (operation === false) return;
    setSaving(true);
    const result = await submitReciprocalConnection({ operation: 'create', sourceNodeId: nodeId, targetNodeId: targetId, expectedSourceEntry: null, expectedTargetEntry: null, desiredDirection: direction as NodeDirection, desiredHidden: false, desiredSourceDirectionalMetadata: {} }, requestTracker.current);
    if (!operationFence.current.release(operation)) return;
    if (!result.ok) { setSaving(false); toast.error(`Connection creation refused: ${result.kind}`); return; }
    await refreshFromDb();
    toast.success('Connection added');
    setSaving(false);
    onUpdated();
  };

  // Filter suggested nodes to those not already connected
  const suggestions = (suggestedNodes || [])
    .filter(s => s.id !== nodeId && !parsed.some(c => c.node_id === s.id));

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        {parsed.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No connections yet.</p>
        )}
        {parsed.map(c => (
          <div key={c.node_id}>
            {editingConnId === c.node_id ? (
              <div className="p-2 rounded border border-primary/50 bg-primary/5 space-y-2">
                <p className="font-display text-xs text-primary">Editing: {nodeName(c.node_id)}</p>
                <div className="grid grid-cols-[auto_1fr] gap-2">
                  <div>
                    <label className="text-[10px] text-muted-foreground">Direction</label>
                    <Select value={editDir} onValueChange={setEditDir}>
                      <SelectTrigger className="h-8 text-xs w-20"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-popover border-border z-50">
                        {DIRECTIONS.map(d => (
                          <SelectItem key={d} value={d} className="text-xs">{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Label</label>
                    <Input value={editLabel} onChange={e => setEditLabel(e.target.value)} className="h-8 text-xs" placeholder="Label (optional)" />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={editHidden} onChange={e => setEditHidden(e.target.checked)} />
                  Hidden (discoverable via search)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={editLocked} onChange={e => setEditLocked(e.target.checked)} />
Locked (requires key item)
                </label>
                {editLocked && (
                  <>
                    <Input value={editLockKey} onChange={e => setEditLockKey(e.target.value)} className="h-8 text-xs" placeholder="Lock Key (item name)" />
                    <div className="flex gap-2 items-start">
                      <Textarea
                        value={editLockHint}
                        onChange={e => setEditLockHint(e.target.value)}
                        rows={2}
                        className="text-xs flex-1"
                        placeholder="Hint shown when players search (e.g. 'The gate seems sturdy. Perhaps the innkeeper holds the key.')"
                      />
                      <AiSuggestHintButton
                        lockKey={editLockKey}
                        direction={editDir}
                        nodeName={parentNodeName}
                        nodeDescription={nodeDescription}
                        regionName={regionName}
                        onSuggestion={(h) => setEditLockHint(h)}
                      />
                    </div>
                  </>
                )}
                <div className="flex gap-2">
                  <Button size="sm" onClick={saveEditConnection} disabled={saving} className="h-7 text-xs font-display">
                    <Save className="w-3 h-3 mr-1" /> Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingConnId(null)} className="h-7 text-xs">Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-2 rounded border border-border bg-background/40">
                <span className="font-display text-sm flex-1">{nodeName(c.node_id)}</span>
                <span className="text-xs text-muted-foreground font-mono">{c.direction}</span>
                {c.label && <span className="text-xs text-muted-foreground italic">{c.label}</span>}
                {c.hidden && <span className="text-[10px] text-primary/70 font-mono"> Hidden</span>}
                {c.locked && <span className="text-[10px] text-amber-500/70 font-mono"> {c.lock_key}</span>}
                {c.locked && c.lock_hint && <span title={c.lock_hint}><Lock className="h-3 w-3 text-muted-foreground" /></span>}
                <Button size="sm" variant="ghost" disabled={saving} onClick={() => startEditConnection(c)} className="h-6 px-2 text-[10px]">
                  Edit
                </Button>
                <Button size="sm" variant="destructive" disabled={saving} onClick={() => removeConnection(c.node_id)} className="h-6 w-6 p-0">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="border-t border-border pt-3 space-y-2">
        <p className="font-display text-xs text-primary">Add Connection</p>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <div>
            <label className="text-[10px] text-muted-foreground">Target Node</label>
            <NodePicker
              nodes={availableNodes}
              regions={allRegions}
              areas={allAreas}
              value={addNodeId || null}
              onChange={v => setAddNodeId(v || '')}
              placeholder="Select node..."
            />
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground">Direction</label>
            <Select value={addDir} onValueChange={setAddDir}>
              <SelectTrigger className="h-8 text-xs w-20"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-popover border-border z-50">
                {DIRECTIONS.map(d => (
                  <SelectItem key={d} value={d} className="text-xs">{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Input placeholder="Label (optional)" value={addLabel}
          onChange={e => setAddLabel(e.target.value)} className="h-8 text-xs" />
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input type="checkbox" checked={addHidden} onChange={e => setAddHidden(e.target.checked)} />
          Hidden (discoverable via search)
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input type="checkbox" checked={addLocked} onChange={e => setAddLocked(e.target.checked)} />
Locked (requires key item)
        </label>
        {addLocked && (
          <>
            <Input placeholder="Lock Key (item name)" value={addLockKey}
              onChange={e => setAddLockKey(e.target.value)} className="h-8 text-xs" />
            <div className="flex gap-2 items-start">
              <Textarea
                placeholder="Hint shown when players search (e.g. 'The gate seems sturdy. Perhaps the innkeeper holds the key.')"
                value={addLockHint}
                onChange={e => setAddLockHint(e.target.value)}
                rows={2}
                className="text-xs flex-1"
              />
              <AiSuggestHintButton
                lockKey={addLockKey}
                direction={addDir}
                nodeName={parentNodeName}
                nodeDescription={nodeDescription}
                regionName={regionName}
                onSuggestion={(h) => setAddLockHint(h)}
              />
            </div>
          </>
        )}
        <Button onClick={addConnection} disabled={saving || !addNodeId} className="font-display text-xs">
          <Plus className="w-3 h-3 mr-1" /> Add Connection
        </Button>
      </div>

      {/* Suggested Connections (nearby unconnected nodes) */}
      {suggestions.length > 0 && (
        <div className="border-t border-border pt-3 space-y-2">
          <p className="font-display text-xs text-accent-foreground"> Nearby Nodes</p>
          <div className="space-y-1">
            {suggestions.map((s: any) => (
              <div key={s.id} className="flex items-center gap-2 p-1.5 rounded border border-dashed border-accent/30 bg-accent/5">
                <span className="font-mono text-[10px] text-primary font-bold w-6 text-center shrink-0">{s.direction}</span>
                <span className="font-display text-xs truncate flex-1">{s.name}</span>
                <Button size="sm" variant="outline" disabled={saving}
                  onClick={() => quickConnect(s.id, s.direction)}
                  className="h-6 px-2 text-[10px] shrink-0">
                  <Plus className="w-3 h-3 mr-1" /> Connect
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── AI Suggest Button for Nodes ────────────────────── */
function AiSuggestNodeButton({ form, selectedRegionId, regions, allAreas, allNodesGlobal, onSuggestion }: {
  form: { area_id: string; is_vendor: boolean; is_inn: boolean; is_blacksmith: boolean; is_jewelcrafter?: boolean; is_teleport: boolean; connections: string };
  selectedRegionId: string;
  regions: any[];
  allAreas: any[];
  allNodesGlobal: any[];
  onSuggestion: (name: string, description: string) => void;
}) {
  const [loading, setLoading] = useState(false);

  const suggest = async () => {
    setLoading(true);
    try {
      const region = regions.find((r: any) => r.id === selectedRegionId);
      const area = allAreas.find((a: any) => a.id === form.area_id);
      let nearbyNodes: string[] = [];
      try {
        const conns = JSON.parse(form.connections) as any[];
        nearbyNodes = conns.map(c => {
          const n = allNodesGlobal.find((nd: any) => nd.id === c.node_id);
          return n?.name?.trim() || '';
        }).filter(Boolean);
      } catch {}

      const { data, error } = await supabase.functions.invoke('ai-name-suggest', {
        body: {
          type: 'node',
          context: {
            area_name: area?.name || '',
            area_type: area?.area_type || '',
            area_description: area?.description || '',
            region_name: region?.name || '',
            is_vendor: form.is_vendor,
            is_inn: form.is_inn,
            is_blacksmith: form.is_blacksmith,
            is_teleport: form.is_teleport,
            nearby_nodes: nearbyNodes.join(', ') || 'none',
          },
        },
      });
      if (error) throw error;
      onSuggestion(data.name, data.description);
      toast.success('AI suggestion applied');
    } catch (e: any) {
      toast.error(e.message || 'AI suggestion failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={suggest} disabled={loading} title="AI Suggest name & description" className="h-8 shrink-0">
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
    </Button>
  );
}

/* ─── AI Suggest Description-Only Button ────────────────── */
function AiSuggestNodeDescriptionButton({ form, selectedRegionId, regions, allAreas, allNodesGlobal, onSuggestion }: {
  form: { name: string; area_id: string; is_vendor: boolean; is_inn: boolean; is_blacksmith: boolean; is_jewelcrafter?: boolean; is_teleport: boolean; connections: string };
  selectedRegionId: string;
  regions: any[];
  allAreas: any[];
  allNodesGlobal: any[];
  onSuggestion: (description: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const disabled = !form.name.trim();

  const suggest = async () => {
    if (disabled) {
      toast.error('Enter a node name first');
      return;
    }
    setLoading(true);
    try {
      const region = regions.find((r: any) => r.id === selectedRegionId);
      const area = allAreas.find((a: any) => a.id === form.area_id);
      let nearbyNodes: string[] = [];
      try {
        const conns = JSON.parse(form.connections) as any[];
        nearbyNodes = conns.map(c => {
          const n = allNodesGlobal.find((nd: any) => nd.id === c.node_id);
          return n?.name?.trim() || '';
        }).filter(Boolean);
      } catch {}

      const { data, error } = await supabase.functions.invoke('ai-name-suggest', {
        body: {
          type: 'node_description',
          context: {
            node_name: form.name,
            area_name: area?.name || '',
            area_type: area?.area_type || '',
            area_description: area?.description || '',
            region_name: region?.name || '',
            is_vendor: form.is_vendor,
            is_inn: form.is_inn,
            is_blacksmith: form.is_blacksmith,
            is_jewelcrafter: form.is_jewelcrafter,
            is_teleport: form.is_teleport,
            nearby_nodes: nearbyNodes.join(', ') || 'none',
          },
        },
      });
      if (error) throw error;
      onSuggestion(data.description);
      toast.success('AI description applied');
    } catch (e: any) {
      toast.error(e.message || 'AI suggestion failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={suggest} disabled={loading || disabled}
      title={disabled ? 'Enter a node name first' : 'AI Suggest description (keeps current name)'} className="h-8 shrink-0">
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
    </Button>
  );
}

/* ─── Main component ────────────────────────────────── */

export default function NodeEditorPanel({
  nodeId, regions, initialRegionId, allNodesGlobal, onClose, onSaved, isValar, adjacentToNodeId, adjacentDirection, nodePositions,
}: NodeEditorPanelProps) {
  const [form, setForm] = useState({
    name: '', description: '', is_vendor: false, is_inn: false, is_blacksmith: false, is_jewelcrafter: false, is_stonebinder: false, is_teleport: false, is_public_teleport: false, is_trainer: false, is_marketplace: false, is_soulforge: false, is_heraldry: false,
    connections: '[]', searchable_items: [] as { item_id: string; chance: number }[],
    area_id: '' as string,
    illustration_url: '', illustration_metadata: {} as Record<string, string>,
    class_hall: '' as string,
  });
  const [generatingNpc, setGeneratingNpc] = useState(false);
  const [selectedRegionId, setSelectedRegionId] = useState(initialRegionId);
  const { areaTypes, refetch: _refetchAreaTypes } = useAreaTypes();
  const [creatures, setCreatures] = useState<any[]>([]);
  const [npcs, setNpcs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [vendorItems, setVendorItems] = useState<VendorEntry[]>([]);
  const [allItems, setAllItems] = useState<{ id: string; name: string; rarity: string; value: number; level: number; slot: string | null }[]>([]);
  const [vendorForm, setVendorForm] = useState({ item_id: '', price: 10, stock: -1 });
  const [activeNodeId, setActiveNodeId] = useState<string | null>(nodeId);
  const [allAreas, setAllAreas] = useState<{ id: string; name: string; region_id: string; area_type: string; description: string }[]>([]);
  const [areaDialogOpen, setAreaDialogOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<{ id?: string; name: string; description: string; region_id: string; area_type: AreaType } | null>(null);
  const [areaSaving, setAreaSaving] = useState(false);
  const adjacentCreationFence = useRef(createSubmissionFence());
  const adjacentRequestTracker = useRef(createAdjacentNodeRequestTracker());
  const adjacentParent = adjacentToNodeId ? allNodesGlobal.find((n: any) => n.id === adjacentToNodeId) : null;

  // For assigning existing entities
  const [allCreatures, setAllCreatures] = useState<any[]>([]);
  const [allNpcs, setAllNpcs] = useState<any[]>([]);
  const [assignCreatureId, setAssignCreatureId] = useState('');
  const [assignNpcId, setAssignNpcId] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Loot table info for creature display
  const [lootTableMap, setLootTableMap] = useState<Record<string, string>>({});

  // Compute suggested nearby nodes using layout positions (matching map dotted lines)
  // Returns { id, direction, name } where direction is computed from relative position
  const suggestedNodes = useMemo(() => {
    if (!activeNodeId || !nodePositions || nodePositions.size === 0) return [];
    const currentPos = nodePositions.get(activeNodeId);
    if (!currentPos) return [];
    const nodeMap = new Map(allNodesGlobal.map((n: any) => [n.id, n]));
    const currentNode = nodeMap.get(activeNodeId);
    if (!currentNode) return [];
    const directConns = new Set((currentNode.connections || []).map((c: any) => c.node_id));
    const PROXIMITY = 140;

    const results: Array<{ id: string; direction: string; name: string; dist: number }> = [];
    nodePositions.forEach((pos, id) => {
      if (id === activeNodeId || directConns.has(id)) return;
      const dx = pos.px - currentPos.px;
      const dy = pos.py - currentPos.py;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > PROXIMITY) return;
      // Compute compass direction from angle
      const angle = Math.atan2(-dy, dx) * (180 / Math.PI); // -dy because y-axis is inverted in SVG
      let dir: string;
      if (angle >= -22.5 && angle < 22.5) dir = 'E';
      else if (angle >= 22.5 && angle < 67.5) dir = 'NE';
      else if (angle >= 67.5 && angle < 112.5) dir = 'N';
      else if (angle >= 112.5 && angle < 157.5) dir = 'NW';
      else if (angle >= 157.5 || angle < -157.5) dir = 'W';
      else if (angle >= -157.5 && angle < -112.5) dir = 'SW';
      else if (angle >= -112.5 && angle < -67.5) dir = 'S';
      else dir = 'SE';

      const node = nodeMap.get(id);
      const name = node ? getNodeLabel(node, allAreas) : `#${id.slice(0, 6)}`;
      results.push({ id, direction: dir, name, dist });
    });
    return results.sort((a, b) => a.dist - b.dist).slice(0, 8).map(({ dist, ...r }) => r);
  }, [activeNodeId, allNodesGlobal, nodePositions, allAreas]);

  useEffect(() => {
    adjacentCreationFence.current.invalidate();
    adjacentRequestTracker.current = createAdjacentNodeRequestTracker();
    setLoading(false);
    setActiveNodeId(nodeId);
    setSelectedRegionId(initialRegionId);
    (async () => {
      const { fetchAllRows } = await import('@/lib/supabase-paginate');
      const data = await fetchAllRows<any>((from, to) =>
        supabase.from('items').select('id, name, rarity, value, level, slot').order('name').range(from, to)
      );
      setAllItems(data);
    })();
    // Load all unassigned creatures and NPCs for the picker
    Promise.all([
      supabase.from('creatures').select('id, name, level, rarity, is_aggressive, is_humanoid, hp, max_hp, ac, node_id').order('name'),
      supabase.from('npcs').select('id, name, description, dialogue, node_id').order('name'),
      supabase.from('loot_tables').select('id, name'),
      supabase.from('areas').select('id, name, region_id, area_type, description').order('name'),
    ]).then(([cr, np, lt, ar]) => {
      setAllCreatures(cr.data || []);
      setAllNpcs(np.data || []);
      const map: Record<string, string> = {};
      for (const t of (lt.data || [])) map[t.id] = t.name;
      setLootTableMap(map);
      setAllAreas((ar.data || []) as any);
    });
    if (nodeId) {
      loadNode(nodeId);
      loadCreatures(nodeId);
      loadNpcs(nodeId);
      loadVendorInventory(nodeId);
    } else {
      setForm({ name: '', description: '', is_vendor: false, is_inn: false, is_blacksmith: false, is_jewelcrafter: false, is_stonebinder: false, is_teleport: false, is_public_teleport: false, is_trainer: false, is_marketplace: false, is_soulforge: false, is_heraldry: false, connections: '[]', searchable_items: [], area_id: adjacentParent?.area_id || '', illustration_url: '', illustration_metadata: {}, class_hall: '' });
      setCreatures([]);
      setNpcs([]);
      setVendorItems([]);
    }
    setAssignCreatureId('');
    setAssignNpcId('');
    setVendorForm({ item_id: '', price: 10, stock: -1 });
  }, [nodeId, initialRegionId, adjacentToNodeId, adjacentDirection]);

  const loadNode = async (id: string) => {
    const { data } = await supabase.from('nodes').select('*').eq('id', id).single();
    if (data) {
      setForm({
        name: data.name, description: data.description, is_vendor: data.is_vendor,
        is_inn: data.is_inn ?? false,
        is_blacksmith: (data as any).is_blacksmith ?? false,
        is_jewelcrafter: (data as any).is_jewelcrafter ?? false,
        is_stonebinder: (data as any).is_stonebinder ?? false,
        is_teleport: (data as any).is_teleport ?? false,
        is_public_teleport: (data as any).is_public_teleport ?? false,
        is_trainer: (data as any).is_trainer ?? false,
        is_marketplace: (data as any).is_marketplace ?? false,
        is_soulforge: (data as any).is_soulforge ?? false,
        is_heraldry: (data as any).is_heraldry ?? false,
        connections: JSON.stringify(data.connections, null, 2),
        searchable_items: Array.isArray(data.searchable_items) ? data.searchable_items as any : [],
        area_id: (data as any).area_id || '',
        illustration_url: (data as any).illustration_url || '',
        illustration_metadata: (data as any).illustration_metadata || {},
        class_hall: (data as any).class_hall || '',
      });
      setSelectedRegionId(data.region_id);
    }
  };

  const loadCreatures = async (id: string) => {
    const { data } = await supabase
      .from('creatures')
      .select('id, name, level, rarity, is_aggressive, is_humanoid, hp, max_hp, ac, loot_table_id, loot_table, drop_chance, respawn_seconds, is_alive, stats')
      .eq('node_id', id)
      .order('name');
    setCreatures(data || []);
  };

  const loadNpcs = async (id: string) => {
    const { data } = await supabase.from('npcs').select('*').eq('node_id', id).order('name');
    setNpcs(data || []);
  };

  /* ── Assign existing creature to this node ── */
  const assignCreature = async () => {
    if (!CREATURE_ADMIN_ENABLED) return toast.error(CREATURE_ADMIN_GATE);
    if (!activeNodeId || !assignCreatureId) return;
    setAssigning(true);
    const current = allCreatures.find(c => c.id === assignCreatureId);
    const { error } = await mutateCreature({ action: 'move', id: assignCreatureId, expected: { node_id: current?.node_id ?? null }, patch: { node_id: activeNodeId } }).then(r => ({ error: r.ok ? null : { message: r.kind } }), e => ({ error: { message: String(e) } }));
    if (error) { toast.error(error.message); setAssigning(false); return; }
    const name = allCreatures.find(c => c.id === assignCreatureId)?.name || 'Creature';
    toast.success(`${name} assigned to node`);
    setAssignCreatureId('');
    setAssigning(false);
    loadCreatures(activeNodeId);
    // Refresh global creature list
    const { data } = await supabase.from('creatures').select('id, name, level, rarity, is_aggressive, is_humanoid, hp, max_hp, ac, node_id').order('name');
    if (data) setAllCreatures(data);
  };

  /* ── Unassign creature from node (set node_id = null) ── */
  const unassignCreature = async (id: string, name: string) => {
    if (!CREATURE_ADMIN_ENABLED) return toast.error(CREATURE_ADMIN_GATE);
    const { error } = await mutateCreature({ action: 'move', id, expected: { node_id: activeNodeId }, patch: { node_id: null } }).then(r => ({ error: r.ok ? null : { message: r.kind } }), e => ({ error: { message: String(e) } }));
    if (error) { toast.error(error.message); return; }
    toast.success(`${name} unassigned`);
    if (activeNodeId) loadCreatures(activeNodeId);
    const { data } = await supabase.from('creatures').select('id, name, level, rarity, is_aggressive, is_humanoid, hp, max_hp, ac, node_id').order('name');
    if (data) setAllCreatures(data);
  };

  /* ── Assign existing NPC to this node ── */
  const assignNpc = async () => {
    if (!activeNodeId || !assignNpcId) return;
    setAssigning(true);
    const { error } = await supabase.from('npcs').update({ node_id: activeNodeId }).eq('id', assignNpcId);
    if (error) { toast.error(error.message); setAssigning(false); return; }
    const name = allNpcs.find(n => n.id === assignNpcId)?.name || 'NPC';
    toast.success(`${name} assigned to node`);
    setAssignNpcId('');
    setAssigning(false);
    loadNpcs(activeNodeId);
    const { data } = await supabase.from('npcs').select('id, name, description, dialogue, node_id').order('name');
    if (data) setAllNpcs(data);
  };

  /* ── Unassign NPC from node ── */
  const unassignNpc = async (id: string, name: string) => {
    const { error } = await supabase.from('npcs').update({ node_id: null }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success(`${name} unassigned`);
    if (activeNodeId) loadNpcs(activeNodeId);
    const { data } = await supabase.from('npcs').select('id, name, description, dialogue, node_id').order('name');
    if (data) setAllNpcs(data);
  };

  /* ── Generate AI service NPC ── */
  const generateServiceNpc = async (role?: 'vendor' | 'blacksmith' | 'jewelcrafter' | 'trainer' | 'heraldry') => {
    if (!activeNodeId) return;
    if (!form.is_vendor && !form.is_blacksmith && !form.is_jewelcrafter && !form.is_trainer && !(form as any).is_heraldry) {
      toast.error('Node must be a vendor, blacksmith, jewelcrafter, trainer, or heraldry');
      return;
    }
    setGeneratingNpc(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-generate-service-npc', {
        body: { node_id: activeNodeId, ...(role ? { service_role: role } : {}) },
      });
      if (error) throw error;
      toast.success(`Generated ${(data as any)?.npc?.name || 'service NPC'}`);
      loadNpcs(activeNodeId);
      const { data: all } = await supabase.from('npcs').select('id, name, description, dialogue, node_id').order('name');
      if (all) setAllNpcs(all);
    } catch (e: any) {
      toast.error(e?.message || 'Failed to generate NPC');
    } finally {
      setGeneratingNpc(false);
    }
  };

  /* ── Vendor ── */
  const loadVendorInventory = async (id: string) => {
    const { data } = await supabase
      .from('vendor_inventory')
      .select('*, item:items(name, rarity)')
      .eq('node_id', id)
      .order('created_at');
    if (data) setVendorItems(data as unknown as VendorEntry[]);
  };

  const addVendorItem = async () => {
    if (!activeNodeId || !vendorForm.item_id) return toast.error('Select an item');
    if (allItems.find(i => i.id === vendorForm.item_id)?.rarity === 'unique') return toast.error('Globally unique items cannot be stocked by vendors');
    if (vendorItems.some(v => v.item_id === vendorForm.item_id)) return toast.error('Item already in vendor stock');
    const { error } = await supabase.from('vendor_inventory').insert({
      node_id: activeNodeId, item_id: vendorForm.item_id,
      price: Math.max(0, vendorForm.price), stock: vendorForm.stock,
    });
    if (error) return toast.error(error.message);
    toast.success('Item added to vendor');
    setVendorForm({ item_id: '', price: 10, stock: -1 });
    loadVendorInventory(activeNodeId);
  };

  const updateVendorItem = async (id: string, updates: { price?: number; stock?: number }) => {
    const { error } = await supabase.from('vendor_inventory').update(updates).eq('id', id);
    if (error) return toast.error(error.message);
    if (activeNodeId) loadVendorInventory(activeNodeId);
  };

  const removeVendorItem = async (id: string) => {
    const { error } = await supabase.from('vendor_inventory').delete().eq('id', id);
    if (error) return toast.error(error.message);
    toast.success('Item removed from vendor');
    if (activeNodeId) loadVendorInventory(activeNodeId);
  };

  /* ── Area create/edit ── */
  const openCreateArea = () => {
    setEditingArea({ name: '', description: '', region_id: selectedRegionId, area_type: 'other' });
    setAreaDialogOpen(true);
  };
  const openEditArea = () => {
    const area = allAreas.find(a => a.id === form.area_id);
    if (!area) return;
    setEditingArea({ id: area.id, name: area.name, description: area.description, region_id: area.region_id, area_type: area.area_type as AreaType });
    setAreaDialogOpen(true);
  };
  const saveArea = async () => {
    if (!editingArea || !editingArea.name.trim()) return toast.error('Name is required');
    setAreaSaving(true);
    if (editingArea.id) {
      const { error } = await supabase.from('areas').update({
        name: editingArea.name.trim(), description: editingArea.description.trim(),
        region_id: editingArea.region_id, area_type: editingArea.area_type,
      } as any).eq('id', editingArea.id);
      if (error) { toast.error(error.message); setAreaSaving(false); return; }
      toast.success('Area updated');
    } else {
      const { data: newArea, error } = await supabase.from('areas').insert({
        name: editingArea.name.trim(), description: editingArea.description.trim(),
        region_id: editingArea.region_id, area_type: editingArea.area_type,
      } as any).select().single();
      if (error) { toast.error(error.message); setAreaSaving(false); return; }
      toast.success('Area created');
      if (newArea) setForm(f => ({ ...f, area_id: newArea.id }));
    }
    setAreaSaving(false);
    setAreaDialogOpen(false);
    setEditingArea(null);
    // Refresh areas list
    const { data } = await supabase.from('areas').select('id, name, region_id, area_type, description').order('name');
    if (data) setAllAreas(data as any);
    onSaved();
  };

  /* ── Save node ── */
  const saveNode = async () => {
    if (!selectedRegionId) return toast.error('Select a region');
    let connections: any;
    const searchable_items = form.searchable_items;
    try { connections = JSON.parse(form.connections); } catch { return toast.error('Invalid connections JSON'); }

    setLoading(true);
    let createdNodeId: string | undefined;
    if (activeNodeId) {
      const { error } = await supabase.from('nodes').update({
        name: form.name, description: form.description, is_vendor: form.is_vendor,
        is_inn: form.is_inn, is_blacksmith: form.is_blacksmith, is_jewelcrafter: form.is_jewelcrafter, is_stonebinder: form.is_stonebinder, is_teleport: form.is_teleport, is_public_teleport: form.is_public_teleport, is_trainer: form.is_trainer, is_marketplace: form.is_marketplace, is_soulforge: form.is_soulforge, is_heraldry: (form as any).is_heraldry, searchable_items, region_id: selectedRegionId,
        area_id: form.area_id || null,
        illustration_url: form.illustration_url,
        illustration_metadata: form.illustration_metadata,
        class_hall: form.class_hall || null,
      } as any).eq('id', activeNodeId);
      if (error) { toast.error(error.message); setLoading(false); return; }
      toast.success('Node updated');
    } else if (adjacentToNodeId && adjacentDirection) {
      if (!adjacentParent || !Array.isArray(adjacentParent.connections)) { toast.error('Adjacent-node parent state is unavailable'); setLoading(false); return; }
      const operation = adjacentCreationFence.current.tryAcquire();
      if (operation === false) return;
      const result = await submitAdjacentNode({
        parentNodeId: adjacentToNodeId,
        expectedParentConnections: adjacentParent.connections,
        direction: adjacentDirection as NodeDirection,
        nodeFields: {
          name: form.name, description: form.description, searchable_items: searchable_items,
          is_vendor: form.is_vendor, is_inn: form.is_inn, is_blacksmith: form.is_blacksmith,
          is_jewelcrafter: form.is_jewelcrafter, is_stonebinder: form.is_stonebinder,
          is_teleport: form.is_teleport, is_public_teleport: form.is_public_teleport,
          is_trainer: form.is_trainer, is_marketplace: form.is_marketplace,
          is_soulforge: form.is_soulforge, is_heraldry: form.is_heraldry,
          illustration_url: form.illustration_url, illustration_metadata: form.illustration_metadata,
          class_hall: form.class_hall || null,
        },
      }, adjacentRequestTracker.current);
      if (!adjacentCreationFence.current.release(operation)) return;
      if (!result.ok) { toast.error(`Adjacent-node creation refused: ${result.kind}`); setLoading(false); return; }
      createdNodeId = result.node_id;
      setActiveNodeId(result.node_id);
      loadNode(result.node_id);
      toast.success('Adjacent node created');
    } else {
      const { data: inserted, error } = await supabase.from('nodes').insert({
        name: form.name, description: form.description, region_id: selectedRegionId,
        is_vendor: form.is_vendor, is_inn: form.is_inn, is_blacksmith: form.is_blacksmith, is_jewelcrafter: form.is_jewelcrafter, is_stonebinder: form.is_stonebinder, is_teleport: form.is_teleport, is_public_teleport: form.is_public_teleport, is_trainer: form.is_trainer, is_marketplace: form.is_marketplace, is_soulforge: form.is_soulforge, is_heraldry: (form as any).is_heraldry, connections, searchable_items,
        area_id: form.area_id || null,
        illustration_url: form.illustration_url,
        illustration_metadata: form.illustration_metadata,
        class_hall: form.class_hall || null,
        x: 0, y: 0,
      } as any).select().single();
      if (error) { toast.error(error.message); setLoading(false); return; }

      toast.success('Node created');
      if (inserted) {
        createdNodeId = inserted.id;
        setActiveNodeId(inserted.id);
        loadNode(inserted.id);
      }
    }
    setLoading(false);
    onSaved(createdNodeId);
  };

  const deleteNode = async () => {
    if (!activeNodeId) return;
    const { data: allNodes } = await supabase.from('nodes').select('id, connections');
    if (allNodes) {
      for (const n of allNodes) {
        if (n.id === activeNodeId) continue;
        const conns = (n.connections as any[]) || [];
        const filtered = conns.filter((c: any) => c.node_id !== activeNodeId);
        if (filtered.length !== conns.length) {
          await supabase.from('nodes').update({ connections: filtered }).eq('id', n.id);
        }
      }
    }
    const { error } = await supabase.from('nodes').delete().eq('id', activeNodeId);
    if (error) return toast.error(error.message);
    toast.success('Node deleted');
    onSaved();
    onClose();
  };

  /* ── Pickers: only show entities not already assigned to THIS node ── */
  const unassignedCreatures = allCreatures.filter(c => c.node_id !== activeNodeId);
  const unassignedNpcs = allNpcs.filter(n => n.node_id !== activeNodeId);

  /* ─── Render ──────────────────────────────────────── */
  return (
    <div className="h-full flex flex-col bg-card/50">
      <AdminEditorHeader title={activeNodeId ? `Edit: ${form.name || 'Node'}` : 'New Node'} onClose={onClose} />

      <ScrollArea className="flex-1">
        <div className="p-3">
          <Tabs defaultValue="details">
            <TabsList className="mb-3 h-8">
              <TabsTrigger value="details" className="font-display text-xs">Details</TabsTrigger>
              {activeNodeId && <TabsTrigger value="creatures" className="font-display text-xs">
                Creatures {creatures.length > 0 && <span className="ml-1 text-[9px] bg-primary/20 text-primary rounded px-1">{creatures.length}</span>}
              </TabsTrigger>}
              {activeNodeId && <TabsTrigger value="npcs" className="font-display text-xs">
                NPCs {npcs.length > 0 && <span className="ml-1 text-[9px] bg-primary/20 text-primary rounded px-1">{npcs.length}</span>}
              </TabsTrigger>}
              {activeNodeId && form.is_vendor && <TabsTrigger value="vendor" className="font-display text-xs">Vendor Stock</TabsTrigger>}
              {activeNodeId && <TabsTrigger value="connections" className="font-display text-xs">Connections</TabsTrigger>}
            </TabsList>

            {/* ── Details ── */}
            <TabsContent value="details" className="space-y-3">
              {adjacentParent && adjacentDirection && !activeNodeId && (
                <div className="rounded-md border border-border bg-muted/30 p-2 text-xs text-muted-foreground">
                  <p className="font-display text-foreground">Create adjacent node</p>
                  <p>Parent: {getNodeLabel(adjacentParent, allAreas)} · Direction: {adjacentDirection}</p>
                  <p>Region and area are inherited from the parent. Coordinates and the reciprocal connection are created atomically.</p>
                </div>
              )}
              <div>
                <label className="text-[10px] text-muted-foreground">Region</label>
                <Select value={selectedRegionId} onValueChange={setSelectedRegionId} disabled={!!adjacentParent && !activeNodeId}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select region..." /></SelectTrigger>
                  <SelectContent className="bg-popover border-border z-50 max-h-60">
                    {regions.map(r => (
                      <SelectItem key={r.id} value={r.id} className="text-xs">
                        {r.name} <span className="text-muted-foreground">(Lv {r.min_level}–{r.max_level})</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-[10px] text-muted-foreground">Area (optional)</label>
                <div className="flex gap-1">
                  <Select value={form.area_id || 'none'} onValueChange={v => setForm(f => ({ ...f, area_id: v === 'none' ? '' : v }))} disabled={!!adjacentParent && !activeNodeId}>
                    <SelectTrigger className="h-8 text-xs flex-1"><SelectValue placeholder="No area" /></SelectTrigger>
                    <SelectContent className="bg-popover border-border z-50 max-h-60">
                      <SelectItem value="none" className="text-xs text-muted-foreground">No area</SelectItem>
                      {allAreas.filter(a => a.region_id === selectedRegionId).map(a => (
                        <SelectItem key={a.id} value={a.id} className="text-xs">
                          {a.name} <span className="text-muted-foreground capitalize">({a.area_type})</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.area_id && (
                    <Button variant="ghost" size="sm" onClick={openEditArea} className="h-8 w-8 p-0 shrink-0" title="Edit area">
                      <Pencil className="w-3 h-3" />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={openCreateArea} disabled={!!adjacentParent && !activeNodeId} className="h-8 w-8 p-0 shrink-0" title="New area">
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
                {form.area_id && (() => {
                  const area = allAreas.find(a => a.id === form.area_id);
                  return area?.description ? (
                    <p className="text-[10px] text-muted-foreground mt-1 italic">Area desc: {area.description.slice(0, 100)}{area.description.length > 100 ? '…' : ''}</p>
                  ) : null;
                })()}
              </div>

              <div className="flex gap-2">
                <Input placeholder="Node name" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="h-8 text-xs flex-1" />
                <AiSuggestNodeButton
                  form={form}
                  selectedRegionId={selectedRegionId}
                  regions={regions}
                  allAreas={allAreas}
                  allNodesGlobal={allNodesGlobal}
                  onSuggestion={(name, desc) => setForm(f => ({ ...f, name, description: desc }))}
                />
              </div>
              <div className="flex gap-2 items-start">
                <Textarea placeholder="Description" value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="text-xs flex-1" />
                <AiSuggestNodeDescriptionButton
                  form={form}
                  selectedRegionId={selectedRegionId}
                  regions={regions}
                  allAreas={allAreas}
                  allNodesGlobal={allNodesGlobal}
                  onSuggestion={(desc) => setForm(f => ({ ...f, description: desc }))}
                />
              </div>
              <ItemPickerList label="Searchable Items" value={form.searchable_items}
                onChange={v => setForm(f => ({ ...f, searchable_items: v }))} />

              <div className="space-y-1.5">
                <p className="font-display text-[10px] text-muted-foreground">Node Services</p>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_vendor}
                    onChange={e => setForm(f => ({ ...f, is_vendor: e.target.checked }))} />
Is Vendor
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_inn}
                    onChange={e => setForm(f => ({ ...f, is_inn: e.target.checked }))} />
Is Inn (3× HP regen)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_blacksmith}
                    onChange={e => setForm(f => ({ ...f, is_blacksmith: e.target.checked, is_soulforge: e.target.checked ? f.is_soulforge : false }))} />
Is Blacksmith (repair items)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_jewelcrafter}
                    onChange={e => setForm(f => ({ ...f, is_jewelcrafter: e.target.checked }))} />
Is Jewelcrafter (forge rings and trinkets)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_stonebinder}
                    onChange={e => setForm(f => ({ ...f, is_stonebinder: e.target.checked }))} />
Is Stonebinder (fuse Turning Stones into Ascended)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_teleport}
                    onChange={e => setForm(f => ({ ...f, is_teleport: e.target.checked }))} />
Is Teleport Point (fast travel destination)
                </label>
                <label className={`flex items-center gap-2 text-xs ml-6 ${form.is_teleport ? 'text-muted-foreground' : 'text-muted-foreground/50 cursor-not-allowed'}`}>
                  <input type="checkbox" checked={form.is_public_teleport} disabled={!form.is_teleport}
                    onChange={e => setForm(f => ({ ...f, is_public_teleport: e.target.checked }))} />
                  ★ Always Available (no discovery required — e.g. class halls)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_trainer}
                    onChange={e => setForm(f => ({ ...f, is_trainer: e.target.checked }))} />
Is Renown Trainer (Renown attribute training, Lv30+)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={form.is_marketplace}
                    onChange={e => setForm(f => ({ ...f, is_marketplace: e.target.checked }))} />
Is Marketplace (player marketplace for unique items)
                </label>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" checked={(form as any).is_heraldry}
                    onChange={e => setForm(f => ({ ...f, is_heraldry: e.target.checked } as any))} />
Is Heraldry (claim or change family names)
                </label>
                <label className={`flex items-center gap-2 text-xs ${form.is_blacksmith ? 'text-muted-foreground' : 'text-muted-foreground/50 cursor-not-allowed'}`}>
                  <input type="checkbox" checked={form.is_soulforge}
                    disabled={!form.is_blacksmith}
                    onChange={e => setForm(f => ({ ...f, is_soulforge: e.target.checked }))} />
Soulforge-Capable (adds Soulforge tab at this blacksmith)
                </label>
                {!form.is_blacksmith && form.is_soulforge && (
                  <p className="text-[10px] text-destructive pl-6">
Soulforge requires a Blacksmith node. Enable Blacksmith above or this flag will be ignored.
                  </p>
                )}
                {!form.is_blacksmith && !form.is_soulforge && (
                  <p className="text-[10px] text-muted-foreground/70 pl-6 italic">
                    Enable Blacksmith above to allow Soulforge.
                  </p>
                )}
              </div>

              <div className="space-y-1 pt-2 border-t border-border">
                <label className="text-[10px] text-muted-foreground font-display"> Order Hall (recruits for class)</label>
                <Select
                  value={form.class_hall || 'none'}
                  onValueChange={v => setForm(f => ({ ...f, class_hall: v === 'none' ? '' : v }))}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-popover border-border z-50">
                    <SelectItem value="none" className="text-xs">None (not a hall)</SelectItem>
                    {getPlayableClassKeys().map((k) => (
                      <SelectItem key={k} value={k} className="text-xs"> {CLASS_LABELS[k]} Hall</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground/70">
                  When set, a Recruiter NPC here can induct visitors into this class (creates/maintains their bond).
                </p>
              </div>

              <IllustrationEditor
                illustrationUrl={form.illustration_url}
                onUrlChange={url => setForm(f => ({ ...f, illustration_url: url }))}
                metadata={form.illustration_metadata}
                onMetadataChange={m => setForm(f => ({ ...f, illustration_metadata: m }))}
                inheritedUrl={(() => {
                  const area = allAreas.find(a => a.id === form.area_id);
                  if ((area as any)?.illustration_url) return (area as any).illustration_url;
                  const region = regions.find(r => r.id === selectedRegionId);
                  if ((region as any)?.illustration_url) return (region as any).illustration_url;
                  return area ? areaTypePlaceholderUrl((area as any).area_type) : '';
                })()}
                inheritedSource={(() => {
                  const area = allAreas.find(a => a.id === form.area_id);
                  if ((area as any)?.illustration_url) return 'Area';
                  const region = regions.find(r => r.id === selectedRegionId);
                  if ((region as any)?.illustration_url) return 'Region';
                  return area ? `Area type "${(area as any).area_type}"` : '';
                })()}
              />

              <AdminStickyActions
                onSave={saveNode}
                onCancel={onClose}
                saveLabel={activeNodeId ? 'Save' : adjacentParent ? 'Create adjacent node' : 'Create'}
                loading={loading}
                extraActions={activeNodeId && isValar ? (
                  <Button variant="destructive" onClick={deleteNode} className="font-display text-xs">
                    <Trash2 className="w-3 h-3 mr-1" /> Delete
                  </Button>
                ) : undefined}
              />
            </TabsContent>

            {/* ── Creatures ── */}
            {activeNodeId && (
              <TabsContent value="creatures" className="space-y-3">
                {/* Assigned creatures list */}
                <div className="space-y-2">
                  {creatures.length === 0 && (
                    <p className="text-xs text-muted-foreground italic">No creatures spawned at this node.</p>
                  )}
                  {creatures.map(c => {
                    const lootName = c.loot_table_id ? lootTableMap[c.loot_table_id] : null;
                    const legacyLoot = Array.isArray(c.loot_table) ? (c.loot_table as any[]).filter((e: any) => e.type !== 'gold') : [];
                    return (
                      <div key={c.id} className="rounded border border-border bg-background/40 p-2.5 space-y-1.5">
                        {/* Header row */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Skull className={`w-3.5 h-3.5 shrink-0 ${RARITY_COLORS[c.rarity] || 'text-foreground'}`} />
                            <span className={`font-display text-sm leading-none ${RARITY_COLORS[c.rarity] || 'text-foreground'} ${c.rarity === 'boss' ? 'text-glow' : ''}`}>
                              {c.name}
                            </span>
                            <span className="text-[9px] text-muted-foreground capitalize">{c.rarity}</span>
                            {c.is_aggressive && (
                              <span className="text-[9px] px-1 rounded bg-destructive/20 text-destructive">aggressive</span>
                            )}
                            {c.is_humanoid && (
                              <span className="text-[9px] px-1 rounded bg-muted/50 text-muted-foreground">humanoid</span>
                            )}
                          </div>
                          <Button
                            size="sm" variant="ghost"
                            onClick={() => unassignCreature(c.id, c.name)}
                            className="h-6 w-6 p-0 shrink-0 text-muted-foreground hover:text-foreground"
                            title="Unassign from node"
                          >
                            <Unlink className="w-3 h-3" />
                          </Button>
                        </div>

                        {/* Stats row */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-0.5">
                            <span className="text-destructive">Lv {c.level}</span>
                          </span>
                          <span className="flex items-center gap-0.5">
                            HP <strong className="text-foreground ml-0.5">{c.max_hp}</strong>
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Shield className="w-2.5 h-2.5" /> AC <strong className="text-foreground ml-0.5">{c.ac}</strong>
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5" /> {formatRespawn(c.respawn_seconds)}
                          </span>
                          <span>{c.is_alive ? 'alive' : 'dead'}</span>
                        </div>

                        {/* Stats */}
                        {c.stats && (
                          <div className="flex flex-wrap gap-x-2 gap-y-0 text-[9px] font-mono text-muted-foreground">
                            {['str','dex'].map(s => (
                              <span key={s}>{s.toUpperCase()} {(c.stats as any)[s] ?? '?'}</span>
                            ))}
                          </div>
                        )}

                        {/* Loot */}
                        <div className="text-[10px] text-muted-foreground">
                          {lootName ? (
                            <span> <span className="text-foreground">{lootName}</span> · {Math.round(c.drop_chance * 100)}% drop</span>
                          ) : legacyLoot.length > 0 ? (
                            <span> {legacyLoot.length} legacy item{legacyLoot.length !== 1 ? 's' : ''}</span>
                          ) : (
                            <span className="text-destructive/80"> No loot configured</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Assign existing creature */}
                <div className="border-t border-border pt-3 space-y-2">
                  <p className="font-display text-xs text-primary">Assign Creature to Node</p>
                  <p className="text-[10px] text-muted-foreground">Pick an existing creature from the Creature Manager to spawn here.</p>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <CreaturePicker
                        creatures={unassignedCreatures}
                        value={assignCreatureId || null}
                        onChange={v => setAssignCreatureId(v || '')}
                        placeholder="Select creature…"
                      />
                    </div>
                    <Button
                      size="sm"
                      disabled={!assignCreatureId || assigning}
                      onClick={assignCreature}
                      className="font-display text-xs h-8"
                    >
                      <Plus className="w-3 h-3 mr-1" /> Assign
                    </Button>
                  </div>
                </div>
              </TabsContent>
            )}

            {/* ── NPCs ── */}
            {activeNodeId && (() => {
              const hasVendorNpc = npcs.some(n => n.service_role === 'vendor');
              const hasBlacksmithNpc = npcs.some(n => n.service_role === 'blacksmith');
              const hasJewelcrafterNpc = npcs.some(n => n.service_role === 'jewelcrafter');
              const hasTrainerNpc = npcs.some(n => n.service_role === 'trainer');
              const hasHeraldryNpc = npcs.some(n => n.service_role === 'heraldry');
              const roleConfigs: Array<{ key: 'vendor' | 'blacksmith' | 'jewelcrafter' | 'trainer' | 'heraldry'; enabled: boolean; has: boolean; label: string; desc: string }> = [
                { key: 'heraldry', enabled: !!(form as any).is_heraldry, has: hasHeraldryNpc, label: 'Herald', desc: 'Generates a herald who records family names and lineages.' },
                { key: 'trainer', enabled: form.is_trainer, has: hasTrainerNpc, label: 'Renown Trainer', desc: 'Generates a hardened mentor who trains heroes\u2019 attributes for Renown.' },
                { key: 'vendor', enabled: form.is_vendor, has: hasVendorNpc, label: 'Shopkeeper', desc: 'Generates a named shopkeeper that fits this node\u2019s tone.' },
                { key: 'blacksmith', enabled: form.is_blacksmith, has: hasBlacksmithNpc, label: 'Smith', desc: 'Generates a named smith that fits this node\u2019s tone.' },
                { key: 'jewelcrafter', enabled: form.is_jewelcrafter, has: hasJewelcrafterNpc, label: 'Jeweler', desc: 'Generates a refined jeweler / lapidary suited to this node.' },
              ];
              const anyEnabled = roleConfigs.some(r => r.enabled);
              return (
              <TabsContent value="npcs" className="space-y-3">
                {/* Generate AI service NPC */}
                {anyEnabled && (
                  <div className="rounded border border-primary/30 bg-primary/5 p-2.5 space-y-2">
                    <p className="font-display text-xs text-primary">AI Service NPC</p>
                    <p className="text-[10px] text-muted-foreground leading-snug">
                      Generate a named service NPC that fits this node. Talking to them opens the matching service panel directly.
                    </p>
                    <div className="space-y-1.5">
                      {roleConfigs.filter(r => r.enabled).map(r => (
                        <Button
                          key={r.key}
                          size="sm"
                          onClick={() => generateServiceNpc(r.key)}
                          disabled={generatingNpc || r.has}
                          className="font-display text-xs h-8 w-full justify-start"
                          title={r.has ? `A ${r.label.toLowerCase()} is already assigned. Remove it first to regenerate.` : r.desc}
                        >
                          {generatingNpc
                            ? <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Generating…</>
                            : <><Sparkles className="w-3 h-3 mr-1" /> {r.has ? `${r.label} already assigned` : `Generate ${r.label}`}</>}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                {/* Assigned NPCs list */}
                <div className="space-y-2">
                  {npcs.length === 0 && (
                    <p className="text-xs text-muted-foreground italic">No NPCs at this location.</p>
                  )}
                  {npcs.map(n => (
                    <div key={n.id} className="rounded border border-border bg-background/40 p-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MessageSquare className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                          <span className="font-display text-sm text-foreground truncate">{n.name}</span>
                        </div>
                        <Button
                          size="sm" variant="ghost"
                          onClick={() => unassignNpc(n.id, n.name)}
                          className="h-6 w-6 p-0 shrink-0 text-muted-foreground hover:text-foreground"
                          title="Unassign from node"
                        >
                          <Unlink className="w-3 h-3" />
                        </Button>
                      </div>
                      {n.description && (
                        <p className="text-[10px] text-muted-foreground italic leading-snug">{n.description}</p>
                      )}
                      {n.dialogue && (
                        <p className="text-[10px] text-foreground/70 leading-snug border-l-2 border-primary/30 pl-2">
                          "{n.dialogue.length > 120 ? n.dialogue.slice(0, 120) + '…' : n.dialogue}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Assign existing NPC */}
                <div className="border-t border-border pt-3 space-y-2">
                  <p className="font-display text-xs text-primary">Assign NPC to Node</p>
                  <p className="text-[10px] text-muted-foreground">Pick an existing NPC from the NPC Manager to place here.</p>
                  <div className="flex gap-2">
                    <Select value={assignNpcId} onValueChange={setAssignNpcId}>
                      <SelectTrigger className="h-8 text-xs flex-1">
                        <SelectValue placeholder="Select NPC…" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border z-50 max-h-60">
                        {unassignedNpcs.length === 0 ? (
                          <div className="px-2 py-3 text-xs text-muted-foreground text-center">All NPCs are assigned</div>
                        ) : unassignedNpcs.map((n: any) => (
                          <SelectItem key={n.id} value={n.id} className="text-xs">
                            {n.name}
                            {n.node_id && <span className="text-[9px] text-muted-foreground/60 ml-1">(currently elsewhere)</span>}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      disabled={!assignNpcId || assigning}
                      onClick={assignNpc}
                      className="font-display text-xs h-8"
                    >
                      <Plus className="w-3 h-3 mr-1" /> Assign
                    </Button>
                  </div>
                </div>
              </TabsContent>
              );
            })()}

            {/* ── Vendor Stock ── */}
            {activeNodeId && form.is_vendor && (
              <TabsContent value="vendor" className="space-y-3">
                <div className="space-y-2">
                  {vendorItems.length === 0 ? (
                    <p className="text-xs text-muted-foreground italic">No items stocked. Add items below.</p>
                  ) : vendorItems.map(v => (
                    <div key={v.id} className="flex items-center gap-2 p-2 rounded border border-border bg-background/40">
                      <span className={`font-display text-sm flex-1 ${ITEM_RARITY_COLORS[v.item?.rarity || 'common']}`}>
                        {v.item?.name || v.item_id}
                      </span>
                      <div className="flex items-center gap-1">
                        <label className="text-[10px] text-muted-foreground">Price:</label>
                        <Input type="number" min={0} value={v.price}
                          onChange={e => updateVendorItem(v.id, { price: Math.max(0, +e.target.value) })}
                          className="w-20 h-7 text-xs" />
                      </div>
                      <div className="flex items-center gap-1">
                        <label className="text-[10px] text-muted-foreground">Stock:</label>
                        <Input type="number" min={-1} value={v.stock}
                          onChange={e => updateVendorItem(v.id, { stock: +e.target.value })}
                          className="w-16 h-7 text-xs" />
                        <span className="text-[9px] text-muted-foreground">(-1=∞)</span>
                      </div>
                      <Button size="sm" variant="destructive" onClick={() => removeVendorItem(v.id)} className="h-7 w-7 p-0">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-3 space-y-2">
                  <p className="font-display text-xs text-primary">Add Item to Vendor</p>
                  <div className="flex gap-2 items-end flex-wrap">
                    <div className="flex-1 min-w-[120px]">
                      <label className="text-[10px] text-muted-foreground">Item</label>
                      <ItemPicker
                        items={allItems.filter(i => i.rarity !== 'unique' && !vendorItems.some(v => v.item_id === i.id))}
                        value={vendorForm.item_id || null}
                        onChange={v => {
                          const item = allItems.find(i => i.id === v);
                          setVendorForm(f => ({ ...f, item_id: v || '', price: item?.value || 10 }));
                        }}
                        placeholder="Select item..."
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-foreground">Price</label>
                      <Input type="number" min={0} value={vendorForm.price}
                        onChange={e => setVendorForm(f => ({ ...f, price: Math.max(0, +e.target.value) }))}
                        className="w-20 h-8 text-xs" />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-foreground">Stock</label>
                      <Input type="number" min={-1} value={vendorForm.stock}
                        onChange={e => setVendorForm(f => ({ ...f, stock: +e.target.value }))}
                        className="w-16 h-8 text-xs" />
                    </div>
                    <Button onClick={addVendorItem} className="font-display text-xs h-8">
                      <Plus className="w-3 h-3 mr-1" /> Add
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Stock -1 = unlimited. Price defaults to item's gold value.</p>
                </div>
              </TabsContent>
            )}

            {/* ── Connections ── */}
            {activeNodeId && (
              <TabsContent value="connections" className="space-y-3">
                <ConnectionsManager
                  nodeId={activeNodeId}
                  connections={form.connections}
                  allNodesGlobal={allNodesGlobal}
                  allAreas={allAreas}
                  allRegions={regions}
                  onUpdated={() => { onSaved(); loadNode(activeNodeId); }}
                  onConnectionsChanged={(json) => setForm(f => ({ ...f, connections: json }))}
                  suggestedNodes={suggestedNodes}
                  nodeName={form.name}
                  nodeDescription={form.description}
                  regionName={regions.find((r: any) => r.id === selectedRegionId)?.name || ''}
                />
              </TabsContent>
            )}
          </Tabs>
        </div>
      </ScrollArea>
      {/* Area Create/Edit Dialog */}
      <Dialog open={areaDialogOpen} onOpenChange={(open) => { setAreaDialogOpen(open); if (!open) setEditingArea(null); }}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-primary text-sm">{editingArea?.id ? 'Edit Area' : 'New Area'}</DialogTitle>
          </DialogHeader>
          {editingArea && (
            <div className="space-y-2">
              <Input placeholder="Area name" value={editingArea.name} className="h-8 text-xs"
                onChange={e => setEditingArea(a => a ? { ...a, name: e.target.value } : a)} />
              <Textarea placeholder="Description" value={editingArea.description} rows={2} className="text-xs"
                onChange={e => setEditingArea(a => a ? { ...a, description: e.target.value } : a)} />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-muted-foreground">Region</label>
                  <Select value={editingArea.region_id} onValueChange={v => setEditingArea(a => a ? { ...a, region_id: v } : a)}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {regions.map(r => (
                        <SelectItem key={r.id} value={r.id} className="text-xs">{r.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground">Type</label>
                  <Select value={editingArea.area_type} onValueChange={v => setEditingArea(a => a ? { ...a, area_type: v as AreaType } : a)}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {areaTypes.map(t => (
                        <SelectItem key={t.name} value={t.name} className="text-xs capitalize">{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={saveArea} disabled={areaSaving} className="font-display text-xs w-full">
                <Save className="w-3 h-3 mr-1" /> {editingArea.id ? 'Save' : 'Create'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
