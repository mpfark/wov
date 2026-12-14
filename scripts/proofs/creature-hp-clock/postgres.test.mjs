// Local disposable PostgreSQL only; never reads connection credentials or Cloud.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, chown, realpath } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import net from 'node:net';
import postgres from 'postgres';
import { randomUUID } from 'node:crypto';
const pgBin = dirname(await realpath('/usr/bin/initdb'));
const root = await mkdtemp('/tmp/wov-hp-clock-');
const identity = process.getuid?.() === 0 ? { uid: 65534, gid: 65534 } : {};
if (identity.uid) await chown(root, identity.uid, identity.gid);
const listener = net.createServer();
await new Promise(r => listener.listen(0, '127.0.0.1', r));
const port = listener.address().port;
await new Promise(r => listener.close(r));
await promisify(execFile)(join(pgBin, 'initdb'), ['-D', join(root, 'data'), '-U', 'postgres', '--auth=trust', '--no-locale'], identity);
const ctl = args => new Promise((res, rej) => {
  const child = spawn(join(pgBin, 'pg_ctl'), args, { ...identity, stdio: 'ignore' });
  child.once('error', rej); child.once('exit', n => n === 0 ? res() : rej(Error('pg_ctl ' + n)));
});
await ctl(['-D', join(root, 'data'), '-l', join(root, 'server.log'), '-o', `-h 127.0.0.1 -p ${port} -k ${root}`, '-w', 'start']);
const sql = postgres({ host: '127.0.0.1', port, username: 'postgres', database: 'postgres', max: 1, onnotice: () => {} });
after(async () => { await sql.end({ timeout: 1 }); await ctl(['-D', join(root, 'data'), '-m', 'immediate', '-w', 'stop']); });
// Exact installed-source helpers; minimal isolated tables model a blocked creature.
const source = await readFile(new URL('../../../drizzle/migrations/0024_g4a21_shared_creature_hp.sql', import.meta.url), 'utf8');
const settle = source.slice(source.indexOf('CREATE FUNCTION public.creature_regen_settle('), source.indexOf('CREATE FUNCTION public.creature_regen_settle(') + source.slice(source.indexOf('CREATE FUNCTION public.creature_regen_settle(')).indexOf('END $$;') + 7);
const account = source.slice(source.indexOf('CREATE FUNCTION public.creature_hp_account('), source.indexOf('CREATE FUNCTION public.creature_hp_account(') + source.slice(source.indexOf('CREATE FUNCTION public.creature_hp_account(')).indexOf('END $$;') + 7);
await sql.unsafe(`CREATE TABLE creatures(id uuid PRIMARY KEY,hp integer,max_hp integer,is_alive boolean,spawn_seq integer,regen_accounted_at timestamptz,regen_eligible_since timestamptz,regen_credit numeric,regen_generation integer,regen_percent_4s numeric);
CREATE TABLE node_creature(creature_id uuid,spawn_seq integer,hp integer,is_alive boolean,encounter_id uuid);
CREATE TABLE node_encounter(id uuid,state_version integer,claim_token uuid,claim_expires_at timestamptz,claimed_tick integer);
CREATE FUNCTION creature_admin_cover(cid uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN PERFORM 1 FROM creatures WHERE id=cid FOR UPDATE; END $$;
CREATE FUNCTION creature_regen_blocked(cid uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;`);
await sql.unsafe(settle); await sql.unsafe(account);
const cid = randomUUID();
await sql`INSERT INTO creatures VALUES (${cid},10,20,true,1,null,null,0,1,2)`;
const coverage = {creatures:[{id:cid}]};
const peer = postgres({host:'127.0.0.1',port,username:'postgres',database:'postgres',max:1,onnotice:()=>{}});
after(async()=>{await peer.end({timeout:1});});
test('an older transaction resumes after a newer accounting commit and reproduces backward cutoff', async()=>{
  await assert.rejects(sql.begin(async older=>{
    const start = (await older`SELECT now() AS at`)[0].at;
    await peer.begin(async newer=>{
      const newerStart = (await newer`SELECT now() AS at`)[0].at;
      assert.ok(newerStart >= start);
      await newer`SELECT creature_hp_account(${newer.json(coverage)})`;
    });
    await older`SELECT creature_hp_account(${older.json(coverage)})`;
  }), /backward cutoff/);
  const row=(await sql`SELECT hp,regen_credit FROM creatures WHERE id=${cid}`)[0];
  assert.equal(row.hp,10);assert.equal(Number(row.regen_credit),0);
});
test('a fresh transaction accounts the same blocked creature without healing',async()=>{
  await sql`SELECT creature_hp_account(${sql.json(coverage)})`;
  const row=(await sql`SELECT hp,regen_eligible_since FROM creatures WHERE id=${cid}`)[0];
  assert.equal(row.hp,10);assert.equal(row.regen_eligible_since,null);
});
test('the actual settlement guard still refuses a deliberately backward cutoff',async()=>{
  await assert.rejects(sql`SELECT creature_regen_settle(${cid},now()-interval '1 day')`, /backward cutoff/);
});

// Apply the complete forward artifact, not a rewritten fixture version.
const correction = await readFile(new URL('../../../docs/operations/creature-hp-clock-correction.sql', import.meta.url), 'utf8');
const v3 = await readFile(new URL('../../../drizzle/migrations/0041_creature_identity_v3.sql', import.meta.url), 'utf8');
function fn(text, name) {
  const match = text.match(new RegExp('CREATE (?:OR REPLACE )?FUNCTION public\\.' + name + '\\([\\s\\S]*?AS (\\$[a-z_]*\\$)[\\s\\S]*?\\1;'));
  assert.ok(match, name + ' source exists'); return match[0];
}
const observer = postgres({host:'127.0.0.1',port,username:'postgres',database:'postgres',max:1,onnotice:()=>{}});
after(async()=>{await observer.end({timeout:1});});
test('exact artifact preserves security and rolls all replacements back on a late failure',async()=>{
  await sql.unsafe(`ALTER TABLE creatures ADD COLUMN node_id uuid, ADD COLUMN name text DEFAULT 'Clock fixture',
    ADD COLUMN description text DEFAULT '', ADD COLUMN level integer DEFAULT 1, ADD COLUMN rarity text DEFAULT 'regular',
    ADD COLUMN stats jsonb DEFAULT '{}', ADD COLUMN ac integer DEFAULT 10, ADD COLUMN is_aggressive boolean DEFAULT false,
    ADD COLUMN base_aggressive boolean DEFAULT false, ADD COLUMN is_humanoid boolean DEFAULT false,
    ADD COLUMN respawn_seconds integer DEFAULT 300, ADD COLUMN boss_crit_flavors jsonb DEFAULT '[]',
    ADD COLUMN boss_death_cry text DEFAULT '', ADD COLUMN boss_cast jsonb, ADD COLUMN family_id uuid,
    ADD COLUMN species_id uuid, ADD COLUMN variant text, ADD COLUMN blocked boolean DEFAULT true;
    ALTER TABLE creatures ALTER COLUMN spawn_seq SET DEFAULT 1, ALTER COLUMN is_alive SET DEFAULT true, ALTER COLUMN regen_credit SET DEFAULT 0;
    ALTER TABLE node_creature ADD COLUMN id uuid DEFAULT gen_random_uuid(), ADD COLUMN engaged boolean,
      ADD COLUMN tank_fighter_id uuid, ADD COLUMN pending_action jsonb;
    ALTER TABLE node_encounter ADD COLUMN node_id uuid, ADD COLUMN status text DEFAULT 'ended';
    CREATE TABLE nodes(id uuid PRIMARY KEY); CREATE TABLE creature_families(id uuid PRIMARY KEY);
    CREATE TABLE creature_species(id uuid PRIMARY KEY); CREATE TABLE node_effect(encounter_id uuid);
    CREATE TABLE node_intent(encounter_id uuid,status text); CREATE TABLE node_pending_event(encounter_id uuid,consumed_at timestamptz);
    CREATE TABLE world_state(state text); INSERT INTO world_state VALUES ('asleep');
    CREATE TABLE combat_config(key text,value text); INSERT INTO combat_config VALUES('combat_mode','maintenance');
    CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT '11111111-1111-4111-8111-111111111111'::uuid $$;
    CREATE FUNCTION is_steward_or_overlord() RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
    CREATE FUNCTION creature_admin_boss_valid(jsonb) RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
    CREATE FUNCTION creature_admin_referenced(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;
    CREATE OR REPLACE FUNCTION creature_regen_blocked(cid uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT blocked FROM creatures WHERE id=cid $$;
    DROP FUNCTION creature_admin_cover(uuid);`);
  await sql.unsafe(fn(source,'creature_admin_cover'));
  await sql.unsafe(fn(source,'creature_hp_maintain'));
  await sql.unsafe(fn(v3,'admin_creature_mutate'));
  // Local role doubles prove unchanged ACL semantics, not hosted role topology.
  await sql.unsafe(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    REVOKE ALL ON FUNCTION creature_hp_account(jsonb),creature_hp_maintain(),creature_admin_cover(uuid,uuid),
      creature_regen_settle(uuid,timestamptz),admin_creature_mutate(text,uuid,jsonb,jsonb) FROM PUBLIC;
    GRANT EXECUTE ON FUNCTION admin_creature_mutate(text,uuid,jsonb,jsonb) TO authenticated;`);
  const snapshot=await sql`SELECT oid,prosrc,proacl::text,proowner,prosecdef,proconfig FROM pg_proc
    WHERE oid IN('creature_hp_account(jsonb)'::regprocedure,'creature_hp_maintain()'::regprocedure,'admin_creature_mutate(text,uuid,jsonb,jsonb)'::regprocedure) ORDER BY oid`;
  const broken=correction.replace('1c8e8ad643d24b0967378dde8839bb41','00000000000000000000000000000000');
  assert.notEqual(broken,correction);
  await assert.rejects(sql.begin(tx=>tx.unsafe(broken)),/after-image mismatch/);
  assert.deepEqual(await sql`SELECT oid,prosrc,proacl::text,proowner,prosecdef,proconfig FROM pg_proc
    WHERE oid IN('creature_hp_account(jsonb)'::regprocedure,'creature_hp_maintain()'::regprocedure,'admin_creature_mutate(text,uuid,jsonb,jsonb)'::regprocedure) ORDER BY oid`,snapshot);
  await sql.begin(tx=>tx.unsafe(correction));
  assert.equal((await sql`SELECT md5(prosrc) m FROM pg_proc WHERE oid='creature_regen_settle(uuid,timestamptz)'::regprocedure`)[0].m,'06d257c8a67354a4e2bb3b961dbcc978');
  const access=(await sql`SELECT has_function_privilege('authenticated','creature_hp_account(jsonb)','EXECUTE') account,
    has_function_privilege('service_role','creature_hp_maintain()','EXECUTE') maintain,
    has_function_privilege('authenticated','admin_creature_mutate(text,uuid,jsonb,jsonb)','EXECUTE') admin`)[0];
  assert.deepEqual({...access},{account:false,maintain:false,admin:true});
});
test('corrected accounting accepts an older transaction after a newer commit without blocked credit',async()=>{
  await sql.begin(async older=>{
    const start=(await older`SELECT now() at`)[0].at;
    await peer`SELECT creature_hp_account(${peer.json(coverage)})`;
    await older`SELECT creature_hp_account(${older.json(coverage)})`;
    const row=(await older`SELECT hp,regen_credit,regen_accounted_at,regen_eligible_since FROM creatures WHERE id=${cid}`)[0];
    assert.equal(row.hp,10);assert.equal(Number(row.regen_credit),0);assert.equal(row.regen_eligible_since,null);
    assert.ok(row.regen_accounted_at>=start);
  });
});
async function observedRace(action) {
  return sql.begin(async older=>{
    const olderStart=(await older`SELECT now() at,pg_backend_pid() pid`)[0];
    let pending; let latest;
    await peer.begin(async newer=>{
      const pid=(await newer`SELECT pg_backend_pid() pid`)[0].pid;
      await newer`SELECT creature_hp_account(${newer.json(coverage)})`;
      latest=(await newer`SELECT regen_accounted_at FROM creatures WHERE id=${cid}`)[0].regen_accounted_at;
      pending=action(older).execute();
      // Observe actual blocking; do not infer concurrency from successful replay.
      const deadline=Date.now()+5000;let blocked=false;
      while(Date.now()<deadline){
        const row=(await observer`SELECT ${pid}=ANY(pg_blocking_pids(${olderStart.pid})) blocked`)[0];
        if(row.blocked){blocked=true;break;}
        await new Promise(resolve=>setTimeout(resolve,5));
      }
      assert.equal(blocked,true,'older session demonstrably waits for newer coverage');
    });
    const result=await pending;
    const row=(await older`SELECT hp,max_hp,regen_credit,regen_accounted_at,regen_eligible_since FROM creatures WHERE id=${cid}`)[0];
    assert.ok(row.regen_accounted_at>=latest,'durable cursor never rewinds');
    return result;
  });
}
test('accounting samples after an observed coverage lock wait',async()=>{
  await observedRace(tx=>tx`SELECT creature_hp_account(${tx.json(coverage)})`);
  assert.equal((await sql`SELECT hp FROM creatures WHERE id=${cid}`)[0].hp,10);
});
test('maintenance samples after all locks and handles an observed older waiter',async()=>{
  await observedRace(tx=>tx`SELECT creature_hp_maintain()`);
  assert.equal((await sql`SELECT hp FROM creatures WHERE id=${cid}`)[0].hp,10);
});
test('protected admin max/rate edits reuse the post-lock cutoff without cursor rewind',async()=>{
  await sql`UPDATE creatures SET blocked=false,regen_eligible_since=NULL WHERE id=${cid}`;
  const r=await observedRace(tx=>tx`SELECT admin_creature_mutate('save',${cid},'{"max_hp":20,"regen_percent_4s":2}', '{"max_hp":30,"regen_percent_4s":3}') r`);
  assert.equal(r[0].r.kind,'updated');
  const row=(await sql`SELECT hp,max_hp,regen_credit FROM creatures WHERE id=${cid}`)[0];
  assert.equal(row.hp,20);assert.equal(row.max_hp,30);assert.equal(Number(row.regen_credit),0);
});
test('rate edit settles completed old-rate intervals, discards fractions and same-value replay is a no-op',async()=>{
  await sql`UPDATE creatures SET hp=10,max_hp=75,regen_percent_4s=2,blocked=false,
    regen_accounted_at=clock_timestamp()-interval '4.1 seconds',regen_eligible_since=clock_timestamp()-interval '4.1 seconds',regen_credit=0 WHERE id=${cid}`;
  const r=(await sql`SELECT admin_creature_mutate('save',${cid},'{"regen_percent_4s":2}','{"regen_percent_4s":3}') r`)[0].r;
  assert.equal(r.kind,'updated');
  const row=(await sql`SELECT hp,regen_credit,regen_percent_4s,regen_accounted_at,regen_eligible_since FROM creatures WHERE id=${cid}`)[0];
  assert.equal(row.hp,11);assert.equal(Number(row.regen_credit),0);assert.equal(Number(row.regen_percent_4s),3);
  const repeat=(await sql`SELECT admin_creature_mutate('save',${cid},'{"regen_percent_4s":3}','{"regen_percent_4s":3}') r`)[0].r;
  assert.equal(repeat.kind,'already_matches');
  assert.deepEqual((await sql`SELECT hp,regen_credit,regen_percent_4s,regen_accounted_at,regen_eligible_since FROM creatures WHERE id=${cid}`)[0],row);
});
test('new-generation and blocked-to-quiet initialization grants no historical credit',async()=>{
  await sql`UPDATE creatures SET hp=10,max_hp=75,regen_percent_4s=2,blocked=true WHERE id=${cid}`;
  await sql`SELECT creature_hp_account(${sql.json(coverage)})`;
  await sql`UPDATE creatures SET blocked=false,spawn_seq=spawn_seq+1 WHERE id=${cid}`;
  await sql`SELECT creature_hp_account(${sql.json(coverage)})`;
  const row=(await sql`SELECT hp,regen_credit,regen_generation,spawn_seq,regen_eligible_since,regen_accounted_at FROM creatures WHERE id=${cid}`)[0];
  assert.equal(row.hp,10);assert.equal(Number(row.regen_credit),0);assert.equal(row.regen_generation,row.spawn_seq);
  assert.deepEqual(row.regen_eligible_since,row.regen_accounted_at);
});
test('four-second completed intervals retain fractional HP and projection/claim fencing',async()=>{
  const t=(await sql`SELECT clock_timestamp() t`)[0].t;
  await sql`UPDATE creatures SET regen_accounted_at=${t},regen_eligible_since=${t},regen_credit=0 WHERE id=${cid}`;
  const eid=randomUUID();
  await sql`INSERT INTO node_encounter(id,state_version,claim_token,claimed_tick) VALUES(${eid},7,${randomUUID()},1)`;
  await sql`INSERT INTO node_creature(creature_id,spawn_seq,hp,is_alive,encounter_id) SELECT id,spawn_seq,hp,is_alive,${eid} FROM creatures WHERE id=${cid}`;
  await sql`SELECT creature_regen_settle(${cid},${t}::timestamptz+interval '3.999 seconds')`;
  assert.equal((await sql`SELECT hp FROM creatures WHERE id=${cid}`)[0].hp,10);
  await sql`SELECT creature_regen_settle(${cid},${t}::timestamptz+interval '4 seconds')`;
  const a=(await sql`SELECT hp,regen_credit FROM creatures WHERE id=${cid}`)[0];assert.equal(a.hp,11);assert.equal(Number(a.regen_credit),0.5);
  await sql`SELECT creature_regen_settle(${cid},${t}::timestamptz+interval '8 seconds')`;
  const b=(await sql`SELECT hp,regen_credit FROM creatures WHERE id=${cid}`)[0];assert.equal(b.hp,13);assert.equal(Number(b.regen_credit),0);
  assert.equal((await sql`SELECT hp FROM node_creature WHERE creature_id=${cid}`)[0].hp,13);
  const e=(await sql`SELECT state_version,claim_token,claimed_tick FROM node_encounter WHERE id=${eid}`)[0];
  assert.equal(e.state_version,9);assert.equal(e.claim_token,null);assert.equal(e.claimed_tick,null);
});
test('explicit backward, NULL and infinite cutoffs remain refused after correction',async()=>{
  await assert.rejects(sql`SELECT creature_regen_settle(${cid},now()-interval '1 day')`, /backward cutoff/);
  await assert.rejects(sql`SELECT creature_regen_settle(${cid},NULL)`, /finite cutoff required/);
  await assert.rejects(sql`SELECT creature_regen_settle(${cid},'infinity')`, /finite cutoff required/);
});
test('dead creatures never receive ordinary regeneration or resurrection',async()=>{
  await sql`UPDATE creatures SET hp=0,is_alive=false,regen_accounted_at=now()-interval '8 seconds' WHERE id=${cid}`;
  await sql`UPDATE node_creature SET hp=0,is_alive=false WHERE creature_id=${cid}`;
  await sql`SELECT creature_hp_account(${sql.json(coverage)})`;
  const row=(await sql`SELECT hp,is_alive,regen_credit,regen_eligible_since FROM creatures WHERE id=${cid}`)[0];
  assert.equal(row.hp,0);assert.equal(row.is_alive,false);assert.equal(Number(row.regen_credit),0);assert.equal(row.regen_eligible_since,null);
});
test('admin creation uses one fresh cursor with no transaction-start credit',async()=>{
  const createdId=randomUUID();
  await sql.begin(async older=>{
    const start=(await older`SELECT now() t`)[0].t;
    const r=(await older`SELECT admin_creature_mutate('create',${createdId},'{}','{"name":"New clock fixture"}') r`)[0].r;
    assert.equal(r.kind,'created');
    const row=(await older`SELECT hp,max_hp,regen_eligible_since,regen_accounted_at,regen_generation,spawn_seq FROM creatures WHERE id=${createdId}`)[0];
    assert.equal(row.hp,row.max_hp);assert.ok(row.regen_accounted_at>=start);
    assert.deepEqual(row.regen_accounted_at,row.regen_eligible_since);
    assert.equal(row.regen_generation,row.spawn_seq);assert.equal(row.spawn_seq,1);
  });
});
