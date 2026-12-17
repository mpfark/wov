export interface Combat2ActorRef {
  type: 'character' | 'creature';
  id: string;
  name: string;
}

export interface Combat2SafeEvent {
  seq?: number;
  kind: string;
  actor?: Combat2ActorRef;
  target?: Combat2ActorRef;
  abilityKey?: string;
  amount?: number;
  hitQuality?: string;
  outcomeReason?: string;
  eventType?: string;
  actorCharacterId?: string;
  actorCreatureId?: string;
  targetCharacterId?: string;
  targetCreatureId?: string;
  occurredAt?: string;
  meta?: Record<string, unknown>;
}

export interface Combat2TickBatch {
  id: string;
  tick: number;
  createdAt: string;
  events: Combat2SafeEvent[];
}

export interface Combat2SyncResult {
  ok: true;
  kind: 'sync';
  latest_tick: number;
  returned_through_tick: number;
  has_more: boolean;
  encounter: { id: string; status: string; tick: number; stateVersion: number };
  character: Record<string, unknown>;
  fighter: Record<string, unknown> | null;
  allies?: Array<Record<string, unknown>>;
  creatures: Array<Record<string, unknown>>;
  effects: Array<Record<string, unknown>>;
  rewardClaims: Array<Record<string, unknown>>;
  autoattack?: Record<string, unknown> | null;
  batches: Combat2TickBatch[];
  /** Client-side: rounds at or before this tick were intentionally not fetched (recent-history window). */
  history_start_tick?: number;
}

interface RpcResponse { data: unknown; error: { message?: string } | null }

export interface Combat2RealtimeChannel {
  on(
    type: 'postgres_changes',
    filter: { event: 'INSERT'; schema: 'public'; table: 'combat2_tick_notification'; filter: string },
    callback: (payload: { new?: unknown }) => void,
  ): Combat2RealtimeChannel;
  subscribe(callback?: (status: string) => void): Combat2RealtimeChannel;
}

export interface Combat2DeliveryClient {
  rpc(name: 'combat2_sync', args: {
    _character_id: string;
    _encounter_id: string;
    _after_tick: number;
    _limit: number;
  }): PromiseLike<RpcResponse>;
  channel(name: string): Combat2RealtimeChannel;
  removeChannel(channel: Combat2RealtimeChannel): unknown;
}

export interface Combat2DeliveryOptions {
  client: Combat2DeliveryClient;
  characterId: string;
  encounterId: string;
  pageSize?: number;
  /**
   * Fetch only this many recent rounds on start instead of the encounter's whole
   * history. Long-lived node encounters hold thousands of rounds; paging through
   * all of them delayed the first visible round by seconds and then dumped the
   * current fight's rounds at once. Undefined keeps full history.
   */
  historyRounds?: number;
  /** Resume this mounted visit's delivered cursor instead of probing past new rounds. */
  initialTick?: number;
  onSync?: (result: Combat2SyncResult) => void;
  onStatus?: (status: 'syncing' | 'live' | 'reconnecting') => void;
  onError?: (error: Combat2DeliveryError) => void;
}

export type Combat2DeliveryErrorCode = 'refused' | 'gap' | 'error';

export class Combat2DeliveryError extends Error {
  constructor(readonly code: Combat2DeliveryErrorCode, message: string) {
    super(message);
    this.name = 'Combat2DeliveryError';
  }
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function parseSync(value: unknown): Combat2SyncResult {
  const row = record(value);
  if (row?.ok === false && row.kind === 'unauthorized') {
    throw new Combat2DeliveryError('refused', 'combat2_sync refused this delivery session');
  }
  if (row?.ok === false && row.kind === 'gap_detected') {
    throw new Combat2DeliveryError('gap', 'combat2_sync detected a durable tick gap');
  }
  if (!row || row.ok !== true || row.kind !== 'sync' || !Array.isArray(row.batches) ||
      typeof row.latest_tick !== 'number' || typeof row.returned_through_tick !== 'number' ||
      typeof row.has_more !== 'boolean') {
    throw new Combat2DeliveryError('error', 'combat2_sync returned an invalid response');
  }
  return row as unknown as Combat2SyncResult;
}

/** Larger than any real tick: the server clamps it to the latest tick and returns no batches. */
const LATEST_PROBE_TICK = 2147483647;

export class Combat2DeliveryAdapter {
  private readonly pageSize: number;
  private channel: Combat2RealtimeChannel | null = null;
  private disposed = false;
  private subscribedOnce = false;
  private pendingSync: Promise<Combat2SyncResult> | null = null;
  private syncAgain = false;
  private cursor = 0;
  private historyStart = 0;
  private probed = false;

  private poll: ReturnType<typeof setInterval> | null = null;
  private lastSyncAt = 0;

  constructor(private readonly options: Combat2DeliveryOptions) {
    this.pageSize = Math.max(1, Math.min(options.pageSize ?? 25, 50));
    if (options.initialTick !== undefined) {
      this.cursor = options.initialTick;
      this.historyStart = options.initialTick;
      this.probed = true;
    }
  }

  get lastAppliedTick(): number {
    return this.cursor;
  }

  async start(): Promise<Combat2SyncResult> {
    if (this.channel) return this.requestSync();
    this.disposed = false;
    this.channel = this.options.client
      .channel(`combat2-delivery-${this.options.characterId}-${this.options.encounterId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'combat2_tick_notification',
        filter: `encounter_id=eq.${this.options.encounterId}`,
      }, ({ new: value }) => {
        const notice = record(value);
        if (!notice || notice.encounter_id !== this.options.encounterId ||
            typeof notice.tick !== 'number' || notice.tick <= this.cursor) return;
        this.wake('syncing');
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          if (this.subscribedOnce) this.wake('reconnecting');
          this.subscribedOnce = true;
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          this.options.onStatus?.('reconnecting');
        }
      });
    this.options.onStatus?.('syncing');
    // Safety net: realtime notices can be delayed or dropped, which made rounds
    // pile up and arrive in bursts. Pull on the round rhythm if nothing arrived.
    this.lastSyncAt = Date.now();
    this.poll = setInterval(() => {
      if (!this.disposed && !this.pendingSync && Date.now() - this.lastSyncAt >= 2200) this.wake('syncing');
    }, 1000);
    try {
      const result = await this.requestSync();
      if (!this.disposed) this.options.onStatus?.('live');
      return result;
    } catch (error) {
      const deliveryError = this.asDeliveryError(error);
      if (!this.disposed) this.options.onError?.(deliveryError);
      throw deliveryError;
    }
  }

  requestSync(): Promise<Combat2SyncResult> {
    if (this.disposed) return Promise.reject(new Error('Combat2 delivery adapter is stopped'));
    if (this.pendingSync) {
      this.syncAgain = true;
      return this.pendingSync;
    }
    this.pendingSync = this.runRequestedSyncs().finally(() => { this.pendingSync = null; });
    return this.pendingSync;
  }

  stop(): void {
    this.disposed = true;
    if (this.poll) clearInterval(this.poll);
    this.poll = null;
    this.syncAgain = false;
    if (this.channel) this.options.client.removeChannel(this.channel);
    this.channel = null;
    this.subscribedOnce = false;
  }

  private async runRequestedSyncs(): Promise<Combat2SyncResult> {
    let result: Combat2SyncResult;
    do {
      this.syncAgain = false;
      result = await this.syncToLatest();
    } while (this.syncAgain && !this.disposed);
    return result!;
  }

  /** One cheap read for the latest tick, then start the cursor a few rounds back. */
  private async probeRecentWindow(): Promise<void> {
    this.probed = true;
    const rounds = this.options.historyRounds;
    if (rounds === undefined || this.cursor !== 0) return;
    const { data, error } = await this.options.client.rpc('combat2_sync', {
      _character_id: this.options.characterId,
      _encounter_id: this.options.encounterId,
      _after_tick: LATEST_PROBE_TICK,
      _limit: 1,
    });
    if (error) throw new Combat2DeliveryError('error', error.message ?? 'combat2_sync failed');
    const latest = parseSync(data).latest_tick;
    if (this.cursor !== 0) return;
    this.cursor = Math.max(0, latest - Math.max(0, rounds));
    this.historyStart = this.cursor;
  }

  private async syncToLatest(): Promise<Combat2SyncResult> {
    if (!this.probed) await this.probeRecentWindow();
    const collected: Combat2TickBatch[] = [];
    let page: Combat2SyncResult;
    do {
      const beforePage = this.cursor;
      const { data, error } = await this.options.client.rpc('combat2_sync', {
        _character_id: this.options.characterId,
        _encounter_id: this.options.encounterId,
        _after_tick: this.cursor,
        _limit: this.pageSize,
      });
      if (error) throw new Combat2DeliveryError('error', error.message ?? 'combat2_sync failed');
      page = parseSync(data);
      if (page.returned_through_tick < this.cursor) throw new Combat2DeliveryError('gap', 'combat2_sync cursor regressed');
      for (const batch of page.batches) {
        if (batch.tick <= this.cursor) continue;
        if (batch.tick !== this.cursor + 1) throw new Combat2DeliveryError('gap', 'combat2_sync returned a tick gap');
        collected.push(batch);
        this.cursor = batch.tick;
      }
      if (page.returned_through_tick !== this.cursor) throw new Combat2DeliveryError('gap', 'combat2_sync cursor did not match batches');
      if (page.has_more && this.cursor === beforePage) throw new Combat2DeliveryError('gap', 'combat2_sync pagination made no progress');
    } while (page.has_more);

    this.lastSyncAt = Date.now();
    const result = { ...page, batches: collected, returned_through_tick: this.cursor, history_start_tick: this.historyStart };
    if (!this.disposed) this.options.onSync?.(result);
    return result;
  }

  private wake(status: 'syncing' | 'reconnecting'): void {
    if (this.disposed) return;
    this.options.onStatus?.(status);
    void this.requestSync().then(() => {
      if (!this.disposed) this.options.onStatus?.('live');
    }).catch((error) => {
      if (!this.disposed) this.options.onError?.(this.asDeliveryError(error));
    });
  }

  private asDeliveryError(error: unknown): Combat2DeliveryError {
    return error instanceof Combat2DeliveryError
      ? error
      : new Combat2DeliveryError('error', error instanceof Error ? error.message : 'combat2_sync failed');
  }
}
