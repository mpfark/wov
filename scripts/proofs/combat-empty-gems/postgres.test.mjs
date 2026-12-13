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
const root = await mkdtemp('/tmp/wov-empty-gems-');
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
const original = await readFile(new URL('../../../supabase/migrations/20260807213449_52fed8a0-2db1-4982-8043-3fd28e594485.sql', import.meta.url), 'utf8');
const candidate = await readFile(new URL('../../../docs/operations/combat-empty-gems-pickup-correction.sql', import.meta.url), 'utf8');
await sql.unsafe(`CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE TABLE characters(id uuid PRIMARY KEY, current_node_id uuid);
CREATE TABLE items(id uuid PRIMARY KEY, rarity text);
CREATE TABLE node_ground_loot(id uuid PRIMARY KEY, node_id uuid, item_id uuid, current_durability int, applied_gems jsonb, stat_override jsonb, crafted_level int);
CREATE TABLE character_inventory(character_id uuid,item_id uuid,current_durability int,applied_gems jsonb,stat_override jsonb,crafted_level int);
CREATE FUNCTION owns_character(id uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT id::text = current_setting('test.character',true) $$;`);
await sql.unsafe(original.slice(original.indexOf('CREATE OR REPLACE FUNCTION public.pickup_ground_loot')));
await sql.unsafe('REVOKE ALL ON FUNCTION pickup_ground_loot(uuid,uuid) FROM PUBLIC; GRANT EXECUTE ON FUNCTION pickup_ground_loot(uuid,uuid) TO authenticated,service_role;');
await sql.unsafe(candidate);
async function fixture(gems, rarity = 'common') {
  const character = randomUUID(), node = randomUUID(), item = randomUUID(), loot = randomUUID();
  await sql`INSERT INTO characters VALUES (${character},${node})`;
  await sql`INSERT INTO items VALUES (${item},${rarity})`;
  await sql`INSERT INTO node_ground_loot VALUES (${loot},${node},${item},73,${gems === null ? null : sql.json(gems)},'{"wis":2}',4)`;
  await sql`SELECT set_config('test.character',${character},false)`;
  return { character, node, item, loot };
}
for (const empty of [null, [], {}]) test('empty gems normalize on pickup: ' + JSON.stringify(empty), async () => {
  const f = await fixture(empty);
  assert.equal((await sql`SELECT pickup_ground_loot(${f.loot},${f.character}) ok`)[0].ok, true);
  const row = (await sql`SELECT * FROM character_inventory WHERE character_id=${f.character}`)[0];
  assert.deepEqual(row.applied_gems, {}); assert.equal(row.item_id, f.item);
  assert.equal(row.current_durability, 73); assert.equal(row.crafted_level, 4); assert.deepEqual(row.stat_override, { wis: 2 });
});
test('nonempty gem data is preserved, never silently discarded', async () => {
  for (const gems of [{ garnet: 2, pearl: 1 }, ['invalid-legacy-gem']]) {
    const f = await fixture(gems); await sql`SELECT pickup_ground_loot(${f.loot},${f.character})`;
    assert.deepEqual((await sql`SELECT applied_gems FROM character_inventory WHERE character_id=${f.character}`)[0].applied_gems, gems);
  }
});
test('ownership and location still refuse without consuming the loot', async () => {
  const f = await fixture([]);
  await sql`SELECT set_config('test.character','',false)`;
  await assert.rejects(sql`SELECT pickup_ground_loot(${f.loot},${f.character})`, /Not authorized/);
  await sql`SELECT set_config('test.character',${f.character},false)`;
  await sql`UPDATE characters SET current_node_id=${randomUUID()} WHERE id=${f.character}`;
  await assert.rejects(sql`SELECT pickup_ground_loot(${f.loot},${f.character})`, /Character is not at this node/);
  assert.equal((await sql`SELECT count(*)::int n FROM node_ground_loot WHERE id=${f.loot}`)[0].n, 1);
});
test('unique duplicate refusal and function privileges are unchanged', async () => {
  const f = await fixture([], 'unique');
  await sql`INSERT INTO character_inventory(character_id,item_id) VALUES (${randomUUID()},${f.item})`;
  assert.equal((await sql`SELECT pickup_ground_loot(${f.loot},${f.character}) ok`)[0].ok, false);
  assert.equal((await sql`SELECT count(*)::int n FROM node_ground_loot WHERE id=${f.loot}`)[0].n, 1);
  assert.equal((await sql`SELECT has_function_privilege('authenticated','pickup_ground_loot(uuid,uuid)','EXECUTE') ok`)[0].ok, true);
  await assert.rejects(sql.unsafe(candidate), /changed since review/);
});
