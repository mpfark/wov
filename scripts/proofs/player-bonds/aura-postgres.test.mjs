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
const exe = (name) => join(resolve(process.argv[2]), name + (process.platform === 'win32' ? '.exe' : ''));
await access(exe('initdb'));
const progression = await readFile(new URL('../../../docs/operations/player-bonds-v1.sql', import.meta.url), 'utf8');
const aura = await readFile(new URL('../../../docs/operations/player-bonds-aura-v1.sql', import.meta.url), 'utf8');
const resources = await readFile(new URL('../../../docs/operations/player-bonds-resources-v1.sql', import.meta.url), 'utf8');
const presentation = await readFile(new URL('../../../docs/operations/player-bonds-ui-v1.sql', import.meta.url), 'utf8');
let directory;
let activePort;
let pool;
const ctl = (args) => new Promise((resolve, reject) => {
  const child = execFile(exe('pg_ctl'), args, { stdio: 'ignore' });
  child.once('error', reject);
  child.once('exit', (code) => code === 0 ? resolve() : reject(Error(`pg_ctl ${code}`)));
});
function makePool(options) {
  const client = postgres({ ...options, onnotice: () => {} });
  return {
    query: async (text, values = []) => ({ rows: [...await client.unsafe(text, values)] }),
    connect: async () => {
      const reserved = await client.reserve();
      return { query: async (text, values = []) => ({ rows: [...await reserved.unsafe(text, values)] }), release: () => reserved.release() };
    },
    end: () => client.end({ timeout: 1 }),
  };
}
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const A=id(101),B=id(102),C=id(103),D=id(104),R=id(105);
const USER_A=id(201),USER_B=id(202),USER_C=id(203),USER_D=id(204),USER_R=id(205);
const PARTY=id(301),OTHER_PARTY=id(302),NODE=id(701),OTHER_NODE=id(702),ENCOUNTER=id(401),CREATURE=id(501);
async function sql(text, values=[]) { return pool.query(text,values); }
async function asRole(role,user,work,commit=false) {
  const client=await pool.connect();
  try {
    await client.query('BEGIN'); await client.query(`SET LOCAL ROLE ${role}`);
    await client.query(`SELECT set_config('request.jwt.claim.sub',$1,true)`,[user]);
    const result=await work(client);
    await client.query(commit?'COMMIT':'ROLLBACK');
    return result;
  } finally { await client.query('ROLLBACK').catch(()=>{}); client.release(); }
}

before(async()=>{
  directory=await mkdtemp(join(tmpdir(),'player-bonds-aura-proof-'));
  const listener=net.createServer(); await new Promise(r=>listener.listen(0,'127.0.0.1',r));
  activePort=listener.address().port; await new Promise(r=>listener.close(r));
  await promisify(execFile)(exe('initdb'),['-D',join(directory,'data'),'-U','postgres','--auth=trust','--no-locale','--encoding=UTF8']);
  await ctl(['-D',join(directory,'data'),'-l',join(directory,'server.log'),'-o',`-h 127.0.0.1 -p ${activePort} -k ${directory}`,'-w','start']);
  pool=makePool({host:'127.0.0.1',port:activePort,username:'postgres',database:'postgres',max:4});
  await sql(`CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
    CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    CREATE TABLE public.characters(id uuid PRIMARY KEY,user_id uuid NOT NULL,name text NOT NULL,level integer NOT NULL DEFAULT 6,
      class text NOT NULL DEFAULT 'warrior',cha integer NOT NULL DEFAULT 14,con integer NOT NULL DEFAULT 12,
      int integer NOT NULL DEFAULT 10,wis integer NOT NULL DEFAULT 10,dex integer NOT NULL DEFAULT 10,
      hp integer NOT NULL DEFAULT 100,cp integer NOT NULL DEFAULT 50,mp integer NOT NULL DEFAULT 150,
      max_hp integer NOT NULL DEFAULT 100,max_cp integer NOT NULL DEFAULT 50,max_mp integer NOT NULL DEFAULT 150,
      current_node_id uuid,deleted_at timestamptz);
    CREATE TABLE public.nodes(id uuid PRIMARY KEY,is_inn boolean NOT NULL DEFAULT false);
    CREATE TABLE public.parties(id uuid PRIMARY KEY);
    CREATE TABLE public.party_members(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),party_id uuid NOT NULL REFERENCES public.parties(id),
      character_id uuid NOT NULL REFERENCES public.characters(id),status text NOT NULL);
    CREATE TABLE public.combat2_player_presence(character_id uuid PRIMARY KEY REFERENCES public.characters(id),user_id uuid NOT NULL,seen_at timestamptz NOT NULL);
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
    CREATE FUNCTION public.owns_character(_character uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
      SELECT EXISTS(SELECT 1 FROM public.characters WHERE id=_character AND user_id=auth.uid() AND deleted_at IS NULL);
    $$;
    CREATE FUNCTION public.combat2_presence_heartbeat(_character_id uuid) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public AS $$
    BEGIN INSERT INTO public.combat2_player_presence(character_id,user_id,seen_at) VALUES(_character_id,auth.uid(),clock_timestamp())
      ON CONFLICT(character_id) DO UPDATE SET user_id=EXCLUDED.user_id,seen_at=clock_timestamp();
      RETURN jsonb_build_object('ok',true,'kind','present'); END $$;
    CREATE FUNCTION public.combat2_session_access(_character_id uuid,_node_id uuid) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public AS $$
    BEGIN INSERT INTO public.combat2_player_presence(character_id,user_id,seen_at) VALUES(_character_id,auth.uid(),clock_timestamp())
      ON CONFLICT(character_id) DO UPDATE SET user_id=EXCLUDED.user_id,seen_at=clock_timestamp();
      RETURN jsonb_build_object('ok',true,'kind','allowed'); END $$;
    CREATE FUNCTION public.node_tick_claim_without_canary_gate(_node_id uuid,_lease_ms integer) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public AS $$
    DECLARE e public.node_encounter%ROWTYPE; v_snapshot jsonb; BEGIN SELECT * INTO e FROM public.node_encounter WHERE node_id=_node_id LIMIT 1;
      v_snapshot:=jsonb_build_object('encounter',jsonb_build_object('node_id',e.node_id),
    'pending_events','[]'::jsonb);
      RETURN jsonb_build_object('ok',true,'snapshot',v_snapshot); END $$;
    CREATE FUNCTION public.node_tick_commit_without_bounded_failure(_encounter_id uuid,_claim_token uuid,_candidate_tick integer,
      _expected_last_tick integer,_expected_state_version bigint,_intent_ids uuid[],_proposed jsonb) RETURNS jsonb
      LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public AS $$
    DECLARE e public.node_encounter%ROWTYPE; BEGIN SELECT * INTO e FROM public.node_encounter WHERE id=_encounter_id;
      -- A stale repair, transfer, delete, equip/unequip, break, or fighter entry
      RETURN jsonb_build_object('ok',true,'kind','committed'); END $$;
    CREATE FUNCTION public.sync_character_resources(p_character_id uuid) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public AS $$
    DECLARE c public.characters%ROWTYPE;new_max_hp integer:=100;new_max_cp integer:=50;new_max_mp integer:=150;
      new_hp integer; new_cp integer; new_mp integer; base_hp integer;
    BEGIN SELECT * INTO c FROM public.characters WHERE id=p_character_id;
      new_hp := least(greatest(c.hp,0),new_max_hp);new_cp:=least(c.cp,new_max_cp);new_mp:=least(c.mp,new_max_mp);
      UPDATE public.characters SET max_hp=new_max_hp,max_cp=new_max_cp,max_mp=new_max_mp,hp=new_hp,cp=new_cp,mp=new_mp WHERE id=c.id;
      RETURN jsonb_build_object('hp',new_hp,'cp',new_cp,'mp',new_mp,'max_hp',new_max_hp,'max_cp',new_max_cp,'max_mp',new_max_mp);END $$;
    CREATE FUNCTION public.character_sync_derived_internal(_character uuid,_level_gained boolean,_was_alive boolean)
      RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public AS $$
    DECLARE c public.characters%ROWTYPE;
      mh integer; mc integer; mm integer; ph integer; pc integer; pm integer;
    BEGIN SELECT * INTO c FROM public.characters WHERE id=_character;mh:=100;mc:=50;mm:=150;
      ph:=CASE WHEN NOT _was_alive THEN 0 WHEN _level_gained THEN mh ELSE least(c.hp,mh) END;
      pc:=least(c.cp,mc);pm:=least(c.mp,mm);
      RETURN jsonb_build_object('hp',ph,'cp',pc,'mp',pm,'max_hp',mh,'max_cp',mc,'max_mp',mm);END $$;
    CREATE FUNCTION public.settle_out_of_combat_resources_without_character_stances(_now timestamptz)
      RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=public AS $$
    DECLARE c public.characters%ROWTYPE;bonus_con integer:=0;bonus_wis integer:=0;bonus_dex integer:=0;
      effective_con integer;effective_wis integer;effective_dex integer;con_mod integer;
      hp_cap integer:=100;cp_cap integer:=50;mp_cap integer:=150;hp_per_tick integer;cp_per_tick integer;mp_per_tick integer;
      inn_bonus integer;
    BEGIN SELECT * INTO c FROM public.characters WHERE name='Rook';
      effective_con := c.con + bonus_con;
      effective_wis := c.wis + bonus_wis;
      effective_dex := c.dex + bonus_dex;
      con_mod:=greatest(floor((effective_con-10)/2.0)::integer,0);
      hp_per_tick:=2+floor(sqrt(greatest(effective_con-10,0)))::integer;
      cp_per_tick:=2+floor(sqrt(greatest(effective_wis-10,0)))::integer;
      mp_per_tick:=round((5+0.25*con_mod)*0.67)::integer;
      SELECT CASE WHEN n.is_inn THEN 10 ELSE 0 END INTO inn_bonus FROM public.nodes n WHERE n.id=c.current_node_id;
      RETURN jsonb_build_object('max_hp',hp_cap,'max_cp',cp_cap,'max_mp',mp_cap,'hp_regen',hp_per_tick,
        'cp_regen',cp_per_tick,'mp_regen',mp_per_tick,'inn',inn_bonus);END $$;
    GRANT EXECUTE ON FUNCTION public.combat2_presence_heartbeat(uuid),public.combat2_session_access(uuid,uuid) TO authenticated,service_role;
    GRANT EXECUTE ON FUNCTION public.node_tick_claim_without_canary_gate(uuid,integer),
      public.node_tick_commit_without_bounded_failure(uuid,uuid,integer,integer,bigint,uuid[],jsonb) TO service_role;`);
  await sql(progression); await sql(aura); await sql(resources); await sql(presentation);
});
after(async()=>{ await pool?.end(); if(directory){await ctl(['-D',join(directory,'data'),'-m','immediate','-w','stop']); await rm(directory,{recursive:true,force:true});} });
beforeEach(async()=>{
  await sql(`TRUNCATE public.character_player_bond_awards,public.player_bond_reward_snapshots,public.character_player_bonds,
    public.node_tick_batch,public.node_reward_claim,public.node_participation,public.combat2_player_presence,
    public.party_members,public.node_encounter,public.creatures,public.characters,public.parties,public.nodes CASCADE;
    INSERT INTO public.parties(id) VALUES('${PARTY}'),('${OTHER_PARTY}');
    INSERT INTO public.nodes(id) VALUES('${NODE}'),('${OTHER_NODE}');
    INSERT INTO public.characters(id,user_id,name,current_node_id) VALUES
      ('${A}','${USER_A}','Aster','${NODE}'),('${B}','${USER_B}','Bryn','${NODE}'),
      ('${C}','${USER_C}','Ciri','${NODE}'),('${D}','${USER_D}','Dain','${NODE}'),('${R}','${USER_R}','Rook','${NODE}');
    INSERT INTO public.party_members(party_id,character_id,status) SELECT '${PARTY}',id,'accepted' FROM public.characters;
    INSERT INTO public.character_player_bonds(character_a_id,character_b_id,progress) VALUES
      (least('${A}'::uuid,'${B}'::uuid),greatest('${A}'::uuid,'${B}'::uuid),70),
      (least('${C}'::uuid,'${D}'::uuid),greatest('${C}'::uuid,'${D}'::uuid),300);
    INSERT INTO public.combat2_player_presence(character_id,user_id,seen_at)
      SELECT id,user_id,clock_timestamp() FROM public.characters WHERE id<>'${R}';
    INSERT INTO public.creatures(id,name,level) VALUES('${CREATURE}','Wolf',2);
    INSERT INTO public.node_encounter(id,node_id) VALUES('${ENCOUNTER}','${NODE}');`);
});
async function auraLevel(character=R,node=NODE,at='clock_timestamp()') {
  const result=await sql(`SELECT public.player_bond_aura_level($1,$2,${at}) AS level`,[character,node]); return result.rows[0].level;
}
async function projection(at='clock_timestamp()') {
  return (await sql(`SELECT public.player_bond_claim_projection($1,${at}) AS value`,[NODE])).rows[0].value;
}

test('strongest active pair benefits an unbonded same-node party recipient without stacking',async()=>{
  assert.equal(await auraLevel(),5);
  const rows=await projection();
  assert.equal(rows.length,2);
  assert.deepEqual(rows.map(row=>row.level).sort((a,b)=>a-b),[3,5]);
  assert.ok(rows.every(row=>row.different_accounts && row.a_online && row.b_online && row.a_alive && row.b_alive));
  assert.equal(Object.hasOwn(rows[0],'account_id'),false);
});

test('29 seconds is online and exactly 30 seconds expires; logout ends eligibility immediately',async()=>{
  const instant=`'2026-01-01T00:00:00Z'::timestamptz`;
  await sql(`UPDATE public.combat2_player_presence SET seen_at='2026-01-01T00:00:00Z'::timestamptz-interval '29 seconds' WHERE character_id IN ($1,$2)`,[A,B]);
  await sql(`UPDATE public.combat2_player_presence SET seen_at='2026-01-01T00:00:00Z'::timestamptz-interval '10 seconds' WHERE character_id IN ($1,$2)`,[C,D]);
  assert.equal(await auraLevel(R,NODE,instant),5);
  await sql(`UPDATE public.combat2_player_presence SET seen_at='2026-01-01T00:00:00Z'::timestamptz-interval '30 seconds'`);
  assert.equal(await auraLevel(R,NODE,instant),0);
  await sql(`UPDATE public.combat2_player_presence SET seen_at=clock_timestamp(),logged_out_at=clock_timestamp() WHERE character_id=$1`,[A]);
  assert.equal((await projection()).find(row=>row.character_a_id===A||row.character_b_id===A).a_online,false);
});

test('strongest aura falls back when its provider dies and ends when party or node conditions break',async()=>{
  await sql(`UPDATE public.characters SET hp=0 WHERE id=$1`,[C]); assert.equal(await auraLevel(),3);
  await sql(`UPDATE public.party_members SET party_id=$1 WHERE character_id=$2`,[OTHER_PARTY,B]); assert.equal(await auraLevel(),0);
  await sql(`UPDATE public.party_members SET party_id=$1 WHERE character_id=$2`,[PARTY,B]);
  await sql(`UPDATE public.characters SET current_node_id=$1 WHERE id IN ($2,$3)`,[OTHER_NODE,C,D]); assert.equal(await auraLevel(),3);
  await sql(`UPDATE public.characters SET current_node_id=$1 WHERE id IN ($2,$3)`,[OTHER_NODE,A,B]); assert.equal(await auraLevel(),0);
});

test('same-account and soft-deleted pairs cannot provide an aura',async()=>{
  await sql(`UPDATE public.characters SET user_id=$1 WHERE id=$2`,[USER_A,B]);
  assert.equal((await projection()).find(row=>row.character_a_id===A||row.character_b_id===A).different_accounts,false);
  assert.equal(await auraLevel(),5);
  await sql(`UPDATE public.characters SET deleted_at=clock_timestamp() WHERE id IN ($1,$2)`,[C,D]);
  assert.equal(await auraLevel(),0);
});

test('owner logout marks presence and a later heartbeat clears only that marker',async()=>{
  const denied=await asRole('authenticated',USER_B,(client)=>client.query(`SELECT public.combat2_presence_logout($1) AS value`,[A]));
  assert.equal(denied.rows[0].value.kind,'not_authorized');
  const own=await asRole('authenticated',USER_A,(client)=>client.query(`SELECT public.combat2_presence_logout($1) AS value`,[A]),true);
  assert.equal(own.rows[0].value.kind,'signed_out');
  assert.equal((await sql(`SELECT logged_out_at IS NOT NULL AS marked FROM public.combat2_player_presence WHERE character_id=$1`,[A])).rows[0].marked,true);
  await asRole('authenticated',USER_A,(client)=>client.query(`SELECT public.combat2_presence_heartbeat($1)`,[A]),true);
  assert.equal((await sql(`SELECT logged_out_at IS NULL AS active FROM public.combat2_player_presence WHERE character_id=$1`,[A])).rows[0].active,true);
});

test('claim patch includes the deterministic Bond projection',async()=>{
  const result=await sql(`SELECT public.node_tick_claim_without_canary_gate($1,5000) AS value`,[NODE]);
  assert.equal(result.rows[0].value.snapshot.player_bonds.length,2);
  assert.deepEqual(result.rows[0].value.snapshot.player_bonds,await projection());
});

test('commit accepts an unchanged fence and rejects party, presence or progression drift before mutation',async()=>{
  const fence=await projection();
  const call=async()=>sql(`SELECT public.node_tick_commit_without_bounded_failure($1,gen_random_uuid(),1,0,1,'{}'::uuid[],jsonb_build_object('player_bond_fence',$2::jsonb)) AS value`,[ENCOUNTER,fence]);
  assert.equal((await call()).rows[0].value.kind,'committed');
  await sql(`UPDATE public.party_members SET status='pending' WHERE character_id=$1`,[A]);
  assert.equal((await call()).rows[0].value.kind,'stale_player_bonds');
  await sql(`UPDATE public.party_members SET status='accepted' WHERE character_id=$1`,[A]);
  await sql(`UPDATE public.character_player_bonds SET progress=progress+300 WHERE character_a_id=least($1::uuid,$2::uuid) AND character_b_id=greatest($1::uuid,$2::uuid)`,[C,D]);
  assert.equal((await call()).rows[0].value.kind,'stale_player_bonds');
});

test('ordinary sync adds the recipient aura to caps without granting current HP, CP or MP',async()=>{
  await sql('UPDATE public.combat2_player_presence SET seen_at=clock_timestamp() WHERE character_id IN ($1,$2)',[C,D]);
  const result=await sql('SELECT public.sync_character_resources($1) r',[R]);
  assert.equal(result.rows[0].r.max_hp,105);assert.equal(result.rows[0].r.max_cp,55);assert.equal(result.rows[0].r.max_mp,175);
  assert.equal(result.rows[0].r.hp,100);assert.equal(result.rows[0].r.cp,50);assert.equal(result.rows[0].r.mp,150);
  await sql('UPDATE public.characters SET hp=200,cp=200,mp=200 WHERE id=$1',[R]);
  await sql('UPDATE public.combat2_player_presence SET logged_out_at=clock_timestamp()');
  const offline=await sql('SELECT public.sync_character_resources($1) r',[R]);
  assert.equal(offline.rows[0].r.max_hp,100);assert.equal(offline.rows[0].r.hp,100);
  assert.equal(offline.rows[0].r.max_cp,50);assert.equal(offline.rows[0].r.cp,50);assert.equal(offline.rows[0].r.max_mp,150);assert.equal(offline.rows[0].r.mp,150);
});

test('derived synchronization preserves existing level-up policy while including the aura cap',async()=>{
  await sql('UPDATE public.combat2_player_presence SET seen_at=clock_timestamp() WHERE character_id IN ($1,$2)',[C,D]);
  const normal=await sql('SELECT public.character_sync_derived_internal($1,false,true) r',[R]);
  assert.equal(normal.rows[0].r.max_hp,105);assert.equal(normal.rows[0].r.max_cp,55);assert.equal(normal.rows[0].r.max_mp,175);assert.equal(normal.rows[0].r.hp,100);
  const level=await sql('SELECT public.character_sync_derived_internal($1,true,true) r',[R]);
  assert.equal(level.rows[0].r.hp,105);
});

test('out-of-combat settlement includes aura in caps and WIS/CON regeneration',async()=>{
  await sql('UPDATE public.combat2_player_presence SET seen_at=clock_timestamp() WHERE character_id IN ($1,$2)',[C,D]);
  const result=await sql('SELECT public.settle_out_of_combat_resources_without_character_stances(clock_timestamp()) r');
  assert.equal(result.rows[0].r.max_hp,105);assert.equal(result.rows[0].r.max_cp,55);assert.equal(result.rows[0].r.max_mp,175);
  assert.equal(result.rows[0].r.hp_regen,4);assert.equal(result.rows[0].r.cp_regen,4);
});

test('owner-only presentation returns personal Bonds and the party-wide aura without account identifiers',async()=>{
  await sql('UPDATE public.combat2_player_presence SET seen_at=clock_timestamp(),logged_out_at=NULL');
  const recipient=await asRole('authenticated',USER_R,(client)=>client.query('SELECT public.player_bond_state($1) AS value',[R]),true);
  assert.equal(recipient.rows[0].value.auraLevel,5);assert.deepEqual(recipient.rows[0].value.bonds,[]);
  assert.deepEqual(recipient.rows[0].value.auraProviderNames,['Ciri','Dain']);
  const provider=await asRole('authenticated',USER_C,(client)=>client.query('SELECT public.player_bond_state($1) AS value',[C]),true);
  assert.equal(provider.rows[0].value.auraLevel,5);assert.equal(provider.rows[0].value.bonds.length,1);
  assert.equal(provider.rows[0].value.bonds[0].partnerCharacterId,D);assert.equal(provider.rows[0].value.bonds[0].level,5);
  assert.equal(provider.rows[0].value.bonds[0].eligible,true);
  assert.equal(Object.hasOwn(provider.rows[0].value,'accountId'),false);
  await assert.rejects(asRole('authenticated',USER_B,(client)=>client.query('SELECT public.player_bond_state($1)',[C])),/Not authorized/);
  await assert.rejects(asRole('service_role',USER_A,(client)=>client.query('SELECT public.player_bond_state($1)',[C])),/permission denied/);
});

test('private projections and owner-only logout enforce function ACLs',async()=>{
  await assert.rejects(asRole('authenticated',USER_A,(client)=>client.query(`SELECT public.player_bond_claim_projection($1,clock_timestamp())`,[NODE])),/permission denied/);
  await assert.rejects(asRole('authenticated',USER_A,(client)=>client.query(`SELECT public.player_bond_aura_level($1,$2,clock_timestamp())`,[R,NODE])),/permission denied/);
  await assert.rejects(asRole('anon',USER_A,(client)=>client.query(`SELECT public.combat2_presence_logout($1)`,[A])),/permission denied/);
});
