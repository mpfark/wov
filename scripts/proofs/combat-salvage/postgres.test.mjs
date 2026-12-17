// Disposable localhost only. Exact inspected bodies; narrowed reward-branch execution.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, chown, realpath } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import net from 'node:net';
import postgres from 'postgres';
import { randomUUID } from 'node:crypto';
const bin=dirname(await realpath('/usr/bin/initdb'));
const root=await mkdtemp('/tmp/wov-salvage-');
const identity=process.getuid?.()===0?{uid:65534,gid:65534}:{};
if(identity.uid)await chown(root,identity.uid,identity.gid);
const listener=net.createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));const port=listener.address().port;await new Promise(r=>listener.close(r));
await promisify(execFile)(join(bin,'initdb'),['-D',join(root,'data'),'-U','postgres','--auth=trust','--no-locale'],identity);
const ctl=args=>new Promise((res,rej)=>{const c=spawn(join(bin,'pg_ctl'),args,{...identity,stdio:'ignore'});c.once('error',rej);c.once('exit',n=>n===0?res():rej(Error('pg_ctl '+n)));});
await ctl(['-D',join(root,'data'),'-l',join(root,'server.log'),'-o',`-h 127.0.0.1 -p ${port} -k ${root}`,'-w','start']);
const options={host:'127.0.0.1',port,username:'postgres',database:'postgres',max:1,onnotice:()=>{}};
const sql=postgres(options);
after(async()=>{await sql.end({timeout:1});await ctl(['-D',join(root,'data'),'-m','immediate','-w','stop']);});
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const original=await read('./installed-commit-body.sql');const add=await read('./installed-add-material-body.sql');const repair=await read('../../../docs/operations/combat-salvage-correction.sql');
await sql.unsafe(`CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;
CREATE TABLE node_encounter(id uuid,tick integer,state_version bigint,claim_token uuid,claimed_tick integer,claim_expires_at timestamptz,test_arena_id uuid);
CREATE TABLE characters(id uuid PRIMARY KEY,gold integer NOT NULL DEFAULT 0);
CREATE TABLE materials(key text PRIMARY KEY);INSERT INTO materials VALUES('salvage');
CREATE TABLE character_materials(character_id uuid REFERENCES characters,material_key text REFERENCES materials,count integer NOT NULL,updated_at timestamptz,PRIMARY KEY(character_id,material_key));
CREATE TABLE node_reward_claim(id uuid DEFAULT gen_random_uuid(),encounter_id uuid,node_creature_id uuid,creature_id uuid,spawn_seq integer,character_id uuid,xp_awarded integer,gold_awarded integer,is_killer boolean,UNIQUE(creature_id,spawn_seq,character_id));
CREATE TABLE progression_calls(claim_id uuid);
CREATE FUNCTION combat2_apply_claim_progression_internal(uuid,uuid) RETURNS void LANGUAGE sql AS $$ INSERT INTO progression_calls VALUES($1) $$;
CREATE FUNCTION add_material(_character_id uuid,_key text,_delta integer) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $body$${add}$body$;
CREATE FUNCTION node_tick_commit_without_bounded_failure(_encounter_id uuid,_claim_token uuid,_candidate_tick integer,_expected_last_tick integer,_expected_state_version bigint,_intent_ids uuid[],_proposed jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $body$${original}$body$;
REVOKE ALL ON FUNCTION node_tick_commit_without_bounded_failure(uuid,uuid,integer,integer,bigint,uuid[],jsonb) FROM PUBLIC,anon,authenticated,service_role;`);
const security=()=>sql`select proowner,proacl::text,proconfig,prosecdef from pg_proc where oid='node_tick_commit_without_bounded_failure(uuid,uuid,integer,integer,bigint,uuid[],jsonb)'::regprocedure`;
const before=await security();await sql.unsafe(repair);const patched=(await sql`select prosrc from pg_proc where oid='node_tick_commit_without_bounded_failure(uuid,uuid,integer,integer,bigint,uuid[],jsonb)'::regprocedure`)[0].prosrc;
const block=patched.slice(patched.indexOf('  -- rewards: exactly once'),patched.indexOf('  -- One durable outcome'));
await sql.unsafe(`CREATE FUNCTION reward_fixture(_encounter_id uuid,_proposed jsonb) RETURNS void LANGUAGE plpgsql AS $$ DECLARE rec jsonb;v_progression_claim uuid; BEGIN ${block} END $$;`);
const reward=(character_id,salvage_awarded,creature_id=randomUUID())=>({character_id,salvage_awarded,creature_id,node_creature_id:randomUUID(),spawn_seq:1,xp_awarded:3,gold_awarded:2,is_killer:true});
async function owner(){const id=randomUUID();await sql`insert into characters(id) values(${id})`;return id;}
async function award(rows,client=sql){await client`select reward_fixture(${randomUUID()},${client.json({rewards:rows})})`;}
async function count(id){return (await sql`select count from character_materials where character_id=${id} and material_key='salvage'`)[0]?.count??0;}
test('guarded exact replacement preserves private privileges and settings',async()=>{assert.deepEqual(await security(),before);await assert.rejects(sql.unsafe(repair),/source_or_security_drift/);});
test('future claim grants salvage exactly once and preserves XP/gold replay gates',async()=>{const id=await owner(),r=reward(id,1);await award([r]);await award([r]);assert.equal(await count(id),1);assert.equal((await sql`select gold from characters where id=${id}`)[0].gold,2);});
test('zero and absent salvage do not call positive-only material helper',async()=>{const id=await owner();await award([reward(id,0),reward(id,undefined)]);assert.equal(await count(id),0);});
test('each qualified recipient receives regular, rare and boss proposal amounts',async()=>{const a=await owner(),b=await owner();for(const n of [1,2,4])await award([reward(a,n),reward(b,n)]);assert.equal(await count(a),7);assert.equal(await count(b),7);});
test('old claims remain uncredited; no recovery on replay',async()=>{const id=await owner(),r=reward(id,1);await sql`insert into node_reward_claim(creature_id,spawn_seq,character_id) values(${r.creature_id},1,${id})`;await award([r]);assert.equal(await count(id),0);});
test('later failure rolls salvage and the claim back atomically',async()=>{const id=await owner();await assert.rejects(award([reward(id,1),reward(randomUUID(),1)]),/foreign key/);assert.equal(await count(id),0);assert.equal((await sql`select count(*)::int n from node_reward_claim where character_id=${id}`)[0].n,0);});
test('independent sessions replay one claim without duplicate salvage',async()=>{const id=await owner(),r=reward(id,2),other=postgres(options);try{await Promise.all([award([r]),award([r],other)]);assert.equal(await count(id),2);}finally{await other.end({timeout:1});}});
