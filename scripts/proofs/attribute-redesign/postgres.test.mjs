// ENG-ATTR-003 exact candidate on a disposable localhost PostgreSQL cluster.
// The seven function fixtures are byte-identical to the observed installed definitions.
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
const root = await mkdtemp(join(tmpdir(), 'wov-attr3-'));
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

// Optional explicit paths rehearse a separately reviewed hosted before-image derivative;
// the original candidate and historical fixture remain the defaults and stay immutable.
const candidate = await readFile(process.argv[3] ? resolve(process.argv[3]) : new URL('../../../docs/operations/attribute-redesign-stage-3-cutover.sql', import.meta.url), 'utf8');
const before = JSON.parse(await readFile(process.argv[4] ? resolve(process.argv[4]) : new URL('./fixtures/catalog-before.json', import.meta.url), 'utf8'));
const afterCatalog = JSON.parse(await readFile(new URL('../../../src/shared/combat/inventory/ability-publication-source.json', import.meta.url), 'utf8'));
const fixture = async name => readFile(new URL(`./fixtures/${name}.sql`, import.meta.url), 'utf8');

await sql.unsafe(`
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE SCHEMA auth; CREATE SCHEMA cron;
  CREATE TYPE public.app_role AS ENUM('player','steward','overlord');
  CREATE TYPE public.character_gender AS ENUM('male','female');
  CREATE TABLE auth.users(id uuid PRIMARY KEY);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.actor',true),'')::uuid $$;
  CREATE TABLE public.user_roles(user_id uuid NOT NULL, role public.app_role NOT NULL);
  CREATE FUNCTION public.has_role(uuid,public.app_role) RETURNS boolean LANGUAGE sql AS $$ SELECT false $$;

  CREATE TABLE public.classes(
    class_key text PRIMARY KEY, base_hp integer NOT NULL, base_ac integer NOT NULL,
    level_bonuses jsonb NOT NULL DEFAULT '{}'::jsonb, primary_attribute text, secondary_attribute text,
    is_pre_class boolean NOT NULL DEFAULT false, is_selectable boolean NOT NULL DEFAULT true, status text NOT NULL DEFAULT 'active');
  CREATE TABLE public.races(race_key text PRIMARY KEY, str integer NOT NULL, dex integer NOT NULL, con integer NOT NULL,
    int integer NOT NULL, wis integer NOT NULL, cha integer NOT NULL, status text NOT NULL, is_selectable boolean NOT NULL);
  CREATE TABLE public.base_abilities(
    id uuid PRIMARY KEY, amount_calc jsonb, duration_calc jsonb, mechanic_calcs jsonb NOT NULL DEFAULT '{}'::jsonb,
    effect_config jsonb NOT NULL DEFAULT '{}'::jsonb, description text, admin_notes text,
    activation_mode text, cp_reserve_pct numeric, cp_cost integer);
  CREATE TABLE public.abilities(
    id uuid PRIMARY KEY, ability_key text NOT NULL, base_ability_id uuid,
    primary_attribute text, secondary_attribute text, accuracy_stat text,
    amount_calc jsonb, duration_calc jsonb, mechanic_calcs jsonb, effect_config jsonb,
    description text, tooltip text, status text, activation_mode text, cp_reserve_pct numeric, cp_cost integer);
  CREATE TABLE public.applied_statuses(key text PRIMARY KEY, stacks jsonb);
  CREATE TABLE public.class_ability_assignments(class_key text NOT NULL, class_ability_key text NOT NULL,
    ability_id uuid NOT NULL, status text NOT NULL);

  CREATE TABLE public.nodes(id uuid PRIMARY KEY, is_inn boolean NOT NULL DEFAULT false);
  CREATE TABLE public.characters(
    id uuid PRIMARY KEY, user_id uuid NOT NULL, name text NOT NULL, race text NOT NULL DEFAULT 'human',
    class text NOT NULL, gender public.character_gender NOT NULL DEFAULT 'male', is_classless boolean NOT NULL DEFAULT false,
    level integer NOT NULL, xp integer NOT NULL DEFAULT 0, gold integer NOT NULL DEFAULT 0,
    str integer NOT NULL, dex integer NOT NULL, con integer NOT NULL, int integer NOT NULL, wis integer NOT NULL, cha integer NOT NULL,
    hp integer NOT NULL, max_hp integer NOT NULL, cp integer NOT NULL, max_cp integer NOT NULL, mp integer NOT NULL, max_mp integer NOT NULL,
    ac integer NOT NULL DEFAULT 10, current_node_id uuid, deleted_at timestamptz,
    family_id uuid, family_name text, family_changed_after_creation boolean NOT NULL DEFAULT false,
    unspent_stat_points integer NOT NULL DEFAULT 0, respec_points integer NOT NULL DEFAULT 0,
    bhp integer NOT NULL DEFAULT 0, bhp_trained jsonb NOT NULL DEFAULT '{}'::jsonb, rp_total_earned integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.items(id uuid PRIMARY KEY, stats jsonb NOT NULL DEFAULT '{}'::jsonb, weapon_tag text);
  CREATE TABLE public.character_inventory(character_id uuid NOT NULL, item_id uuid NOT NULL,
    equipped_slot text, current_durability integer NOT NULL DEFAULT 100,
    stat_override jsonb, applied_gems jsonb, PRIMARY KEY(character_id,item_id));
  CREATE TABLE public.character_materials(character_id uuid NOT NULL, material_key text NOT NULL, count integer NOT NULL);

  CREATE TABLE public.character_creation_log(log_id uuid PRIMARY KEY, actor_id uuid NOT NULL, request_id uuid NOT NULL,
    target_account_id uuid NOT NULL, result_character_id uuid, payload_version integer NOT NULL,
    payload_digest bytea NOT NULL, replay_status text NOT NULL, created_at timestamptz NOT NULL,
    details_expires_at timestamptz, detailed_receipt jsonb);
  CREATE TABLE public.character_creation_origin(character_id uuid PRIMARY KEY, schema_version integer NOT NULL,
    creation_version text NOT NULL, race_version text NOT NULL, class_version text NOT NULL, formula_version text NOT NULL,
    applied_snapshot jsonb NOT NULL, created_at timestamptz NOT NULL);
  CREATE TABLE public.progression_character_state(character_id uuid PRIMARY KEY, version integer NOT NULL,
    opaque_baseline jsonb NOT NULL, str_invested integer NOT NULL, dex_invested integer NOT NULL,
    con_invested integer NOT NULL, int_invested integer NOT NULL, wis_invested integer NOT NULL, cha_invested integer NOT NULL);
  CREATE TABLE public.progression_receipt(character_id uuid NOT NULL);
  CREATE TABLE public.progression_respec_milestone(character_id uuid NOT NULL);
  CREATE TABLE public.progression_class_growth_milestone(character_id uuid NOT NULL);
  CREATE TABLE public.character_class_bonds(character_id uuid NOT NULL);
  CREATE TABLE public.combat2_respawn_config(singleton boolean PRIMARY KEY, default_node_id uuid NOT NULL);
  CREATE TABLE public.combat2_test_arena_node(node_id uuid PRIMARY KEY, arena_id uuid);

  CREATE FUNCTION public.progression_class_config_internal(text,boolean) RETURNS jsonb
    LANGUAGE sql STABLE SET search_path=public AS $$
    SELECT jsonb_build_object('base_hp',base_hp,'base_ac',base_ac,'level_bonuses',level_bonuses,
      'is_pre_class',is_pre_class,'status',status) FROM public.classes WHERE class_key=$1 $$;

  CREATE TABLE public.character_resource_settlement_state(singleton boolean PRIMARY KEY,
    settled_bucket timestamptz NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE cron.job(jobname text, schedule text, command text);
  CREATE FUNCTION public.world_state_is_awake() RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
  CREATE FUNCTION public.combat_mode_is_open() RETURNS boolean LANGUAGE sql AS $$ SELECT true $$;
  CREATE TABLE public.node_encounter(id uuid PRIMARY KEY, node_id uuid, status text NOT NULL DEFAULT 'active',
    test_arena_id uuid, state_version integer NOT NULL DEFAULT 0, claim_token uuid,
    claim_expires_at timestamptz, claimed_tick integer);
  CREATE TABLE public.node_fighter(encounter_id uuid NOT NULL, character_id uuid NOT NULL,
    present boolean NOT NULL DEFAULT true, left_at timestamptz);
  CREATE TABLE public.node_creature(encounter_id uuid NOT NULL, is_alive boolean NOT NULL DEFAULT true,
    hp integer NOT NULL DEFAULT 1, engaged boolean NOT NULL DEFAULT false);
  CREATE TABLE public.combat2_departure_request(character_id uuid NOT NULL, status text NOT NULL, resolved_at timestamptz);
  CREATE TABLE public.combat2_party_departure_request(request_id uuid PRIMARY KEY, status text NOT NULL);
  CREATE TABLE public.combat2_party_departure_member(request_id uuid NOT NULL, character_id uuid NOT NULL,
    status text NOT NULL, resolved_at timestamptz);
  CREATE TABLE public.combat2_respawn_request(character_id uuid NOT NULL, created_at timestamptz NOT NULL);

  CREATE TABLE public.character_stance_request(request_id uuid PRIMARY KEY, character_id uuid NOT NULL,
    ability_key text NOT NULL, action text NOT NULL, encounter_id uuid, intent_id uuid,
    result jsonb NOT NULL, committed_at timestamptz);
  CREATE TABLE public.character_stance(character_id uuid NOT NULL, ability_key text NOT NULL,
    reserve_pct numeric NOT NULL, state jsonb NOT NULL DEFAULT '{}'::jsonb,
    version integer NOT NULL DEFAULT 1, activated_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(character_id,ability_key));
  CREATE FUNCTION public.combat2_stance_reserved_cp(uuid,integer) RETURNS integer LANGUAGE sql AS $$ SELECT 0 $$;
  CREATE FUNCTION public.combat2_character_stances(uuid) RETURNS jsonb LANGUAGE sql AS $$ SELECT '[]'::jsonb $$;
  CREATE TABLE public.combat2_test_arena_stance_snapshot_header(arena_id uuid NOT NULL, character_id uuid NOT NULL);
  CREATE TABLE public.combat2_test_arena_stance_snapshot(arena_id uuid NOT NULL, character_id uuid NOT NULL,
    ability_key text NOT NULL, reserve_pct numeric NOT NULL, state jsonb NOT NULL, version integer NOT NULL, activated_at timestamptz NOT NULL);
  CREATE TABLE public.node_intent(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), encounter_id uuid NOT NULL,
    character_id uuid NOT NULL, intent_kind text NOT NULL, stance_key text, request_id uuid,
    status text NOT NULL DEFAULT 'pending');

  CREATE TABLE public.creature_families(id uuid PRIMARY KEY, display_name text NOT NULL);
  CREATE TABLE public.creature_species(id uuid PRIMARY KEY, display_name text NOT NULL);
  CREATE TABLE public.creatures(id uuid PRIMARY KEY, name text NOT NULL, level integer NOT NULL, rarity text NOT NULL,
    family_id uuid, species_id uuid);
  CREATE TABLE public.node_participation(encounter_id uuid NOT NULL, creature_id uuid NOT NULL,
    spawn_seq integer NOT NULL, character_id uuid NOT NULL, qualification text NOT NULL,
    PRIMARY KEY(encounter_id,creature_id,spawn_seq,character_id));
  CREATE TABLE public.node_reward_claim(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), encounter_id uuid NOT NULL,
    creature_id uuid NOT NULL, spawn_seq integer NOT NULL, character_id uuid NOT NULL);
  CREATE TABLE public.creature_familiarity_config(key text PRIMARY KEY, version integer NOT NULL,
    species_thresholds integer[] NOT NULL, family_thresholds integer[] NOT NULL,
    rarity_species_xp jsonb NOT NULL, level_multipliers jsonb NOT NULL, family_share numeric NOT NULL,
    breadth_species integer[] NOT NULL, breadth_species_rank integer[] NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE public.character_species_familiarity(character_id uuid NOT NULL, species_id uuid NOT NULL,
    experience integer NOT NULL DEFAULT 0, victories integer NOT NULL DEFAULT 0,
    lowest_level integer, highest_level integer, last_creature_name text, last_creature_id uuid,
    first_at timestamptz NOT NULL DEFAULT now(), last_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(character_id,species_id));
  CREATE TABLE public.character_family_familiarity(character_id uuid NOT NULL, family_id uuid NOT NULL,
    experience integer NOT NULL DEFAULT 0, victories integer NOT NULL DEFAULT 0,
    lowest_level integer, highest_level integer, last_creature_name text, last_creature_id uuid,
    first_at timestamptz NOT NULL DEFAULT now(), last_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(character_id,family_id));
  CREATE TABLE public.character_family_species(character_id uuid NOT NULL, family_id uuid NOT NULL, species_id uuid NOT NULL,
    victories integer NOT NULL DEFAULT 0, first_at timestamptz NOT NULL DEFAULT now(), last_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(character_id,family_id,species_id));
  CREATE TABLE public.character_familiarity_award(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reward_claim_id uuid NOT NULL UNIQUE, encounter_id uuid NOT NULL, character_id uuid NOT NULL,
    creature_id uuid NOT NULL, spawn_seq integer NOT NULL, family_id uuid, species_id uuid,
    species_xp integer NOT NULL, family_xp integer NOT NULL,
    species_old_rank integer NOT NULL, species_new_rank integer NOT NULL,
    family_old_rank integer NOT NULL, family_new_rank integer NOT NULL,
    config_version integer NOT NULL, announced_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
  CREATE FUNCTION public.creature_familiarity_rank(integer,integer[]) RETURNS integer
    LANGUAGE sql IMMUTABLE SET search_path=pg_catalog,public,pg_temp AS $$
    SELECT COALESCE(MAX(t.ordinality),0)::integer FROM unnest($2) WITH ORDINALITY AS t(threshold,ordinality)
    WHERE t.threshold <= $1 $$;
  CREATE FUNCTION public.creature_familiarity_family_rank(uuid,uuid,integer,integer[]) RETURNS integer
    LANGUAGE plpgsql STABLE SET search_path=pg_catalog,public,pg_temp AS $rank$
    DECLARE cfg public.creature_familiarity_config%ROWTYPE; candidate integer; authored_count integer;
      required_count integer; required_rank integer; supporting_count integer;
    BEGIN
      SELECT * INTO cfg FROM public.creature_familiarity_config WHERE key='default';
      SELECT count(DISTINCT c.species_id)::integer INTO authored_count FROM public.creatures c
      WHERE c.family_id=$2 AND c.species_id IS NOT NULL;
      FOR candidate IN REVERSE 5..1 LOOP
        IF $3 < $4[candidate] THEN CONTINUE; END IF;
        required_count:=LEAST(cfg.breadth_species[candidate],authored_count);
        required_rank:=cfg.breadth_species_rank[candidate];
        SELECT count(*)::integer INTO supporting_count FROM public.character_family_species cfs
        JOIN public.character_species_familiarity csf ON csf.character_id=cfs.character_id AND csf.species_id=cfs.species_id
        WHERE cfs.character_id=$1 AND cfs.family_id=$2 AND cfs.victories>0
          AND public.creature_familiarity_rank(csf.experience,cfg.species_thresholds)>=required_rank;
        IF supporting_count>=required_count THEN RETURN candidate; END IF;
      END LOOP;
      RETURN 0;
    END $rank$;
`);

for (const row of before.classes) {
  await sql`INSERT INTO public.classes ${sql(row)}`;
}
const baseRows = new Map();
for (const row of before.assignments) {
  await sql`INSERT INTO public.abilities ${sql(row.ability)}`;
  baseRows.set(row.base.id, row.base);
}
for (const row of baseRows.values()) await sql`INSERT INTO public.base_abilities ${sql(row)}`;
for (const row of before.statuses) await sql`INSERT INTO public.applied_statuses ${sql(row)}`;

const owner = randomUUID();
const node = randomUUID();
const encounter = randomUUID();
const beast = randomUUID();
const wolf = randomUUID();
const item = randomUUID();
const ids = { main: randomUUID(), wizard: randomUUID(), wis0: randomUUID(), wis10: randomUUID(), wis25: randomUUID() };
await sql`INSERT INTO auth.users VALUES (${owner})`;
await sql`INSERT INTO public.nodes VALUES (${node},false)`;
await sql`INSERT INTO public.node_encounter(id,node_id,status) VALUES (${encounter},${node},'complete')`;
await sql`INSERT INTO public.creature_families VALUES (${beast},'Beast')`;
await sql`INSERT INTO public.creature_species VALUES (${wolf},'Wolf')`;
await sql`INSERT INTO public.creature_familiarity_config(key,version,species_thresholds,family_thresholds,rarity_species_xp,level_multipliers,family_share,breadth_species,breadth_species_rank)
  VALUES ('default',1,ARRAY[10,40,120,300,600],ARRAY[10,40,120,300,600],${sql.json({regular:4,rare:8,boss:16})},
  ${sql.json({standard:1,lower_4_7:0.5,lower_8_10:0.25,lower_11_plus:0.1})},0.5,ARRAY[1,2,3,4,5],ARRAY[1,1,2,3,4])`;

async function addCharacter(id, { classKey = 'warrior', con = 9, wis = 10, dex = 0, hp = 20, cp = 50, mp = 100 } = {}) {
  await sql`INSERT INTO public.characters(id,user_id,name,class,level,str,dex,con,int,wis,cha,hp,max_hp,cp,max_cp,mp,max_mp,current_node_id,unspent_stat_points,respec_points,bhp,rp_total_earned)
    VALUES (${id},${owner},${'Fixture '+id.slice(0,8)},${classKey},10,8,${dex},${con},10,${wis},8,
    ${hp},100,${cp},500,${mp},500,${node},3,2,7,11)`;
}
await addCharacter(ids.main);
await addCharacter(ids.wizard,{classKey:'wizard',con:20,wis:0,cp:86,mp:200});
await addCharacter(ids.wis0,{wis:0});
await addCharacter(ids.wis10,{wis:10});
await addCharacter(ids.wis25,{wis:25});
await sql`INSERT INTO public.character_species_familiarity(character_id,species_id,experience,victories) VALUES (${ids.wis10},${wolf},4,1)`;
await sql`INSERT INTO public.character_family_familiarity(character_id,family_id,experience,victories) VALUES (${ids.wis10},${beast},2,1)`;
await sql`INSERT INTO public.character_family_species(character_id,family_id,species_id,victories) VALUES (${ids.wis10},${beast},${wolf},1)`;
await sql`INSERT INTO public.character_resource_settlement_state VALUES (true,date_bin(interval '4 seconds',clock_timestamp(),timestamptz 'epoch')-interval '4 seconds',now())`;
await sql`INSERT INTO cron.job VALUES ('combat2-dispatch-once','2 seconds','SELECT public.combat2_dispatch_scheduler_fire();')`;

const functionNames = ['sync_character_resources','character_sync_derived_internal','character_create_c2_internal',
  'settle_out_of_combat_resources_without_character_stances','combat2_change_stance','combat2_regenerate_force_shields',
  'creature_familiarity_apply_reward_internal'];
const definitions = {};
for (const name of functionNames) {
  definitions[name] = await fixture(name);
  await sql.unsafe(definitions[name]);
}

const preservationBefore = await sql`SELECT id,str,dex,con,int,wis,cha,level,xp,unspent_stat_points,respec_points,bhp,bhp_trained,rp_total_earned FROM public.characters ORDER BY id`;

// Narrow dependency double for the existing hosted validator's observed accuracy
// normalization. Other authoring validators are not exercised by this fixture.
await sql.unsafe(`CREATE FUNCTION public.fixture_accuracy_sync() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.accuracy_stat IS NOT NULL THEN
    NEW.effect_config:=COALESCE(NEW.effect_config,'{}'::jsonb)||jsonb_build_object('accuracy_stat',NEW.accuracy_stat);
  ELSE NEW.effect_config:=COALESCE(NEW.effect_config,'{}'::jsonb)-'accuracy_stat'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER fixture_accuracy_sync BEFORE UPDATE ON public.abilities FOR EACH ROW EXECUTE FUNCTION public.fixture_accuracy_sync();`);

await assert.rejects(sql.begin(async tx => {
  await tx.unsafe(definitions.sync_character_resources.replace('30+(c.level-1)*3','31+(c.level-1)*3'));
  await tx.unsafe(candidate);
}), /ENG-ATTR-003 definition drift/);
assert.equal((await sql`SELECT to_regclass('public.eng_attr_003_cutover_backup') AS table_name`)[0].table_name,null);
await assert.rejects(sql.begin(async tx => {
  await tx`UPDATE public.abilities SET amount_calc=jsonb_set(amount_calc,'{note}',to_jsonb('unreviewed drift'::text)) WHERE id='6fd94057-a79d-46b4-a939-2e68f0cf5823'`;
  await tx.unsafe(candidate);
}), /ENG-ATTR-003 ability before-image mismatch/);
assert.equal((await sql`SELECT to_regclass('public.eng_attr_003_cutover_backup') AS table_name`)[0].table_name,null);
await sql.begin(async tx => { await tx.unsafe(candidate); });

let spawn = 0;
async function victory(characterId) {
  const creature = randomUUID();
  spawn += 1;
  await sql`INSERT INTO public.creatures VALUES (${creature},'Wolf',10,'regular',${beast},${wolf})`;
  await sql`INSERT INTO public.node_participation VALUES (${encounter},${creature},${spawn},${characterId},'qualified')`;
  const claim = (await sql`INSERT INTO public.node_reward_claim(encounter_id,creature_id,spawn_seq,character_id)
    VALUES (${encounter},${creature},${spawn},${characterId}) RETURNING id`)[0];
  const result = (await sql`SELECT public.creature_familiarity_apply_reward_internal(${claim.id}) result`)[0].result;
  return { claim: claim.id, result };
}
async function learning(characterId) {
  return {
    species: (await sql`SELECT experience,learning_remainder::float8 remainder FROM public.character_species_familiarity WHERE character_id=${characterId} AND species_id=${wolf}`)[0],
    family: (await sql`SELECT experience,learning_remainder::float8 remainder FROM public.character_family_familiarity WHERE character_id=${characterId} AND family_id=${beast}`)[0],
  };
}

test('drift guard rolled back and all seven private before-images were installed', async () => {
  assert.equal((await sql`SELECT count(*)::int count FROM public.eng_attr_003_cutover_backup WHERE source_table='functions'`)[0].count,7);
  assert.equal((await sql`SELECT count(*)::int count FROM public.eng_attr_003_cutover_backup WHERE source_table='classes'`)[0].count,before.classes.length);
  assert.equal((await sql`SELECT relrowsecurity FROM pg_class WHERE oid='public.eng_attr_003_cutover_backup'::regclass`)[0].relrowsecurity,true);
});

test('class and composed ability catalog match the canonical source exactly', async () => {
  for (const expected of afterCatalog.classes) {
    const row = (await sql`SELECT class_key,primary_attribute,secondary_attribute,level_bonuses FROM public.classes WHERE class_key=${expected.class_key}`)[0];
    assert.deepEqual(row,{class_key:expected.class_key,primary_attribute:expected.primary_attribute,secondary_attribute:expected.secondary_attribute,level_bonuses:expected.level_bonuses});
  }
  for (const assignment of afterCatalog.assignments) {
    const expected = assignment.ability;
    const row = (await sql`SELECT primary_attribute,secondary_attribute,accuracy_stat,amount_calc,duration_calc,mechanic_calcs,effect_config,description,tooltip FROM public.abilities WHERE id=${expected.id}`)[0];
    for (const key of Object.keys(row)) assert.deepEqual(row[key],expected[key],`${expected.ability_key}.${key}`);
  }
  const expectedBases = new Map(afterCatalog.assignments.map(row=>[row.ability.base.id,row.ability.base]));
  for (const expected of expectedBases.values()) {
    const row = (await sql`SELECT amount_calc,duration_calc,mechanic_calcs,effect_config,description,admin_notes FROM public.base_abilities WHERE id=${expected.id}`)[0];
    for (const key of Object.keys(row)) assert.deepEqual(row[key],expected[key]);
  }
  assert.equal((await sql`SELECT stacks->'max_stacks_calc'->'terms'->0->>'stat' stat FROM public.applied_statuses WHERE key='poison'`)[0].stat,'dex');
});

test('derived resources use INT-only CP and CON-only MP without moving character progression', async () => {
  const main = (await sql`SELECT * FROM public.characters WHERE id=${ids.main}`)[0];
  assert.equal(main.max_hp,78); assert.equal(main.max_cp,86); assert.equal(main.max_mp,163);
  assert.equal(main.hp,20); assert.equal(main.cp,50); assert.equal(main.mp,100);
  const preservationAfter = await sql`SELECT id,str,dex,con,int,wis,cha,level,xp,unspent_stat_points,respec_points,bhp,bhp_trained,rp_total_earned FROM public.characters ORDER BY id`;
  assert.deepEqual(preservationAfter,preservationBefore);
  await sql`INSERT INTO public.items VALUES (${item},${sql.json({con:4,int:6,dex:20,wis:20})},NULL)`;
  await sql`INSERT INTO public.character_inventory VALUES (${ids.main},${item},'head',100,NULL,${sql.json({emerald:2,sapphire:3,topaz:5,pearl:5})})`;
  await sql`SELECT public.character_sync_derived_internal(${ids.main},false,true)`;
  const geared = (await sql`SELECT hp,cp,mp,max_hp,max_cp,max_mp FROM public.characters WHERE id=${ids.main}`)[0];
  assert.deepEqual(geared,{hp:20,cp:50,mp:100,max_hp:84,max_cp:95,max_mp:193});
});

test('settlement keeps WIS CP regeneration and moves MP regeneration to CON', async () => {
  const beforeRow = (await sql`SELECT hp,cp,mp FROM public.characters WHERE id=${ids.main}`)[0];
  const result = (await sql`SELECT public.settle_out_of_combat_resources_without_character_stances(clock_timestamp()) result`)[0].result;
  assert.equal(result.kind,'settled'); assert.equal(result.steps,1);
  const afterRow = (await sql`SELECT hp,cp,mp FROM public.characters WHERE id=${ids.main}`)[0];
  assert.equal(afterRow.hp-beforeRow.hp,4);
  assert.equal(afterRow.cp-beforeRow.cp,7);
  assert.equal(afterRow.mp-beforeRow.mp,12);
});

test('Force Shield uses CON pool and INT reformation without a second scaling attribute', async () => {
  const forceShield = afterCatalog.assignments.find(row=>row.ability.ability_key==='force_shield').ability;
  await sql`INSERT INTO public.class_ability_assignments VALUES ('wizard','force_shield',${forceShield.id},'active')`;
  await sql.unsafe(`SET ROLE authenticated; SET test.actor='${owner}';`);
  const activated = (await sql`SELECT public.combat2_change_stance(${ids.wizard},'force_shield','activate',${randomUUID()}) result`)[0].result;
  await sql.unsafe('RESET ROLE; RESET test.actor;');
  assert.equal(activated.ok,true);
  let stance = (await sql`SELECT state,version FROM public.character_stance WHERE character_id=${ids.wizard}`)[0];
  assert.equal(stance.state.ward_remaining,10);
  await sql`UPDATE public.character_stance SET state='{"ward_remaining":5}'::jsonb WHERE character_id=${ids.wizard}`;
  const changed = (await sql`SELECT public.combat2_regenerate_force_shields(clock_timestamp(),1) changed`)[0].changed;
  stance = (await sql`SELECT state,version FROM public.character_stance WHERE character_id=${ids.wizard}`)[0];
  assert.equal(changed,1); assert.equal(stance.state.ward_remaining,9);
});

test('WIS learning carries exact Species and Family remainders without retroactive XP', async () => {
  for (let i=0;i<3;i+=1) await victory(ids.wis0);
  for (let i=0;i<3;i+=1) await victory(ids.wis10);
  for (let i=0;i<3;i+=1) await victory(ids.wis25);
  const zero = await learning(ids.wis0);
  assert.equal(zero.species.experience,12); assert.equal(zero.family.experience,6);
  assert.equal(zero.species.remainder,0); assert.equal(zero.family.remainder,0);
  const ten = await learning(ids.wis10);
  assert.equal(ten.species.experience,18); assert.equal(ten.family.experience,9);
  assert(Math.abs(ten.species.remainder)<1e-9); assert(Math.abs(ten.family.remainder)<1e-9);
  const twentyFive = await learning(ids.wis25);
  assert.equal(twentyFive.species.experience,16); assert.equal(twentyFive.family.experience,8);
  const replayClaim = (await sql`SELECT reward_claim_id FROM public.character_familiarity_award WHERE character_id=${ids.wis10} ORDER BY created_at DESC LIMIT 1`)[0].reward_claim_id;
  const replay = (await sql`SELECT public.creature_familiarity_apply_reward_internal(${replayClaim}) result`)[0].result;
  assert.equal(replay.kind,'replayed');
  assert.equal((await learning(ids.wis10)).species.experience,18);
  const awards = await sql`SELECT species_xp,family_xp,species_xp_exact::float8 sx,family_xp_exact::float8 fx,learning_wis FROM public.character_familiarity_award WHERE character_id=${ids.wis10} ORDER BY created_at`;
  assert.deepEqual(awards.map(row=>[row.species_xp,row.family_xp]),[[4,2],[5,2],[5,3]]);
  assert(awards.every(row=>row.learning_wis===10 && Math.abs(row.sx-14/3)<1e-9 && Math.abs(row.fx-7/3)<1e-9));
});

test('private backup and familiarity authority deny browser roles', async () => {
  await sql.unsafe(`SET ROLE authenticated; SET test.actor='${owner}';`);
  await assert.rejects(sql`SELECT count(*) FROM public.eng_attr_003_cutover_backup`);
  await assert.rejects(sql`SELECT public.creature_familiarity_apply_reward_internal(${randomUUID()})`);
  await sql.unsafe('RESET ROLE; RESET test.actor;');
  assert.equal((await sql`SELECT has_function_privilege('service_role','public.creature_familiarity_apply_reward_internal(uuid)','EXECUTE') allowed`)[0].allowed,true);
  assert.equal((await sql`SELECT has_function_privilege('authenticated','public.creature_familiarity_apply_reward_internal(uuid)','EXECUTE') allowed`)[0].allowed,false);
});

test('backup access correction removes inherited direct grants without changing before-images', async () => {
  const correction = await readFile(new URL('../../../docs/operations/attribute-redesign-stage-3-backup-access.sql', import.meta.url), 'utf8');
  await sql.unsafe('CREATE ROLE fixture_extra_backup_role; GRANT SELECT,INSERT ON public.eng_attr_003_cutover_backup TO fixture_extra_backup_role');
  const beforeRows = await sql`SELECT source_table,row_key,payload FROM public.eng_attr_003_cutover_backup ORDER BY source_table,row_key`;
  assert.equal((await sql`SELECT has_table_privilege('fixture_extra_backup_role','public.eng_attr_003_cutover_backup','SELECT') allowed`)[0].allowed,true);
  await sql.begin(async tx => tx.unsafe(correction));
  await sql.begin(async tx => tx.unsafe(correction));
  assert.equal((await sql`SELECT has_table_privilege('fixture_extra_backup_role','public.eng_attr_003_cutover_backup','SELECT,INSERT') allowed`)[0].allowed,false);
  assert.equal((await sql`SELECT has_table_privilege('service_role','public.eng_attr_003_cutover_backup','SELECT,INSERT') allowed`)[0].allowed,true);
  assert.deepEqual(await sql`SELECT source_table,row_key,payload FROM public.eng_attr_003_cutover_backup ORDER BY source_table,row_key`,beforeRows);
});

test('small and negative WIS retain value and existing low-level Family minimum', async () => {
  const small=randomUUID(), negative=randomUUID();
  await addCharacter(small,{wis:1}); await addCharacter(negative,{wis:-5});
  for(let i=0;i<25;i+=1) await victory(small);
  assert.equal((await learning(small)).species.experience,101);
  await victory(negative);
  assert.equal((await learning(negative)).species.experience,4);
  const creature=randomUUID();
  await sql`INSERT INTO public.creatures VALUES (${creature},'Wolf',1,'regular',${beast},${wolf})`;
  await sql`UPDATE public.characters SET level=20 WHERE id=${negative}`;
  await sql`INSERT INTO public.node_participation VALUES (${encounter},${creature},${++spawn},${negative},'qualified')`;
  const claim=(await sql`INSERT INTO public.node_reward_claim(encounter_id,creature_id,spawn_seq,character_id) VALUES (${encounter},${creature},${spawn},${negative}) RETURNING id`)[0];
  const result=(await sql`SELECT public.creature_familiarity_apply_reward_internal(${claim.id}) result`)[0].result;
  assert.equal(result.species_xp,1); assert.equal(result.family_xp,1);
});

test('respec campaign freezes cohort, retries refusals and never grants twice',async()=>{
  // Only the wrapper is under test here. Installed D4 authority remains unchanged;
  // this dependency double models its receipt/replay and lifecycle-refusal contract.
  await sql.unsafe(`CREATE TABLE public.fixture_token_receipt(request_id uuid PRIMARY KEY,character_id uuid NOT NULL);
    CREATE FUNCTION public.admin_respec_award(uuid,uuid,uuid,integer,text) RETURNS jsonb LANGUAGE plpgsql AS $stub$
    BEGIN
      IF EXISTS(SELECT 1 FROM public.fixture_token_receipt WHERE request_id=$3) THEN RETURN '{"kind":"replayed"}'::jsonb; END IF;
      IF (SELECT hp FROM public.characters WHERE id=$2)<=0 THEN RETURN '{"kind":"refused","reason":"dead"}'::jsonb; END IF;
      INSERT INTO public.fixture_token_receipt VALUES($3,$2);
      UPDATE public.characters SET respec_points=respec_points+$4 WHERE id=$2;
      RETURN '{"kind":"committed"}'::jsonb;
    END $stub$;`);
  await sql`INSERT INTO public.user_roles VALUES (${owner},'overlord')`;
  const campaign=await readFile(new URL('../../../docs/operations/attribute-redesign-stage-3-respec.sql',import.meta.url),'utf8');
  await sql`UPDATE public.characters SET hp=0 WHERE id=${ids.main}`;
  await sql.begin(async tx=>tx.unsafe(campaign));
  const count=(await sql`SELECT count(*)::int n FROM public.eng_attr_003_respec_cohort`)[0].n;
  const later=randomUUID();await addCharacter(later);
  const first=(await sql`SELECT public.eng_attr_003_award_respec(${owner}) result`)[0].result;
  assert.equal(first.granted,count-1);assert.equal(first.pending,1);
  await sql`UPDATE public.characters SET hp=20 WHERE id=${ids.main}`;
  const retry=(await sql`SELECT public.eng_attr_003_award_respec(${owner}) result`)[0].result;
  assert.deepEqual(retry,{granted:1,pending:0});
  const replay=(await sql`SELECT public.eng_attr_003_award_respec(${owner}) result`)[0].result;
  assert.deepEqual(replay,{granted:0,pending:0});
  assert.equal((await sql`SELECT respec_points FROM public.characters WHERE id=${ids.main}`)[0].respec_points,3);
  assert.equal((await sql`SELECT respec_points FROM public.characters WHERE id=${later}`)[0].respec_points,2);
  assert.equal((await sql`SELECT has_function_privilege('authenticated','public.eng_attr_003_award_respec(uuid)','EXECUTE') allowed`)[0].allowed,false);
  await assert.rejects(sql`SELECT public.eng_attr_003_award_respec(${randomUUID()})`,/unauthorized/);
});
