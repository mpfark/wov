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
const candidate = await readFile(new URL('../../../docs/operations/player-bonds-v1.sql', import.meta.url), 'utf8');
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
  const query = async (text, values = []) => ({ rows: [...await client.unsafe(text, values)] });
  return {
    query,
    connect: async () => {
      const reserved = await client.reserve();
      return {
        query: async (text, values = []) => ({ rows: [...await reserved.unsafe(text, values)] }),
        release: () => reserved.release(),
      };
    },
    end: () => client.end({ timeout: 1 }),
  };
}

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const A = id(101), B = id(102), C = id(103), D = id(104);
const USER_A = id(201), USER_B = id(202), USER_C = id(203), USER_D = id(204);
const PARTY = id(301), OTHER_PARTY = id(302);
const ENCOUNTER = id(401), OTHER_ENCOUNTER = id(402), ARENA_ENCOUNTER = id(403);
const CREATURE = id(501), OTHER_CREATURE = id(502);
const ARENA = id(601);

async function sql(text, values = []) {
  return pool.query(text, values);
}

async function asRole(role, user, work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL ROLE ${role}`);
    await client.query(`SELECT set_config('request.jwt.claim.sub', $1, true)`, [user]);
    return await work(client);
  } finally {
    await client.query('ROLLBACK').catch(() => {});
    client.release();
  }
}

before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'player-bonds-proof-'));
  const listener = net.createServer();
  await new Promise((resolveListen) => listener.listen(0, '127.0.0.1', resolveListen));
  const port = listener.address().port;
  activePort = port;
  await new Promise((resolveClose) => listener.close(resolveClose));
  await promisify(execFile)(exe('initdb'), ['-D', join(directory, 'data'), '-U', 'postgres', '--auth=trust', '--no-locale', '--encoding=UTF8']);
  await ctl(['-D', join(directory, 'data'), '-l', join(directory, 'server.log'), '-o', `-h 127.0.0.1 -p ${port} -k ${directory}`, '-w', 'start']);
  pool = makePool({ host: '127.0.0.1', port, username: 'postgres', database: 'postgres', max: 4 });
  await sql(`CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
      SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    CREATE TABLE public.characters (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
      name text NOT NULL, level integer NOT NULL, cha integer NOT NULL, hp integer NOT NULL DEFAULT 100,
      current_party_id uuid, deleted_at timestamptz);
    CREATE TABLE public.parties (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
    CREATE TABLE public.creatures (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL,
      level integer NOT NULL, rarity text NOT NULL DEFAULT 'regular');
    CREATE TABLE public.node_encounter (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), node_id uuid NOT NULL,
      test_arena_id uuid);
    CREATE TABLE public.node_participation (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      encounter_id uuid NOT NULL REFERENCES public.node_encounter(id), creature_id uuid NOT NULL REFERENCES public.creatures(id),
      spawn_seq integer NOT NULL, character_id uuid NOT NULL REFERENCES public.characters(id),
      party_id_at_qualification uuid REFERENCES public.parties(id), qualification text NOT NULL,
      UNIQUE (encounter_id, creature_id, spawn_seq, character_id));
    CREATE TABLE public.node_reward_claim (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      character_id uuid NOT NULL REFERENCES public.characters(id), encounter_id uuid REFERENCES public.node_encounter(id),
      creature_id uuid NOT NULL REFERENCES public.creatures(id), spawn_seq integer NOT NULL,
      xp_awarded integer NOT NULL DEFAULT 0, gold_awarded integer NOT NULL DEFAULT 0,
      is_killer boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
      UNIQUE (creature_id, spawn_seq, character_id));
    CREATE TABLE public.node_tick_batch (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), encounter_id uuid NOT NULL,
      tick integer NOT NULL, events jsonb NOT NULL DEFAULT '[]'::jsonb, created_at timestamptz NOT NULL DEFAULT clock_timestamp());
    GRANT SELECT ON public.characters TO authenticated;`);
  await sql(candidate);
});

after(async () => {
  await pool?.end();
  if (directory) {
    await ctl(['-D', join(directory, 'data'), '-m', 'immediate', '-w', 'stop']);
    await rm(directory, { recursive: true, force: true });
  }
});

beforeEach(async () => {
  await sql(`TRUNCATE public.character_player_bond_awards, public.player_bond_reward_snapshots,
    public.character_player_bonds, public.node_tick_batch, public.node_reward_claim,
    public.node_participation, public.node_encounter, public.creatures, public.characters, public.parties CASCADE;
    INSERT INTO public.parties(id) VALUES ('${PARTY}'), ('${OTHER_PARTY}');
    INSERT INTO public.characters(id,user_id,name,level,cha,current_party_id) VALUES
      ('${A}','${USER_A}','Aster',6,14,'${PARTY}'), ('${B}','${USER_B}','Bryn',6,14,'${PARTY}'),
      ('${C}','${USER_C}','Ciri',6,14,'${PARTY}'), ('${D}','${USER_D}','Dain',6,14,'${PARTY}');
    INSERT INTO public.creatures(id,name,level) VALUES ('${CREATURE}','Wolf',2), ('${OTHER_CREATURE}','Bear',2);
    INSERT INTO public.node_encounter(id,node_id) VALUES ('${ENCOUNTER}','${id(701)}'), ('${OTHER_ENCOUNTER}','${id(701)}');`);
});

async function qualify(character, { encounter = ENCOUNTER, creature = CREATURE, spawn = 1, party = PARTY, qualification = 'qualified' } = {}) {
  await sql(`INSERT INTO public.node_participation(encounter_id,creature_id,spawn_seq,character_id,party_id_at_qualification,qualification)
    VALUES ($1,$2,$3,$4,$5,$6)`, [encounter, creature, spawn, character, party, qualification]);
}

async function claim(character, options = {}) {
  const { encounter = ENCOUNTER, creature = CREATURE, spawn = 1 } = options;
  const result = await sql(`INSERT INTO public.node_reward_claim(character_id,encounter_id,creature_id,spawn_seq)
    VALUES ($1,$2,$3,$4) RETURNING id`, [character, encounter, creature, spawn]);
  return result.rows[0].id;
}

async function sharedVictory({ first = A, second = B, spawn = 1, encounter = ENCOUNTER, creature = CREATURE, party = PARTY } = {}) {
  await qualify(first, { encounter, creature, spawn, party });
  await qualify(second, { encounter, creature, spawn, party });
  const firstClaim = await claim(first, { encounter, creature, spawn });
  const secondClaim = await claim(second, { encounter, creature, spawn });
  return { firstClaim, secondClaim };
}

async function pair(a = A, b = B) {
  const result = await sql(`SELECT progress::text, formed_at IS NOT NULL AS formed
    FROM public.character_player_bonds WHERE character_a_id=least($1::uuid,$2::uuid) AND character_b_id=greatest($1::uuid,$2::uuid)`, [a, b]);
  return result.rows[0];
}

test('SQL mirrors all thresholds and the canonical XP challenge bands', async () => {
  const levels = await sql(`SELECT public.player_bond_level(v) AS level FROM (VALUES
    (0::numeric),(9.999999999999999999::numeric),(10::numeric),(29.999::numeric),(30::numeric),
    (70::numeric),(150::numeric),(300::numeric),(600::numeric),(1200::numeric),(2500::numeric),(5000::numeric),(10000::numeric),(20000::numeric)) x(v)`);
  assert.deepEqual(levels.rows.map((row) => row.level), [0,0,1,1,2,3,4,5,6,7,8,9,10,10]);
  const penalties = await sql(`SELECT a,b,c,public.player_bond_xp_penalty(a,c)::text AS penalty FROM (VALUES
    (5,20,1),(6,20,2),(10,20,6),(11,20,7),(20,20,20),(42,20,38),(1,20,1),(20,20,1)) x(a,b,c)`);
  assert.deepEqual(penalties.rows.map((row) => Number(row.penalty)), [0.6,0.4,0.4,0.2,1,0.2,1,0.1]);
});

test('first qualifying shared victory forms one normalized pair; reversed claims give identical arithmetic', async () => {
  const { firstClaim, secondClaim } = await sharedVictory();
  assert.deepEqual(await pair(), { progress: '0.487500000000000000', formed: true });
  const awards = await sql(`SELECT challenge::text,lower_base_cha,cha_multiplier::text,points::text,level_before,level_after
    FROM public.character_player_bond_awards`);
  assert.deepEqual(awards.rows, [{ challenge:'0.400000000000000000', lower_base_cha:14,
    cha_multiplier:'1.218750000000000000', points:'0.487500000000000000', level_before:0, level_after:0 }]);
  const claims = await sql(`SELECT first_reward_claim_id,second_reward_claim_id FROM public.character_player_bond_awards`);
  assert.deepEqual(claims.rows, [{ first_reward_claim_id:firstClaim, second_reward_claim_id:secondClaim }]);
  await sharedVictory({ first:B, second:A, spawn:2 });
  assert.equal((await pair()).progress, '0.975000000000000000');
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bonds`)).rows[0].n, 1);
});

test('same-account characters cannot form or progress; a different-account pair still can', async () => {
  await sql(`UPDATE public.characters SET user_id=$1 WHERE id=$2`, [USER_A, B]);
  await sharedVictory();
  assert.equal(await pair(), undefined);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.player_bond_reward_snapshots`)).rows[0].n, 2);
  await sharedVictory({ second:C, spawn:2 });
  assert.equal((await pair(A,C)).progress, '0.487500000000000000');
});

test('qualification requires the same non-null historical party and exact encounter/spawn identity', async () => {
  await qualify(A); await qualify(B, { party:OTHER_PARTY }); await claim(A); await claim(B);
  assert.equal(await pair(), undefined);
  await sharedVictory({ spawn:2, party:OTHER_PARTY });
  await sql(`UPDATE public.node_participation SET party_id_at_qualification=NULL WHERE character_id=$1 AND spawn_seq=2`, [B]);
  assert.equal((await pair()).progress, '0.487500000000000000'); // immutable first snapshot is unaffected by later edits
  await qualify(C,{spawn:3}); await qualify(D,{spawn:3,qualification:'present'}); await claim(C,{spawn:3}); await claim(D,{spawn:3});
  assert.equal(await pair(C,D), undefined);
  await qualify(C,{spawn:4}); await qualify(D,{spawn:4,encounter:OTHER_ENCOUNTER});
  await claim(C,{spawn:4}); await claim(D,{spawn:4,encounter:OTHER_ENCOUNTER});
  assert.equal(await pair(C,D), undefined);
});

test('second claim uses the first claimant frozen level, CHA and party after later mutations', async () => {
  await qualify(A); await qualify(B);
  await claim(A);
  await sql(`UPDATE public.characters SET level=42,cha=100 WHERE id=$1`, [A]);
  await sql(`UPDATE public.node_participation SET party_id_at_qualification=$2 WHERE character_id=$1`, [A,OTHER_PARTY]);
  await claim(B);
  const result = await sql(`SELECT character_level,base_cha,party_id FROM public.player_bond_reward_snapshots WHERE character_id=$1`, [A]);
  assert.equal(result.rows[0].character_level, 6);
  assert.equal(result.rows[0].base_cha, 14);
  assert.equal(result.rows[0].party_id, PARTY);
  assert.equal((await pair()).progress, '0.487500000000000000');
});

test('rollback, later counterpart and retry award only after both accepted claims exist', async () => {
  await qualify(A); await qualify(B);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`INSERT INTO public.node_reward_claim(character_id,encounter_id,creature_id,spawn_seq) VALUES ($1,$2,$3,1)`, [A,ENCOUNTER,CREATURE]);
    await client.query('ROLLBACK');
  } finally { client.release(); }
  await claim(B);
  assert.equal(await pair(), undefined);
  await claim(A);
  assert.equal((await pair()).progress, '0.487500000000000000');
});

test('two physical connections racing their first claims produce one pair and one award without deadlock', async () => {
  await qualify(A); await qualify(B);
  const poolOptions = { host: '127.0.0.1', port: activePort, username: 'postgres', database: 'postgres', max: 1 };
  const first = makePool(poolOptions);
  const second = makePool(poolOptions);
  try {
    const results = await Promise.allSettled([
      first.query(`INSERT INTO public.node_reward_claim(character_id,encounter_id,creature_id,spawn_seq) VALUES ($1,$2,$3,1)`,[A,ENCOUNTER,CREATURE]),
      second.query(`INSERT INTO public.node_reward_claim(character_id,encounter_id,creature_id,spawn_seq) VALUES ($1,$2,$3,1)`,[B,ENCOUNTER,CREATURE])
    ]);
    assert.deepEqual(results.map((r) => r.status), ['fulfilled','fulfilled']);
  } finally { await first.end(); await second.end(); }
  assert.equal((await pair()).progress, '0.487500000000000000');
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bond_awards`)).rows[0].n, 1);
});

test('claim conflict and explicit internal replay do not duplicate snapshots, progress or messages', async () => {
  const { secondClaim } = await sharedVictory();
  await sql(`INSERT INTO public.node_reward_claim(id,character_id,encounter_id,creature_id,spawn_seq)
    VALUES ($1,$2,$3,$4,1) ON CONFLICT DO NOTHING`,[secondClaim,B,ENCOUNTER,CREATURE]);
  const replay = await sql(`SELECT public.player_bond_apply_reward_snapshot_internal($1) AS result`,[secondClaim]);
  assert.equal(replay.rows[0].result.kind, 'replayed');
  await sql(`INSERT INTO public.node_tick_batch(encounter_id,tick) VALUES ($1,1),($1,2)`,[ENCOUNTER]);
  assert.equal((await pair()).progress, '0.487500000000000000');
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bond_awards`)).rows[0].n, 1);
});

test('higher creatures give no bonus, the 10 percent floor earns nothing, and lower partner CHA controls speed', async () => {
  await sql(`UPDATE public.creatures SET level=20 WHERE id=$1`,[CREATURE]);
  await sql(`UPDATE public.characters SET cha=100 WHERE id=$1`,[A]);
  await sql(`UPDATE public.characters SET cha=0 WHERE id=$1`,[B]);
  await sharedVictory();
  assert.equal((await pair()).progress, '1.000000000000000000');
  await sql(`UPDATE public.characters SET level=20 WHERE id IN ($1,$2)`,[A,B]);
  await sql(`UPDATE public.creatures SET level=1 WHERE id=$1`,[CREATURE]);
  await sharedVictory({spawn:2});
  assert.equal((await pair()).progress, '1.000000000000000000');
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bond_awards`)).rows[0].n, 1);
});

test('fractional carry crosses every approved threshold with exact cumulative values', async () => {
  const thresholds = [10,30,70,150,300,600,1200,2500,5000,10000];
  for (let index = 0; index < thresholds.length; index += 1) {
    const threshold = thresholds[index];
    await qualify(A,{spawn:index+1}); await qualify(B,{spawn:index+1});
    await sql(`INSERT INTO public.character_player_bonds(character_a_id,character_b_id,progress)
      VALUES (least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),$3)
      ON CONFLICT (character_a_id,character_b_id) DO UPDATE SET progress=$3`,[A,B,String(threshold - 0.4875)]);
    await claim(A,{spawn:index+1}); await claim(B,{spawn:index+1});
    assert.equal((await pair()).progress, threshold.toFixed(18));
    const award = await sql(`SELECT level_before,level_after FROM public.character_player_bond_awards WHERE spawn_seq=$1`,[index+1]);
    assert.equal(award.rows[0].level_before, index);
    assert.equal(award.rows[0].level_after, index+1);
  }
  assert.equal((await sql(`SELECT public.player_bond_level(progress) AS level FROM public.character_player_bonds`)).rows[0].level,10);
});

test('Test Arena and ZZ creatures never form pairs; rarity adds no base progression', async () => {
  await sql(`INSERT INTO public.node_encounter(id,node_id,test_arena_id) VALUES ($1,$2,$3)`,[ARENA_ENCOUNTER,id(702),ARENA]);
  await sql(`UPDATE public.creatures SET name='ZZ_Debug Wolf' WHERE id=$1`,[OTHER_CREATURE]);
  await qualify(A,{encounter:ARENA_ENCOUNTER}); await qualify(B,{encounter:ARENA_ENCOUNTER});
  await claim(A,{encounter:ARENA_ENCOUNTER}); await claim(B,{encounter:ARENA_ENCOUNTER});
  assert.equal(await pair(),undefined);
  await sharedVictory({creature:OTHER_CREATURE,spawn:2});
  assert.equal(await pair(),undefined);
  await sharedVictory({spawn:3});
  await sql(`UPDATE public.creatures SET rarity='boss' WHERE id=$1`,[CREATURE]);
  await sharedVictory({spawn:4});
  assert.equal((await pair()).progress,'0.975000000000000000');
});

test('four qualified party members produce six pairs even after death or party departure', async () => {
  for (const character of [A,B,C,D]) await qualify(character);
  await sql(`UPDATE public.characters SET hp=0,current_party_id=NULL WHERE id IN ($1,$2)`,[A,B]);
  for (const character of [A,B,C,D]) await claim(character);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bonds`)).rows[0].n,6);
  const progress = await sql(`SELECT DISTINCT progress::text FROM public.character_player_bonds`);
  assert.deepEqual(progress.rows,[{progress:'0.487500000000000000'}]);
});

test('only newly crossed levels publish two recipient events in the same batch; replay adds nothing', async () => {
  await sql(`INSERT INTO public.character_player_bonds(character_a_id,character_b_id,progress) VALUES ($1,$2,9.5125)`,[A,B]);
  await sharedVictory();
  await sql(`INSERT INTO public.node_tick_batch(encounter_id,tick) VALUES ($1,1)`,[ENCOUNTER]);
  const batch = await sql(`SELECT events FROM public.node_tick_batch`);
  assert.equal(batch.rows[0].events.length,2);
  assert.deepEqual(batch.rows[0].events.map((event) => event.meta.text).sort(),[
    'Your bond with Aster reaches level 1.','Your bond with Bryn reaches level 1.'
  ]);
  assert.ok(batch.rows[0].events.every((event) => event.kind==='player_bond_level_up' && event.meta.level===1));
  await sharedVictory({spawn:2});
  await sql(`INSERT INTO public.node_tick_batch(encounter_id,tick) VALUES ($1,2),($1,3)`,[ENCOUNTER]);
  const later = await sql(`SELECT events FROM public.node_tick_batch WHERE tick=2`);
  assert.deepEqual(later.rows[0].events,[]);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.character_player_bond_awards WHERE announced_at IS NULL`)).rows[0].n,0);
});

test('owner RLS reads either endpoint, outsiders see none, and private writes and execution are denied', async () => {
  await sharedVictory();
  const own = await asRole('authenticated',USER_A,(client)=>client.query(`SELECT progress::text FROM public.character_player_bonds`));
  assert.deepEqual(own.rows,[{progress:'0.487500000000000000'}]);
  const outsider = await asRole('authenticated',USER_C,(client)=>client.query(`SELECT * FROM public.character_player_bonds`));
  assert.deepEqual(outsider.rows,[]);
  await assert.rejects(asRole('authenticated',USER_A,(client)=>client.query(`SELECT * FROM public.player_bond_reward_snapshots`)),/permission denied/);
  await assert.rejects(asRole('anon',USER_A,(client)=>client.query(`SELECT * FROM public.character_player_bonds`)),/permission denied/);
  await assert.rejects(asRole('authenticated',USER_A,(client)=>client.query(`DELETE FROM public.character_player_bonds`)),/permission denied/);
  await assert.rejects(asRole('authenticated',USER_A,(client)=>client.query(`SELECT public.player_bond_apply_reward_snapshot_internal(gen_random_uuid())`)),/permission denied/);
});

test('a later trigger failure rolls back its claim and Bond snapshot atomically', async () => {
  await sql(`CREATE FUNCTION public.zz_player_bond_test_failure() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'forced_failure'; END $$;
    CREATE TRIGGER zz_player_bond_test_failure AFTER INSERT ON public.node_reward_claim FOR EACH ROW EXECUTE FUNCTION public.zz_player_bond_test_failure()`);
  await qualify(A);
  await assert.rejects(claim(A),/forced_failure/);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.node_reward_claim`)).rows[0].n,0);
  assert.equal((await sql(`SELECT count(*)::int AS n FROM public.player_bond_reward_snapshots`)).rows[0].n,0);
  await sql(`DROP TRIGGER zz_player_bond_test_failure ON public.node_reward_claim; DROP FUNCTION public.zz_player_bond_test_failure()`);
});
