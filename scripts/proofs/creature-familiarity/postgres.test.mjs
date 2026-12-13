// Disposable localhost cluster; executes the complete reviewed candidate against a minimal authoritative schema.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn as spawnProcess, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import net from 'node:net';
import postgres from 'postgres';
import { randomUUID } from 'node:crypto';

if (!process.argv[2]) throw Error('Explicit local PostgreSQL bin required; no connection URL accepted');
const exe = name => join(resolve(process.argv[2]), name + (process.platform === 'win32' ? '.exe' : ''));
await access(exe('initdb'));
const root = await mkdtemp(join(tmpdir(), 'wov-familiarity-'));
const listener = net.createServer();
await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve));
const port = listener.address().port;
await new Promise(resolve => listener.close(resolve));
await promisify(execFile)(exe('initdb'), ['-D', join(root, 'data'), '-U', 'postgres', '--auth=trust', '--no-locale', '--encoding=UTF8'], { windowsHide: true });
const ctl = args => new Promise((resolve, reject) => {
  const child = spawnProcess(exe('pg_ctl'), args, { stdio: 'ignore', windowsHide: true });
  child.once('error', reject);
  child.once('exit', code => code === 0 ? resolve() : reject(Error('pg_ctl ' + code)));
});
await ctl(['-D', join(root, 'data'), '-l', join(root, 'server.log'), '-o', `-h 127.0.0.1 -p ${port} -k ${root}`, '-w', 'start']);
const sql = postgres({ host: '127.0.0.1', port, username: 'postgres', database: 'postgres', max: 1, onnotice: () => {} });
after(async () => { await sql.end({ timeout: 1 }); await ctl(['-D', join(root, 'data'), '-m', 'immediate', '-w', 'stop']); });

const candidate = await readFile(new URL('../../../docs/operations/creature-familiarity-v1.sql', import.meta.url), 'utf8');
const observedCreature = await readFile(new URL('../../../docs/operations/creature-familiarity-v1-observed-creature.sql', import.meta.url), 'utf8');
const eventText = await readFile(new URL('../../../docs/operations/creature-familiarity-v1-event-text.sql', import.meta.url), 'utf8');
const accessCorrection = await readFile(new URL('../../../docs/operations/creature-familiarity-v1-access-correction.sql', import.meta.url), 'utf8');
const catalogNames = await readFile(new URL('../../../docs/operations/creature-familiarity-v1-catalog-names.sql', import.meta.url), 'utf8');
await sql.unsafe(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.actor', true), '')::uuid $$;
  CREATE TABLE public.characters(id uuid PRIMARY KEY, user_id uuid NOT NULL, name text NOT NULL, level integer NOT NULL DEFAULT 10);
  CREATE TABLE public.creature_families(id uuid PRIMARY KEY, display_name text NOT NULL);
  CREATE TABLE public.creature_species(id uuid PRIMARY KEY, display_name text NOT NULL);
  CREATE TABLE public.creatures(id uuid PRIMARY KEY, name text NOT NULL, level integer NOT NULL, rarity text NOT NULL,
    family_id uuid REFERENCES public.creature_families, species_id uuid REFERENCES public.creature_species);
  CREATE TABLE public.node_encounter(id uuid PRIMARY KEY, test_arena_id uuid);
  CREATE TABLE public.node_participation(encounter_id uuid NOT NULL, creature_id uuid NOT NULL, spawn_seq integer NOT NULL,
    character_id uuid NOT NULL, qualification text NOT NULL, qualified_by text NOT NULL,
    PRIMARY KEY(encounter_id, creature_id, spawn_seq, character_id));
  CREATE TABLE public.node_reward_claim(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), encounter_id uuid NOT NULL,
    creature_id uuid NOT NULL, spawn_seq integer NOT NULL, character_id uuid NOT NULL, is_killer boolean NOT NULL DEFAULT false,
    UNIQUE(creature_id, spawn_seq, character_id));
  CREATE TABLE public.node_tick_batch(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), encounter_id uuid NOT NULL,
    tick integer NOT NULL, events jsonb NOT NULL DEFAULT '[]'::jsonb);
  GRANT SELECT ON public.characters TO authenticated;
`);
await sql.unsafe(candidate);
await sql.unsafe(observedCreature);
await sql.unsafe(eventText);
await sql.unsafe(accessCorrection);
await sql.unsafe(catalogNames);

const owner = randomUUID();
const otherOwner = randomUUID();
const character = randomUUID();
const supportCharacter = randomUUID();
const encounter = randomUUID();
const beast = randomUUID();
const undead = randomUUID();
const wolf = randomUUID();
const hound = randomUUID();
const bear = randomUUID();
await sql`INSERT INTO public.characters VALUES (${character}, ${owner}, 'Tester', 10), (${supportCharacter}, ${otherOwner}, 'Support', 10)`;
await sql`INSERT INTO public.creature_families VALUES (${beast}, 'Beast'), (${undead}, 'Undead')`;
await sql`INSERT INTO public.creature_species VALUES (${wolf}, 'Wolf'), (${hound}, 'Hound'), (${bear}, 'Bear')`;
await sql`INSERT INTO public.node_encounter VALUES (${encounter}, null)`;

let spawn = 0;
async function victory({
  creatureId = randomUUID(), speciesId = wolf, familyId = beast, name = 'Wolf', rarity = 'regular',
  creatureLevel = 10, characterId = character, characterLevel = 10, qualifiedBy = 'damage',
  testArena = false, publish = false,
} = {}) {
  await sql`UPDATE public.characters SET level = ${characterLevel} WHERE id = ${characterId}`;
  await sql`INSERT INTO public.creatures VALUES (${creatureId}, ${name}, ${creatureLevel}, ${rarity}, ${familyId}, ${speciesId})`;
  spawn += 1;
  await sql`INSERT INTO public.node_participation VALUES (${encounter}, ${creatureId}, ${spawn}, ${characterId}, 'qualified', ${qualifiedBy})`;
  const arenaId = testArena ? randomUUID() : null;
  await sql`UPDATE public.node_encounter SET test_arena_id = ${arenaId} WHERE id = ${encounter}`;
  const claim = (await sql`INSERT INTO public.node_reward_claim(encounter_id, creature_id, spawn_seq, character_id, is_killer)
    VALUES (${encounter}, ${creatureId}, ${spawn}, ${characterId}, false) RETURNING id`)[0];
  let batch = null;
  if (publish) batch = (await sql`INSERT INTO public.node_tick_batch(encounter_id, tick) VALUES (${encounter}, ${spawn}) RETURNING id, events`)[0];
  return { claimId: claim.id, creatureId, spawnSeq: spawn, batch };
}
async function progress(characterId = character, speciesId = wolf, familyId = beast) {
  return {
    species: (await sql`SELECT * FROM public.character_species_familiarity WHERE character_id=${characterId} AND species_id=${speciesId}`)[0],
    family: (await sql`SELECT * FROM public.character_family_familiarity WHERE character_id=${characterId} AND family_id=${familyId}`)[0],
  };
}

test('ordinary victories use exact initial values and Recognized arrives on the third regular victory', async () => {
  for (let i = 0; i < 3; i += 1) await victory({ publish: i === 2 });
  const state = await progress();
  assert.equal(state.species.experience, 12);
  assert.equal(state.species.victories, 3);
  assert.equal(state.species.last_creature_id !== null, true);
  assert.equal(state.family.last_creature_id, state.species.last_creature_id);
  assert.equal(state.family.experience, 6);
  const award = (await sql`SELECT * FROM public.character_familiarity_award ORDER BY created_at DESC LIMIT 1`)[0];
  assert.equal(award.species_old_rank, 0);
  assert.equal(award.species_new_rank, 1);
  assert.equal(award.family_old_rank, 0);
  assert.equal(award.family_new_rank, 0);
  const batch = (await sql`SELECT events FROM public.node_tick_batch ORDER BY tick DESC LIMIT 1`)[0];
  assert.equal(batch.events.length, 1);
  assert.equal(batch.events[0].kind, 'familiarity_rank_up');
  assert.equal(batch.events[0].meta.rankLabel, 'Recognized');
  assert.equal(batch.events[0].meta.speciesName, 'Wolf');
  assert.equal(batch.events[0].meta.text, 'Your familiarity with Wolf rises to Recognized.');
  const replay = (await sql`SELECT public.creature_familiarity_apply_reward_internal(${award.reward_claim_id}) result`)[0].result;
  assert.equal(replay.kind, 'replayed');
  assert.equal((await progress()).species.experience, 12);
});

test('Family breadth requires another recognized Species and rank events are announced once', async () => {
  for (let i = 0; i < 14; i += 1) await victory();
  let state = await progress();
  assert.equal(state.species.experience, 68);
  assert.equal(state.family.experience, 34);
  for (let i = 0; i < 3; i += 1) await victory({ speciesId: bear, name: 'Bear', publish: i === 2 });
  state = await progress(character, bear, beast);
  assert.equal(state.species.experience, 12);
  assert.equal(state.family.experience, 40);
  const latest = (await sql`SELECT * FROM public.character_familiarity_award ORDER BY created_at DESC LIMIT 1`)[0];
  assert.equal(latest.family_new_rank, 2);
  const lastBatch = (await sql`SELECT id, events FROM public.node_tick_batch ORDER BY tick DESC LIMIT 1`)[0];
  assert(lastBatch.events.some(event => event.meta.familyName === 'Beast' && event.meta.rankLabel === 'Familiar'));
  await sql`INSERT INTO public.node_tick_batch(encounter_id, tick) VALUES (${encounter}, ${++spawn})`;
  assert.equal((await sql`SELECT count(*)::int count FROM public.character_familiarity_award WHERE announced_at IS NULL`)[0].count, 0);
});

test('healing and support qualify without last hit; low-level, rare and boss values remain configurable', async () => {
  const healing = await victory({ characterId: supportCharacter, qualifiedBy: 'heal', speciesId: bear, name: 'Bear' });
  assert.equal(healing.claimId !== null, true);
  assert.equal((await progress(supportCharacter, bear, beast)).species.experience, 4);
  await victory({ characterId: supportCharacter, qualifiedBy: 'buff', speciesId: bear, name: 'Bear', creatureLevel: 1, characterLevel: 20 });
  assert.equal((await progress(supportCharacter, bear, beast)).species.experience, 5);
  await victory({ characterId: supportCharacter, speciesId: bear, name: 'Bear', rarity: 'rare' });
  await victory({ characterId: supportCharacter, speciesId: bear, name: 'Bear', rarity: 'boss' });
  assert.equal((await progress(supportCharacter, bear, beast)).species.experience, 29);
});

test('Species is shared across Families while Family progress and breadth stay concrete', async () => {
  await victory({ characterId: supportCharacter, speciesId: hound, familyId: beast, name: 'Hound' });
  await victory({ characterId: supportCharacter, speciesId: hound, familyId: undead, name: 'Undead Hound' });
  const species = (await sql`SELECT experience, victories FROM public.character_species_familiarity WHERE character_id=${supportCharacter} AND species_id=${hound}`)[0];
  assert.equal(species.experience, 8);
  assert.equal(species.victories, 2);
  assert.equal((await sql`SELECT count(*)::int count FROM public.character_family_species WHERE character_id=${supportCharacter} AND species_id=${hound}`)[0].count, 2);
});

test('unknown classifications, test arenas and test creatures never invent progression', async () => {
  const before = (await sql`SELECT count(*)::int count FROM public.character_familiarity_award`)[0].count;
  const familyOnly = await victory({ characterId: supportCharacter, speciesId: null, familyId: undead, name: 'Nameless' });
  const familyAward = (await sql`SELECT species_xp, family_xp FROM public.character_familiarity_award WHERE reward_claim_id=${familyOnly.claimId}`)[0];
  assert.deepEqual(familyAward, { species_xp: 0, family_xp: 2 });
  await victory({ characterId: supportCharacter, speciesId: null, familyId: null, name: 'Nameless' });
  await victory({ characterId: supportCharacter, speciesId: wolf, familyId: beast, testArena: true });
  await victory({ characterId: supportCharacter, speciesId: wolf, familyId: beast, name: 'ZZ_TEST_WOLF' });
  assert.equal((await sql`SELECT count(*)::int count FROM public.character_familiarity_award`)[0].count, before + 1);
});

test('owner reads are scoped, configuration is readable, and private award authority is not browser-callable', async () => {
  await sql.unsafe(`SET ROLE authenticated; SET test.actor = '${owner}';`);
  assert.equal((await sql`SELECT count(*)::int count FROM public.character_species_familiarity`)[0].count > 0, true);
  assert.equal((await sql`SELECT count(*)::int count FROM public.character_species_familiarity WHERE character_id=${supportCharacter}`)[0].count, 0);
  assert.equal((await sql`SELECT count(*)::int count FROM public.creature_familiarity_config`)[0].count, 1);
  await assert.rejects(sql`SELECT count(*) FROM public.character_familiarity_award`);
  await assert.rejects(sql`SELECT public.creature_familiarity_apply_reward_internal(${randomUUID()})`);
  await sql.unsafe('RESET ROLE; RESET test.actor;');
  assert.equal((await sql`SELECT has_function_privilege('service_role', 'public.creature_familiarity_apply_reward_internal(uuid)', 'EXECUTE') allowed`)[0].allowed, true);
  assert.equal((await sql`SELECT has_function_privilege('authenticated', 'public.creature_familiarity_apply_reward_internal(uuid)', 'EXECUTE') allowed`)[0].allowed, false);
});
