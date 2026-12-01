import type { AuthoredAbilityRecord } from '../_shared/combat2/engine.ts';
import type { AppliedStatusRow } from '../_shared/combat2/engine.ts';
import { dispatchNodeTicksOnce, DISPATCH_LIMIT, type DispatchRunResult } from '../_shared/combat2/dispatch-node-ticks-once.ts';
import { PROPOSAL_FIELDS, type CommitTickArgs, type NodeTickRunResult, type ProcessNodeTickDependencies } from '../_shared/combat2/process-node-tick-once.ts';
import { bearerToken, constantTimeSecretEqual, redact } from '../_shared/combat2-internal-edge-auth.ts';
import { roundTiming } from '../_shared/combat2-rpc-client.ts';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

interface RpcResult { data: unknown; error: { code?: string; message?: string; details?: string; hint?: string } | null }
export interface DispatchRpcClient {
  rpc(name: string, args: Record<string, unknown>): PromiseLike<RpcResult>;
  /** Present on the real client; used only for best-effort prediction snapshots. */
  from?(table: string): { upsert(row: Record<string, unknown>): PromiseLike<unknown> };
}

export interface Combat2DispatchHandlerDependencies {
  env(name: 'SUPABASE_URL' | 'SUPABASE_SERVICE_ROLE_KEY' | 'COMBAT2_WORKER_SECRET'): string | undefined;
  createClient(url: string, serviceRoleKey: string): DispatchRpcClient;
  processNodeTickOnce(nodeId: string, dependencies: ProcessNodeTickDependencies): Promise<NodeTickRunResult>;
  abilityRecords: readonly AuthoredAbilityRecord[];
  statusRecords?: readonly AppliedStatusRow[];
  log?: (message: string, detail: Record<string, unknown>) => void;
  defer?: (work: PromiseLike<unknown>) => void;
}

interface DiagnosticSession { session_id: string; node_id: string; encounter_id: string }
interface DiagnosticEvent { event_type: string; node_id: string; encounter_id?: string; tick?: number; outcome?: string; elapsed_ms: number; heartbeat_id?: number }

function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function failure(classification: string, reason: string, status: number): Response {
  return json({ ok: false, classification, reason }, status);
}

function statusFor(result: DispatchRunResult): number {
  if (result.ok) return 200;
  if (result.classification === 'maintenance' || result.classification === 'world_asleep') return 503;
  return 502;
}

export function createCombat2DispatchHandler(deps: Combat2DispatchHandlerDependencies) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== 'POST') return failure('method_not_allowed', 'POST required', 405);

    const url = deps.env('SUPABASE_URL');
    const serviceRoleKey = deps.env('SUPABASE_SERVICE_ROLE_KEY');
    const workerSecret = deps.env('COMBAT2_WORKER_SECRET');
    if (!url || !serviceRoleKey || !workerSecret) {
      return failure('environment_failure', 'required server environment is unavailable', 500);
    }
    if (await constantTimeSecretEqual(serviceRoleKey, workerSecret)) {
      return failure('environment_failure', 'worker authorization is misconfigured', 500);
    }
    const token = bearerToken(request.headers.get('Authorization'));
    if (!token || !await constantTimeSecretEqual(token, workerSecret)) {
      return failure('unauthorized', 'worker authorization required', 401);
    }

    const text = await request.text();
    let heartbeatId: number | null = null;
    if (text.trim()) {
      let body: unknown;
      try { body = JSON.parse(text); } catch { return failure('invalid_request', 'body is not valid JSON', 400); }
      const value = object(body);
      const keys = value ? Object.keys(value) : [];
      if (!value || (keys.length !== 0 && (keys.length !== 1 || keys[0] !== 'heartbeat_id')) ||
          (keys.length === 1 && (!Number.isSafeInteger(value.heartbeat_id) || (value.heartbeat_id as number) <= 0))) {
        return failure('invalid_request', 'body must be empty or contain one positive heartbeat_id', 400);
      }
      heartbeatId = keys.length === 1 ? value.heartbeat_id as number : null;
    }

    let client: DispatchRpcClient;
    try { client = deps.createClient(url, serviceRoleKey); }
    catch { return failure('environment_failure', 'privileged transport is unavailable', 500); }

    const candidatesByNode = new Map<string,string>();
    /** Claim returned inline with discovery for the first due node; consumed at most once. */
    let inlineClaim: { nodeId: string; claim: unknown } | null = null;

    /** Start session capture before combat, but never wait for diagnostics to run combat. */
    const relevantSessions = async (nodeId: string, encounterId?: string): Promise<DiagnosticSession[]> => {
      if (!encounterId) return [];
      try {
        const lookup = await client.rpc('combat2_diagnostic_sessions_for_candidates',
          { _candidates: [{ node_id: nodeId, encounter_id: encounterId }] });
        if (lookup.error || !Array.isArray(lookup.data)) return [];
        return (lookup.data as DiagnosticSession[]).filter(s => s.node_id === nodeId && s.encounter_id === encounterId);
      } catch { return []; }
    };

    /** Best effort, bounded and deferred. A diagnostic failure never reaches gameplay. */
    const persistEvidence = (sessions: DiagnosticSession[], events: DiagnosticEvent[]): void => {
      if (sessions.length === 0 || events.length === 0) return;
      const batch = events.slice(0, 32);
      const work = Promise.all(sessions.map(session => Promise.resolve(
        client.rpc('combat2_diagnostic_record_server_events', { _session_id: session.session_id, _events: batch }),
      ).catch(() => undefined))).then(() => undefined);
      if (deps.defer) deps.defer(work); else void work.catch(() => undefined);
    };

    const failureClass = (error: unknown): string => {
      const value = object(error);
      return typeof value?.code === 'string' && /^[A-Z0-9]{5}$/i.test(value.code) ? value.code : 'unknown';
    };

    /**
     * Bounded, non-identifying classification of a refused RPC. Only a code shape, a category and
     * a top-level contract field name may escape; database text, SQL and row data never do.
     */
    const transportDetail = (error: { code?: string; message?: string; details?: string; hint?: string }) => {
      const code = typeof error.code === 'string' ? error.code : '';
      const category = /^PGRST[0-9]{3}$/i.test(code) ? 'pgrst'
        : /^[A-Z0-9]{5}$/i.test(code) ? 'pg'
        : code === '' ? 'fetch' : 'unknown';
      const haystack = `${error.message ?? ''} ${error.details ?? ''} ${error.hint ?? ''}`;
      const field = PROPOSAL_FIELDS.find((key) => new RegExp(`\\b${key}\\b`).test(haystack));
      return { code: /^[A-Z0-9]{5}$/i.test(code) ? code : undefined, category, ...(field ? { field } : {}) };
    };


    const result = await dispatchNodeTicksOnce({
      async discoverDueNodes(limit) {
        const { data, error } = await client.rpc('combat2_due_nodes_claim_first', { _limit: limit, _lease_ms: 5000 });
        if (error) throw new Error(`combat2_due_nodes failed: ${error.code ?? 'database_error'}`);
        const envelope=data as {candidates?:Array<{node_id?:unknown;encounter_id?:unknown}>;first_claim?:{node_id?:unknown;claim?:unknown}};
        const first=object(envelope?.first_claim);
        if(first&&typeof first.node_id==='string'&&first.claim!==undefined) inlineClaim={nodeId:first.node_id,claim:first.claim};
        for(const candidate of envelope?.candidates??[]) if(typeof candidate.node_id==='string'&&typeof candidate.encounter_id==='string') candidatesByNode.set(candidate.node_id,candidate.encounter_id);
        return data;
      },
      processNode: async (nodeId) => {
        const encounterId = candidatesByNode.get(nodeId);
        const events: DiagnosticEvent[]=[];
        const invocationId=crypto.randomUUID();
        events.push({event_type:'dispatcher_requested',node_id:nodeId,encounter_id:encounterId,outcome:invocationId,elapsed_ms:0,
          ...(heartbeatId === null ? {} : { heartbeat_id: heartbeatId })});
        let lastPhase='dispatcher_requested';
        const sessions = relevantSessions(nodeId, encounterId);
        const roundStarted = performance.now();
        try {
          const workerResult=await deps.processNodeTickOnce(nodeId, {
          abilityRecords: deps.abilityRecords,
          statusRecords: deps.statusRecords,
          diagnostic: event=>{lastPhase=event.event;events.push({event_type:event.event,node_id:event.nodeId,encounter_id:event.encounterId,
            tick:event.tick,outcome:event.outcome,elapsed_ms:event.elapsedMs,
            ...(heartbeatId === null ? {} : { heartbeat_id: heartbeatId })});},
          transport: {
            async claimNode(id) {
              if (inlineClaim && inlineClaim.nodeId === id) { const claim = inlineClaim.claim; inlineClaim = null; return claim; }
              const { data, error } = await client.rpc('node_tick_claim', { _node_id: id });
              if (error) throw Object.assign(new Error('database transport failed'), { code: error.code });
              return data;
            },
            async commitTick(args: CommitTickArgs) {
              const { data, error } = await client.rpc('node_tick_commit', args as unknown as Record<string, unknown>);
              if (error) throw Object.assign(new Error('database transport failed'), transportDetail(error));
              return data;
            },
            async publishPrediction(p) {
              if (!client.from) return;
              await client.from('combat2_prediction_snapshots').upsert({ encounter_id: p.encounterId, tick: p.tick,
                snapshot: p.snapshot, updated_at: new Date().toISOString() });
            },
          },
          });
          if(!(workerResult.ok&&(workerResult.kind==='committed'||workerResult.kind==='already_committed'))) {
            const detail=[
              'category' in workerResult&&workerResult.category?`cat=${workerResult.category}`:'',
              'code' in workerResult&&workerResult.code?`code=${workerResult.code}`:'',
              'field' in workerResult&&workerResult.field?`field=${workerResult.field}`:'',
              'proposalIntents' in workerResult&&workerResult.proposalIntents!==undefined?`intents=${workerResult.proposalIntents}`:'',
            ].filter(Boolean).join(' ');
            events.push({event_type:workerResult.kind.includes('commit')?'commit_refused':'claim_refused',node_id:nodeId,
              encounter_id:'encounterId' in workerResult?workerResult.encounterId:encounterId,
              tick:'tick' in workerResult?workerResult.tick:undefined,
              outcome:`${workerResult.kind} after ${lastPhase}${detail?` ${detail}`:''}`.slice(0,80),elapsed_ms:0,
              ...(heartbeatId === null ? {} : { heartbeat_id: heartbeatId })});
          }

          return workerResult;
        } catch (error) {
          events.push({event_type:lastPhase==='dispatcher_requested'||lastPhase==='claim_attempted'?'claim_refused':'commit_refused',
            node_id:nodeId,encounter_id:encounterId,
            outcome:`worker_exception:${failureClass(error)} after ${lastPhase}`.slice(0,80),elapsed_ms:0,
            ...(heartbeatId === null ? {} : { heartbeat_id: heartbeatId })});
          throw error;
        } finally {
          deps.log?.('[combat2-round] timing', {
            heartbeatId, nodeId, ...roundTiming(performance.now() - roundStarted),
            phases: events.filter(event => event.event_type !== 'dispatcher_requested')
              .map(event => ({ phase: event.event_type, elapsedMs: event.elapsed_ms, outcome: event.outcome })),
          });
          const evidence = sessions.then(found => persistEvidence(found, events)).catch(() => undefined);
          if (deps.defer) deps.defer(evidence); else void evidence;
        }
      },
    });

    if (heartbeatId !== null) {
      const work = Promise.resolve().then(() => client.rpc('combat2_heartbeat_record_dispatch', {
          _heartbeat_id: heartbeatId,
          _classification: result.classification,
          _candidate_count: result.candidateCount,
          _processed_count: result.processedCount,
          _more_may_remain: result.moreMayRemain,
        })).catch(() => undefined);
      if (deps.defer) deps.defer(work); else void work;
    }

    deps.log?.('[combat2-dispatch-once] completed', redact({
      heartbeatId,
      classification: result.classification,
      candidateCount: result.candidateCount,
      processedCount: result.processedCount,
      summary: result.summary,
      results: result.results,
    }, [serviceRoleKey, workerSecret]) as Record<string, unknown>);
    return json(redact({ ...result, ...(heartbeatId === null ? {} : { heartbeat_id: heartbeatId }) },
      [serviceRoleKey, workerSecret]), statusFor(result));
  };
}

export { DISPATCH_LIMIT };
