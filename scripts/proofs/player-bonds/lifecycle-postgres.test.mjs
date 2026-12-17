import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import net from 'node:net';
import postgres from 'postgres';
import test, { after, before, beforeEach } from 'node:test';

if (!process.argv[2]) throw Error('Explicit local PostgreSQL bin required; no connection URL accepted');
const exe=(name)=>join(resolve(process.argv[2]),name+(process.platform==='win32'?'.exe':''));
await access(exe('initdb'));
const progression=await readFile(new URL('../../../docs/operations/player-bonds-v1.sql',import.meta.url),'utf8');
const lifecycle=await readFile(new URL('../../../docs/operations/player-bonds-lifecycle-v1.sql',import.meta.url),'utf8');
let directory,activePort,pool;
const ctl=(args)=>new Promise((resolve,reject)=>{const child=execFile(exe('pg_ctl'),args,{stdio:'ignore'});child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(Error(`pg_ctl ${code}`)));});
function makePool(options){const client=postgres({...options,onnotice:()=>{}});return{query:async(text,values=[])=>({rows:[...await client.unsafe(text,values)]}),connect:async()=>{const reserved=await client.reserve();return{query:async(text,values=[])=>({rows:[...await reserved.unsafe(text,values)]}),release:()=>reserved.release()};},end:()=>client.end({timeout:1})};}
const id=(n)=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const A=id(101),B=id(102),C=id(103),USER_A=id(201),USER_B=id(202),USER_C=id(203),PARTY=id(301),NODE=id(701),ENCOUNTER=id(401),CREATURE=id(501);
async function sql(text,values=[]){return pool.query(text,values);}
async function asRole(role,user,work){const client=await pool.connect();try{await client.query('BEGIN');await client.query(`SET LOCAL ROLE ${role}`);await client.query(`SELECT set_config('request.jwt.claim.sub',$1,true)`,[user]);return await work(client);}finally{await client.query('ROLLBACK').catch(()=>{});client.release();}}

before(async()=>{
  directory=await mkdtemp(join(tmpdir(),'player-bonds-lifecycle-proof-'));
  const listener=net.createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));activePort=listener.address().port;await new Promise(r=>listener.close(r));
  await promisify(execFile)(exe('initdb'),['-D',join(directory,'data'),'-U','postgres','--auth=trust','--no-locale','--encoding=UTF8']);
  await ctl(['-D',join(directory,'data'),'-l',join(directory,'server.log'),'-o',`-h 127.0.0.1 -p ${activePort} -k ${directory}`,'-w','start']);
  pool=makePool({host:'127.0.0.1',port:activePort,username:'postgres',database:'postgres',max:4});
  await sql(`CREATE ROLE anon NOLOGIN;CREATE ROLE authenticated NOLOGIN;CREATE ROLE service_role NOLOGIN BYPASSRLS;
    CREATE SCHEMA auth;CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    CREATE TABLE public.characters(id uuid PRIMARY KEY,user_id uuid NOT NULL,name text NOT NULL,level integer NOT NULL DEFAULT 6,
      cha integer NOT NULL DEFAULT 14,hp integer NOT NULL DEFAULT 100,current_node_id uuid,deleted_at timestamptz);
    CREATE TABLE public.parties(id uuid PRIMARY KEY);
    CREATE TABLE public.creatures(id uuid PRIMARY KEY,name text NOT NULL,level integer NOT NULL,rarity text NOT NULL DEFAULT 'regular');
    CREATE TABLE public.node_encounter(id uuid PRIMARY KEY,node_id uuid NOT NULL,test_arena_id uuid);
    CREATE TABLE public.node_participation(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),encounter_id uuid NOT NULL REFERENCES public.node_encounter(id),
      creature_id uuid NOT NULL REFERENCES public.creatures(id),spawn_seq integer NOT NULL,character_id uuid NOT NULL REFERENCES public.characters(id),
      party_id_at_qualification uuid REFERENCES public.parties(id),qualification text NOT NULL);
    CREATE TABLE public.node_reward_claim(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),character_id uuid NOT NULL REFERENCES public.characters(id),
      encounter_id uuid REFERENCES public.node_encounter(id),creature_id uuid NOT NULL REFERENCES public.creatures(id),spawn_seq integer NOT NULL,
      xp_awarded integer NOT NULL DEFAULT 0,gold_awarded integer NOT NULL DEFAULT 0,is_killer boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT clock_timestamp(),UNIQUE(creature_id,spawn_seq,character_id));
    CREATE TABLE public.node_tick_batch(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),encounter_id uuid NOT NULL,tick integer NOT NULL,
      events jsonb NOT NULL DEFAULT '[]'::jsonb,created_at timestamptz NOT NULL DEFAULT clock_timestamp());
    CREATE TABLE public.character_materials(character_id uuid);CREATE TABLE public.character_inventory(character_id uuid);
    CREATE TABLE public.character_class_bonds(character_id uuid);CREATE TABLE public.character_visited_nodes(character_id uuid);
    CREATE TABLE public.character_lifecycle_receipt(character_id uuid NOT NULL,operation text NOT NULL,actor_id uuid NOT NULL,
      reason text,result jsonb NOT NULL,purge_transaction xid8 NOT NULL);
    CREATE FUNCTION public.character_lifecycle_child_fence() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public,pg_temp AS $$
    DECLARE data jsonb;col text;subject uuid;deleted timestamptz;BEGIN
      FOR data IN SELECT x FROM unnest(ARRAY[CASE WHEN TG_OP<>'INSERT' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP<>'DELETE' THEN to_jsonb(NEW) ELSE NULL END])x WHERE x IS NOT NULL LOOP
        FOREACH col IN ARRAY TG_ARGV LOOP subject:=(data->>col)::uuid;IF subject IS NOT NULL THEN
          SELECT deleted_at INTO deleted FROM public.characters WHERE id=subject FOR KEY SHARE;
          IF FOUND AND deleted IS NOT NULL AND NOT(TG_OP IN('UPDATE','DELETE') AND EXISTS(
            SELECT 1 FROM public.character_lifecycle_receipt r WHERE r.character_id=subject AND r.operation='purge'
              AND r.actor_id=auth.uid() AND r.reason IS NOT NULL AND r.result->>'kind'='purged'
              AND r.purge_transaction=pg_current_xact_id())) THEN RAISE EXCEPTION 'character_soft_deleted';END IF;
        END IF;END LOOP;END LOOP;RETURN CASE WHEN TG_OP='DELETE' THEN OLD ELSE NEW END;END $$;
    CREATE FUNCTION public.character_lifecycle_purge_internal(_character uuid) RETURNS void LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=pg_catalog,public,pg_temp AS $$
    DECLARE table_name text;child record;col record;remains boolean;owned text[]:=ARRAY['character_materials','character_inventory','character_class_bonds','character_visited_nodes','node_reward_claim','node_participation'];
    BEGIN
      IF false THEN
        PERFORM 1 WHERE CASE
          WHEN child.relname=ANY(owned) OR child.relname IN ('character_creation_origin','issue_reports') THEN col.attname='character_id'
          ELSE false END;
        PERFORM 1 WHERE EXISTS(WITH allowed(child,parent,columns,action) AS (VALUES
          ('character_stance_request','node_intent','intent_id','n'),
          ('combat2_departure_request','node_fighter','fighter_id','n')) SELECT 1 FROM allowed);
      END IF;
      FOREACH table_name IN ARRAY owned LOOP EXECUTE format('DELETE FROM public.%I WHERE character_id=$1',table_name) USING _character;END LOOP;
      FOREACH table_name IN ARRAY owned LOOP EXECUTE format('SELECT EXISTS(SELECT 1 FROM public.%I WHERE character_id=$1)',table_name) INTO remains USING _character;END LOOP;
      DELETE FROM public.node_reward_claim WHERE character_id=_character;DELETE FROM public.characters WHERE id=_character;
    END $$;`);
  await sql(progression);await sql(lifecycle);
});
after(async()=>{await pool?.end();if(directory){await ctl(['-D',join(directory,'data'),'-m','immediate','-w','stop']);await rm(directory,{recursive:true,force:true});}});
beforeEach(async()=>{
  await sql(`TRUNCATE public.character_lifecycle_receipt,public.character_player_bond_awards,public.player_bond_reward_snapshots,
    public.character_player_bonds,public.node_tick_batch,public.node_reward_claim,public.node_participation,
    public.node_encounter,public.creatures,public.characters,public.parties CASCADE;
    INSERT INTO public.parties(id) VALUES('${PARTY}');INSERT INTO public.characters(id,user_id,name,current_node_id) VALUES
      ('${A}','${USER_A}','Aster','${NODE}'),('${B}','${USER_B}','Bryn','${NODE}'),('${C}','${USER_C}','Ciri','${NODE}');
    INSERT INTO public.creatures(id,name,level) VALUES('${CREATURE}','Wolf',2);INSERT INTO public.node_encounter(id,node_id) VALUES('${ENCOUNTER}','${NODE}');
    INSERT INTO public.node_participation(encounter_id,creature_id,spawn_seq,character_id,party_id_at_qualification,qualification) VALUES
      ('${ENCOUNTER}','${CREATURE}',1,'${A}','${PARTY}','qualified'),('${ENCOUNTER}','${CREATURE}',1,'${B}','${PARTY}','qualified');
    INSERT INTO public.node_reward_claim(character_id,encounter_id,creature_id,spawn_seq) VALUES
      ('${A}','${ENCOUNTER}','${CREATURE}',1),('${B}','${ENCOUNTER}','${CREATURE}',1);`);
});

test('soft deletion hides and fences pairs without erasing them; restoration revives access',async()=>{
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bonds`)).rows[0].n,1);
  await sql(`UPDATE public.characters SET deleted_at=clock_timestamp() WHERE id=$1`,[A]);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bonds`)).rows[0].n,1);
  for(const user of [USER_A,USER_B]){
    const rows=await asRole('authenticated',user,(client)=>client.query(`SELECT * FROM public.character_player_bonds`));
    assert.deepEqual(rows.rows,[]);
  }
  await assert.rejects(sql(`INSERT INTO public.character_player_bonds(character_a_id,character_b_id)
    VALUES(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid))`,[A,C]),/character_soft_deleted/);
  await sql(`UPDATE public.characters SET deleted_at=NULL WHERE id=$1`,[A]);
  const restored=await asRole('authenticated',USER_B,(client)=>client.query(`SELECT progress::text FROM public.character_player_bonds`));
  assert.equal(restored.rows.length,1);
});

test('authorized final purge removes pair, award and snapshots through the patched owned order',async()=>{
  await sql(`UPDATE public.characters SET deleted_at=clock_timestamp() WHERE id=$1`,[A]);
  const client=await pool.connect();
  try{
    await client.query('BEGIN');await client.query(`SELECT set_config('request.jwt.claim.sub',$1,true)`,[USER_A]);
    await client.query(`INSERT INTO public.character_lifecycle_receipt(character_id,operation,actor_id,reason,result,purge_transaction)
      VALUES($1,'purge',$2,'final cleanup','{"kind":"purged"}'::jsonb,pg_current_xact_id())`,[A,USER_A]);
    await client.query(`SELECT public.character_lifecycle_purge_internal($1)`,[A]);await client.query('COMMIT');
  }finally{await client.query('ROLLBACK').catch(()=>{});client.release();}
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bonds`)).rows[0].n,0);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bond_awards`)).rows[0].n,0);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.player_bond_reward_snapshots WHERE character_id=$1`,[A])).rows[0].n,0);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.characters WHERE id=$1`,[A])).rows[0].n,0);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.characters WHERE id=$1`,[B])).rows[0].n,1);
  const source=await sql(`SELECT prosrc FROM pg_proc WHERE oid='public.character_lifecycle_purge_internal(uuid)'::regprocedure`);
  assert.match(source.rows[0].prosrc,/character_player_bond_awards.*character_a_id,character_b_id/s);
  assert.match(source.rows[0].prosrc,/player_bond_reward_snapshots.*node_reward_claim/s);
});
