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
