-- WOV-DIR-ATTR-001 stage 1: approved Creature Identity & Naming V3.
-- Creature UUIDs and every gameplay/reference field are preserved by assertion.
CREATE TABLE public.creature_families (
  id uuid PRIMARY KEY,
  key text NOT NULL UNIQUE,
  display_name text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.creature_families TO authenticated;
GRANT ALL ON public.creature_families TO service_role;
ALTER TABLE public.creature_families ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view creature families" ON public.creature_families
  FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);

CREATE TABLE public.creature_species (
  id uuid PRIMARY KEY,
  key text NOT NULL UNIQUE,
  display_name text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.creature_species TO authenticated;
GRANT ALL ON public.creature_species TO service_role;
ALTER TABLE public.creature_species ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view creature species" ON public.creature_species
  FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);

CREATE TABLE public.creature_identity_v3_backup (
  creature_id uuid PRIMARY KEY,
  previous_name text NOT NULL,
  applied_name text NOT NULL,
  family_key text,
  species_key text,
  variant text,
  backed_up_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.creature_identity_v3_backup TO service_role;
ALTER TABLE public.creature_identity_v3_backup ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.creature_identity_v3_backup IS 'One-time V3 name rollback record; no player or anonymous read access.';

INSERT INTO public.creature_families(id,key,display_name) VALUES
  ('1d765a12-2ca7-599a-a4a8-65656f8cd481','aberration','Aberration'),
  ('0adc121c-4346-5bc6-8a23-9438b82915a2','amphibian','Amphibian'),
  ('503f36b6-ef83-56b8-bd53-b1a12b60584a','arthropod','Arthropod'),
  ('1dbddd97-e28f-5ffb-848e-552a1bd3b987','beast','Beast'),
  ('91916d92-6189-564e-bbd0-8b94e826b5e7','bird','Bird'),
  ('404b75d1-e5d7-5e2b-a565-12cd32ef3509','construct','Construct'),
  ('84e41281-bd9c-5340-95a8-cb52be0dc44e','dragon','Dragon'),
  ('1a307e8e-a8e8-559d-9285-5a2f8d2a76bb','elemental','Elemental'),
  ('43c3a8ec-30a0-5fed-a749-d4a1f6108019','fey','Fey'),
  ('3b563876-82aa-5b08-a3d4-f530d850a013','fish','Fish'),
  ('5e8f0419-3f97-5f7d-a226-0910474d9e5a','humanoid','Humanoid'),
  ('28b564a2-635b-52a1-abe0-09f16e5ac4ed','plant','Plant'),
  ('1e5249fa-2313-5d69-9392-82fe78f5d3f9','reptile','Reptile'),
  ('e63b75b3-dea2-5ee3-8225-d8162049cc7f','spirit','Spirit'),
  ('4c9c77ed-e17d-534c-bf08-e1b2e4e01016','undead','Undead');

INSERT INTO public.creature_species(id,key,display_name) VALUES
  ('5c0254f2-2b46-510e-b25d-ee00d62976e0','air_elemental','Air Elemental'),
  ('17010f06-3cb0-5a2f-a5b3-cb06ddead0d8','animated_mask','Animated Mask'),
  ('ba0a7cb8-bd8a-5779-a13a-cc4d263fc8ee','automaton','Automaton'),
  ('85d3cc29-6b5a-550f-9968-d220af430b93','badger','Badger'),
  ('a185962e-110a-5fc2-b404-4a1aad68fa10','banshee','Banshee'),
  ('7e0ce1da-ca7c-5837-adc7-514d42d2d37e','bear','Bear'),
  ('e42a02fc-96ae-577c-8ad6-99559cb1b5eb','bee','Bee'),
  ('28f91661-de26-5a5a-8d84-ac80b51002cd','beetle','Beetle'),
  ('e9420148-000a-5dda-b962-5d2b285307da','blight','Blight'),
  ('85fec9db-c482-5b44-8c06-0183669b0c6e','boar','Boar'),
  ('5f8f0861-74bc-57e5-8009-e610978adf09','camel','Camel'),
  ('93a6efd3-4a45-56cf-98a9-c3fa2fbea3a1','cat','Cat'),
  ('4863def8-e4d6-53bc-8c77-8c836be58c68','cattle','Cattle'),
  ('134cf434-ce91-5e70-8853-3a140f9c5ab6','centipede','Centipede'),
  ('1922e627-d099-5450-bf46-7b6534bf81ff','coyote','Coyote'),
  ('d9765383-88e9-5b83-9bf4-4d4f545071bd','crab','Crab'),
  ('40287b6f-fbb0-5f49-bf1e-eb552107fbde','crane','Crane'),
  ('e3ab0deb-af7e-5d5a-a8b0-37fb0a4a4244','crow','Crow'),
  ('d68fcd27-4655-59c8-974e-3ec79520b0c1','deer','Deer'),
  ('7e898ad7-2006-55d3-a4a3-f68095425575','dragon','Dragon'),
  ('7efff475-d93e-5ce9-bb54-1642ed63b58a','dryad','Dryad'),
  ('18a80fbe-4a26-52cf-90ac-99e1cad6cdca','dwarf','Dwarf'),
  ('f774c0a4-ddbf-5970-8a53-c9ea9c444828','eagle','Eagle'),
  ('cabb7061-f5af-5e29-ab37-5d8a92193fa1','earth_elemental','Earth Elemental'),
  ('f765f667-9411-544a-850c-fade073e9763','eel','Eel'),
  ('735349d6-bdf6-55b9-a00b-da575fc58909','elf','Elf'),
  ('e2051969-e831-5fba-b3bd-83b341d4c8b7','eye_horror','Eye Horror'),
  ('78da5b04-50b9-5094-b138-53bef689bd92','finch','Finch'),
  ('bc0c725a-5bd8-5048-b631-790dd40dc232','fire_elemental','Fire Elemental'),
  ('64f82ab6-1cae-5d86-a760-adddf675366b','fox','Fox'),
  ('26c1c0e3-283e-5591-8521-78577ff54110','fungus','Fungus'),
  ('f0a84672-821b-5c9c-a43e-a9c2dd3e1fb0','ghost','Ghost'),
  ('bb459f79-2b62-5cb8-ad9d-89606810a112','ghoul','Ghoul'),
  ('787bf063-77a6-5fca-bf3a-55f48adb7945','giant','Giant'),
  ('5e18573b-cdea-5854-a6a0-5fae02583d46','goat','Goat'),
  ('cb6ae0c0-8805-59b6-8da0-3a7ce160c0be','goblin','Goblin'),
  ('2520ecae-352c-5d6f-ad5c-e72a12ac958d','golem','Golem'),
  ('094a848e-0226-5048-853e-0ae407072977','goose','Goose'),
  ('f32d0736-19bf-5976-9d7e-511c57b2ee56','gopher','Gopher'),
  ('1cc19042-adde-5dd8-92e9-083877c1f78c','grouse','Grouse'),
  ('9b35399c-a30d-5ce3-a7dd-6e2f2f65991d','gull','Gull'),
  ('c6fe37ea-0daf-54ce-8564-2d93405b4477','hare','Hare'),
  ('f85a1d3c-6434-50ed-a76b-aa473cd45fbc','hawk','Hawk'),
  ('effe4e0f-3d27-5679-b53f-83554c815e16','heron','Heron'),
  ('6d863094-1ed6-5e06-b8d4-d6b10a251fa0','hound','Hound'),
  ('4eb0db99-c560-56e3-ba3c-5cfa93a24db1','human','Human'),
  ('d48f6c9c-a05b-5bac-acdd-09ee8de35e42','hyena','Hyena'),
  ('dcdcdbc8-7a49-58df-b1b3-3d7082e4de4d','ice_elemental','Ice Elemental'),
  ('d72c168d-1bee-54cb-b2a8-f14c7f7d050b','jackal','Jackal'),
  ('8e9a8815-1a8e-5b4d-bedc-00d84b687145','jay','Jay'),
  ('4472e2fd-0ae4-5296-bea4-f110bbcf9013','kobold','Kobold'),
  ('9e834f17-e2a8-560b-9665-0f3bc618ce5d','lamprey','Lamprey'),
  ('c5c6f2a5-9d54-56fb-b62c-ead02b787981','lizard','Lizard'),
  ('e62b3869-d6a3-577b-973c-a05534feb4a7','marmot','Marmot'),
  ('0f35454a-e66f-5a13-aaf1-a9835b4c5b06','midge','Midge'),
  ('a89cdf95-98e8-54ef-b2cc-7853f10895b3','moth','Moth'),
  ('259b80cc-778e-55b1-86fc-a2cec0624cd3','osprey','Osprey'),
  ('150382f1-9282-5701-8470-6cc26812be72','ostrich','Ostrich'),
  ('3b151686-7faa-56fa-b8f3-3bc68545b5aa','owl','Owl'),
  ('e0cc1787-cba9-5516-baae-b1ec8b0aaf51','pheasant','Pheasant'),
  ('e767d22a-96ff-55ee-b983-097bbbf3c989','rat','Rat'),
  ('9415969e-50da-50c1-86ab-2607a350074c','salamander','Salamander'),
  ('7813de75-409c-5f42-868c-05c6b571ab8e','scorpion','Scorpion'),
  ('f26e393d-4437-57cc-8a71-770b0789d779','sheep','Sheep'),
  ('440f46a7-0260-5e0a-b7ca-f09733c390e9','skeleton','Skeleton'),
  ('b3ad4c88-231a-5b92-81cb-802cec264dec','snake','Snake'),
  ('d97525e6-9aac-57aa-8bb6-31f966f44cc2','spider','Spider'),
  ('55ac9e31-197b-5828-a764-bd9b68b8cba3','sprite','Sprite'),
  ('e19d7e19-b772-50f3-8140-6a5340b557e8','squirrel','Squirrel'),
  ('3e6ebb84-9f65-57b4-bdd9-9ea2b1073a1a','thrush','Thrush'),
  ('9f65bb83-43f0-5462-8763-84b06a41ec16','toad','Toad'),
  ('51523b51-631d-5b12-a61c-5b28c2d3003d','treant','Treant'),
  ('d0cd126c-0ea9-500b-bcc5-870bd16cf1d8','troll','Troll'),
  ('169fb55e-93e9-5180-94fd-698b3d1ed9f7','turtle','Turtle'),
  ('1c928350-3306-5cce-8fbb-1464f4a21830','vine','Vine'),
  ('2d91ecca-e058-5ccb-9e61-f6d5a783f9d7','vole','Vole'),
  ('7e699ee0-d757-5ff0-935b-17e41d6c7bfe','vulture','Vulture'),
  ('bc50e500-f705-5ae5-8411-b59424fd7f7b','warbler','Warbler'),
  ('e7d19f98-364e-57f8-a98f-8fbc3a77f9ed','wisp','Wisp'),
  ('6c8fd031-2256-50ef-a203-93dda63427ae','wolf','Wolf'),
  ('bef68252-55e9-56dd-9a7c-81515b4616c3','wraith','Wraith'),
  ('a2deffad-6433-5df9-aa24-e5d4b2c1713e','zombie','Zombie');

ALTER TABLE public.creatures ADD COLUMN family_id uuid REFERENCES public.creature_families(id),
  ADD COLUMN species_id uuid REFERENCES public.creature_species(id),
  ADD COLUMN variant text;
CREATE INDEX creatures_family_id_idx ON public.creatures(family_id);
CREATE INDEX creatures_species_id_idx ON public.creatures(species_id);
COMMENT ON COLUMN public.creatures.family_id IS 'Stable gameplay Family identity; independent of display name.';
COMMENT ON COLUMN public.creatures.species_id IS 'Stable Species identity shared across Families when appropriate; independent of display name.';
COMMENT ON COLUMN public.creatures.variant IS 'Optional real natural/lore variation; empty by default and not a Species identity.';

CREATE TEMP TABLE creature_identity_v3_map (
  creature_id uuid PRIMARY KEY, previous_name text NOT NULL, new_name text NOT NULL,
  rarity public.creature_rarity NOT NULL, is_humanoid boolean NOT NULL, level integer NOT NULL,
  family_key text, species_key text, variant text
) ON COMMIT DROP;
INSERT INTO creature_identity_v3_map VALUES
  ('16d34f0d-8e01-433e-a575-b9ad1c1321ed','Abyssal Arcanist','Abyssal Arcanist','rare',true,32,'humanoid',NULL,NULL),
  ('8e0ed521-cd4b-463f-a53f-94a0c6f88e1f','Abyssal Remnant','Eye Horror','regular',false,45,'aberration','eye_horror',NULL),
  ('df33b7d1-44db-48a4-a80b-2d86657cc6ce','Aelthir the Rootbound Seer','Aelthir the Rootbound Seer','boss',true,35,'fey','dryad',NULL),
  ('4e642bee-e071-4805-9791-962fba3e336b','Alpha Veldt-Cat','Cat','rare',false,3,'beast','cat',NULL),
  ('7c54f0dd-3925-4252-b189-2ecf2fb3c8b8','Amber Wind-Serpent','Snake','regular',false,30,'reptile','snake',NULL),
  ('43ded65d-ea9f-494a-9840-688c4bdc2028','Amber-Coil Viper','Snake','regular',false,33,'reptile','snake',NULL),
  ('d5879ea7-ab91-4ae4-ad4a-e604c7bd80f5','Amber-Pelt Ravager','Amber-Pelt Ravager','regular',false,34,'beast',NULL,NULL),
  ('4d4f3e4a-6618-4b8d-a09e-f8dce02c8050','Amber-Tail Cougar','Cat','regular',false,35,'beast','cat',NULL),
  ('897b4bf3-6b82-48eb-b473-a0141391b6ac','Ancient Peak-Wisp','Ancient Peak-Wisp','rare',false,15,'spirit','wisp',NULL),
  ('3da8df78-e525-49b1-ae47-f650cfa85af1','Ancient Plains-Crag','Ancient Plains-Crag','rare',false,34,'elemental','earth_elemental',NULL),
  ('2a27e391-c4b6-4ae3-9871-dc8a35786f0d','Ancient Tusker-Gorgit','Ancient Tusker-Gorgit','rare',false,18,'beast',NULL,NULL),
  ('e05a88dc-2aa9-4bcf-a6a7-1c2820a66e07','Ancient Vault Sentry','Ancient Vault Sentry','regular',false,40,'construct','automaton',NULL),
  ('3a483ae8-ed3f-40b9-8dad-3518d8eaae36','Ancient Verge Buck','Deer','regular',false,5,'beast','deer',NULL),
  ('1e876394-61b2-4b3a-933f-5a8182eba6f7','Animated Comic Mask','Comic Mask','regular',false,31,'construct','animated_mask',NULL),
  ('39e374c8-041f-4226-b6b0-f68f9352cdb3','Animated Tragic Mask','Tragic Mask','regular',false,32,'construct','animated_mask',NULL),
  ('63b079b1-58c3-40fd-8924-339d61833766','Apex Shard-Cat','Cat','rare',false,39,'beast','cat',NULL),
  ('a765e74c-8eff-40dc-ab7e-50627c2188fb','Ash-Feather Vulture','Vulture','regular',false,15,'bird','vulture',NULL),
  ('1ae742ed-ce8a-4e7b-a7f5-b49206b43c19','Ash-Walker Scavenger','Ash-Walker Scavenger','regular',true,39,'humanoid',NULL,NULL),
  ('2479e152-4d6c-486f-a5ff-c1d77bf571bb','Ashbound Gaoler','Ashbound Gaoler','regular',true,33,'humanoid',NULL,NULL),
  ('619f834d-bd81-4f4c-bc70-007e98e208c7','Ashbound Gaoler','Ashbound Gaoler','regular',true,32,'humanoid',NULL,NULL),
  ('4b2b185e-e558-4fc8-a773-79a8ff3a95a9','Ashen-Mist Stag','Deer','regular',false,10,'beast','deer',NULL),
  ('18a7bcb0-d4a5-4f01-999f-f5afecb8de6f','Ashen-Rise Scavenger','Ashen-Rise Scavenger','regular',true,15,'humanoid',NULL,NULL),
  ('3d1189cb-06e8-44e6-80f0-ef09c021ca62','Aureth, the Returning Flame','Aureth, the Returning Flame','boss',false,42,'elemental','fire_elemental',NULL),
  ('2dd40d87-9071-42ed-b1e2-a528caa10d56','Azure-Tipped Hare','Hare','regular',false,4,'beast','hare',NULL),
  ('8c7b4ddc-dcec-44a2-bbcb-b5e837c86873','Basalt-Scale Crawler','Lizard','regular',false,14,'reptile','lizard',NULL),
  ('02ed11db-dbe3-4baf-a797-1132bb555696','Blackstone Captain','Blackstone Captain','rare',true,28,'undead','skeleton',NULL),
  ('b36cf1b3-6be4-4f65-8d9d-1643dbbebe32','Blade-Carrying Usher','Blade-Carrying Usher','regular',true,33,'humanoid',NULL,NULL),
  ('8e6191ab-7e64-4334-ab80-52a92d77a784','Blazing Hermit','Blazing Hermit','regular',true,40,'humanoid',NULL,NULL),
  ('b888670d-7e6e-4645-82ec-6afb7a621245','Blight-Bound Reaver captive','Blight-Bound Reaver','regular',true,29,'plant','blight',NULL),
  ('8b607c13-543d-48e3-8086-a6dc5e64f6f0','Blighted Bark-Shell','Blighted Bark-Shell','regular',false,4,'spirit',NULL,NULL),
  ('db88a165-464e-4ad3-a0af-10bfe53aafc3','Blighted Silk-Weaver','Silk-Weaver Dryad','rare',true,30,'fey','dryad',NULL),
  ('83ebdfab-b712-443e-925b-3257113247a4','Blighting Hermit','Blighting Hermit','rare',true,5,'humanoid',NULL,NULL),
  ('2ce7c3e3-5546-44a5-bd33-3686cd99805a','Bloated Castle Rat','Rat','regular',false,29,'beast','rat',NULL),
  ('82806d02-e219-4c06-b07b-b5a5499fc9f9','Bloated Castle Rat','Rat','regular',false,30,'beast','rat',NULL),
  ('a8686a8c-ec43-4e16-8a34-c7fdf6742b9a','Bloated Castle Rat','Rat','regular',false,29,'beast','rat',NULL),
  ('75f208fc-0c16-474e-b082-af286ef1e33f','Blooted Broodmother','Spider','rare',false,31,'arthropod','spider',NULL),
  ('78116dbd-b0bc-4ce8-82d2-2e63793f888c','Blue-Winged Jay','Jay','regular',false,5,'bird','jay',NULL),
  ('3477c70a-fb47-4733-81a3-96a988ed8414','Bog-Trotter Scavenger','Bog-Trotter Scavenger','regular',true,12,'humanoid',NULL,NULL),
  ('8f2753b5-e8fd-4e71-b9e6-d40002c30952','Bramble-Back Weaver','Spider','regular',false,26,'arthropod','spider',NULL),
  ('05f5e46e-0cb8-4929-b5b3-b291b7fbdf5e','Briar-Heart Behemoth','Briar-Heart Behemoth','rare',false,29,'plant','treant',NULL),
  ('83beae88-3780-4e84-8db4-37b3c2aee588','Brier-Sprite Skirmisher','Brier-Sprite Skirmisher','regular',false,27,'fey','sprite',NULL),
  ('a4204349-3274-48ec-b27c-82d0f0972515','Brine-Scarred Marauder','Brine-Scarred Marauder','regular',true,27,'humanoid',NULL,NULL),
  ('6a7db2b6-0e21-4a09-b556-e2fe9f3a62cb','Brine-Shell Pincher','Crab','regular',false,5,'arthropod','crab',NULL),
  ('734d0ae9-4fe5-4064-997f-618b1bc5153e','Bristle-Back Grouse','Grouse','regular',false,3,'bird','grouse',NULL),
  ('36d53f70-7e1f-41ee-a837-e66cb54013b7','Bristleback Shoat','Boar','regular',false,5,'beast','boar',NULL),
  ('58eadcbc-9968-4065-bb68-5db06236eac2','Bristleback Shoat','Boar','regular',false,5,'beast','boar',NULL),
  ('b39dbcef-0b86-4d82-8257-11bb59d10baa','Camp Mastiff','Hound','regular',false,8,'beast','hound',NULL),
  ('aedea2d8-cea5-405b-9ac8-0ffc85fc47f9','Canopy Striker','Canopy Striker','regular',true,4,'humanoid',NULL,NULL),
  ('af112537-88d8-4494-8eb7-5eadd34eb92e','Canyon Marauder','Canyon Marauder','regular',true,17,'humanoid',NULL,NULL),
  ('0453632f-9344-4abd-b10d-92d4130b77f5','Canyon Prowler','Canyon Prowler','regular',false,15,'beast',NULL,NULL),
  ('6e089e70-4755-4624-b11d-c27b40b13a72','Canyon Ravager Scout','Canyon Ravager Scout','regular',true,20,'humanoid',NULL,NULL),
  ('56fc4248-447e-4a65-9c61-7e74e08d797f','Carrion Vulture','Vulture','regular',false,23,'bird','vulture',NULL),
  ('f315e39e-727e-4408-85ac-3a3d4947723e','Catchpit Tormentor','Catchpit Goblin Tormentor','regular',true,31,'humanoid','goblin',NULL),
  ('007d1d8c-1d80-4895-95bc-db644c30dfb2','Cavern Scavenger','Cavern Goblin Scavenger','regular',true,30,'humanoid','goblin',NULL),
  ('3c2ff053-1db1-4d95-b279-cfda33f1988d','Cedar-Singe Fox','Fox','regular',false,12,'beast','fox',NULL),
  ('2786bb0a-c0d4-4d15-85e5-8f062d2568ab','Chained Prisoner','Chained Prisoner','regular',true,32,'humanoid',NULL,NULL),
  ('9f31b0a6-2628-428c-bfa1-8df515ed2889','Chained Prisoner','Chained Prisoner','regular',true,33,'humanoid',NULL,NULL),
  ('11ee0a8d-0aab-402d-9ffb-f85c9fdf6aa2','Cinder-Crest Python','Snake','regular',false,40,'reptile','snake',NULL),
  ('5f6aaace-6ddc-473b-b8b1-9dfec951a007','Cinder-Scale Serpent','Snake','regular',false,32,'reptile','snake',NULL),
  ('8532ad51-cbc7-43ff-bf49-94ca46f12ec1','Cinder-Shell Beetle','Beetle','regular',false,19,'arthropod','beetle',NULL),
  ('88c561e6-2563-4155-afa8-893205abbb8f','Cinder-Shell Scorpid','Scorpion','regular',false,38,'arthropod','scorpion',NULL),
  ('0b1b8b58-4e64-4cef-b71f-24504ac62944','Cinder-Swift Bird','Bird','regular',false,10,'bird',NULL,NULL),
  ('d04edb45-f2ad-47bf-bd7c-85b42f94dbee','Cloud-Leopard of the Rise','Cat','rare',false,14,'beast','cat',NULL),
  ('182107d0-d710-4c8f-aa35-ecc961df173c','Coast Guard Renegade','Coast Guard Renegade','regular',true,10,'humanoid',NULL,NULL),
  ('c5c4c7f0-a46b-403d-b86b-1dc6cdc3f49e','Coast Gull','Gull','regular',false,6,'bird','gull',NULL),
  ('7708fc46-2476-4674-a324-8b81b986a319','Coastline Scavenger','Coastline Scavenger','regular',true,28,'humanoid',NULL,NULL),
  ('fc9d9540-00b0-4c6d-aff5-6fc2d9fe6206','Copper-Feather Hawk','Hawk','regular',false,20,'bird','hawk',NULL),
  ('a7b935f1-5b48-4d8f-acdd-8cb60afe0299','Copper-Fur Vole','Vole','regular',false,4,'beast','vole',NULL),
  ('9e616c0f-c6d9-4672-901b-2b052b2782c8','Corrupted Royal Guard','Corrupted Royal Guard','rare',true,30,'humanoid',NULL,NULL),
  ('ff548f6e-87f7-453e-801f-37238744f5b2','Corrupted Royal Guard','Corrupted Royal Guard','rare',true,30,'humanoid',NULL,NULL),
  ('70426f33-5c77-4324-9d5d-72003d7e6652','Corvane, the Silenced Maestro','Corvane, the Silenced Maestro','boss',true,25,'humanoid',NULL,NULL),
  ('f7fac0d0-546f-4c4b-b5f6-852b3aec2375','Crag-Hoof Grazer','Goat','regular',false,35,'beast','goat',NULL),
  ('ab9d0054-dbce-4ac0-a7df-47c8dacb5bf5','Crag-Hopper Goat','Goat','regular',false,17,'beast','goat',NULL),
  ('9286e4ab-8ee4-474f-be8e-df61b5eed631','Crag-Shadow Wolf','Wolf','regular',false,13,'beast','wolf',NULL),
  ('50af2a1f-616f-4f00-b380-00781b4e3126','Crag-Stalker Bear','Bear','regular',false,38,'beast','bear',NULL),
  ('206c6a0c-de95-40b9-a9c6-5700d925c532','Crag-Troll Wanderer','Crag-Troll Wanderer','rare',false,33,'humanoid','troll',NULL),
  ('7a3b2614-7469-40ff-89c5-5949ed0ffddf','Crazed Castaway','Crazed Castaway','regular',true,8,'humanoid',NULL,NULL),
  ('bdc57f07-6302-4da3-ae4a-69f23edc3538','Crazed Relic-Hunter','Crazed Relic-Hunter','regular',true,27,'humanoid',NULL,NULL),
  ('076700e5-487e-46fb-a76c-a0fa23456a62','Crimson-Feathered Strigid','Owl','regular',false,30,'bird','owl',NULL),
  ('082682a1-f8f4-4020-814a-bbc017cb15e8','Crystal-Back Weaver','Spider','regular',false,41,'arthropod','spider',NULL),
  ('94e4b0f0-3920-47e1-95a1-3899eda8daa5','Curious Acolyte','Curious Acolyte','regular',true,44,'humanoid',NULL,NULL),
  ('bc27f4ba-5356-4be2-ac3f-511b882098a5','Dead Sentry','Dead Sentry','regular',false,36,'undead','skeleton',NULL),
  ('c8895e8b-b672-47f6-b452-fb6fce406699','Dead Sentry','Dead Sentry','regular',false,36,'undead','skeleton',NULL),
  ('f485dfc2-5fe4-457e-8b5b-4acf4f46552b','Dead Sentry','Dead Sentry','regular',false,28,'undead','skeleton',NULL),
  ('3d8f359e-8710-4582-b687-93ebf8363871','Deep-Chitin Stalker','Spider','regular',false,40,'arthropod','spider',NULL),
  ('8a12c1e2-486d-43c7-ad94-57e09da316db','Deep-Iron Sentinel','Deep-Iron Dwarf Sentinel','regular',true,36,'humanoid','dwarf',NULL),
  ('c7f700e8-8f98-4a1f-941b-d079b9d3ba8c','Delirious Hermit','Delirious Hermit','regular',true,25,'humanoid',NULL,NULL),
  ('779cc954-b699-41f2-8a7e-c01e1ab37a5f','Desperate Peasant','Desperate Peasant','regular',true,2,'humanoid',NULL,NULL),
  ('054360b5-672d-47b1-9906-f8e286a2e332','Disgraced Standard-Bearer','Disgraced Standard-Bearer','regular',true,26,'spirit','ghost',NULL),
  ('822c2db1-5b7d-4e91-a548-f67f42ee52c8','Disgraced Standard-Bearer','Disgraced Standard-Bearer','regular',true,37,'spirit','ghost',NULL),
  ('f02bd0ba-852e-4d20-996c-f935e085476a','Distant Memory Flicker','Distant Memory Flicker','regular',false,45,'spirit','wisp',NULL),
  ('f78f2ad4-e7f0-4c65-a7bd-3845ced64960','Drowned Shambler','Drowned Shambler','regular',true,10,'undead','zombie',NULL),
  ('185e3f68-c2de-4f78-b559-032c3157619c','Dry-Hoof Goat','Goat','regular',false,18,'beast','goat',NULL),
  ('7cf93c18-2905-4998-9400-e4aad353cdf8','Dune-Stalker Scorpion','Scorpion','regular',false,16,'arthropod','scorpion',NULL),
  ('5f7c29f9-d959-41c5-8f5b-48be1f6d7ee5','Dusk-Fur Hyena','Hyena','regular',false,4,'beast','hyena',NULL),
  ('7a129994-87e6-4b17-a56f-1bad2868fb26','Dust Elemental','Dust Elemental','regular',false,18,'elemental','air_elemental',NULL),
  ('0279d4ff-d4ca-48d9-9e43-cbb3719cf029','Dust-Adder','Snake','regular',false,4,'reptile','snake',NULL),
  ('a8a3fd96-c82c-4222-a91b-b8c95f3e4a14','Dust-Choked Wraith outdoor','Dust-Choked Wraith','regular',false,32,'spirit','wraith',NULL),
  ('7071ae8e-16bd-4521-a980-1cb13ce83655','Dust-Coated Automaton','Dust-Coated Automaton','regular',false,42,'construct','automaton',NULL),
  ('d57bc865-412e-4587-abba-6cedbd316707','Dust-Devil Elemental Rose','Dust-Devil Elemental Rose','regular',false,33,'elemental','air_elemental',NULL),
  ('5273fb2c-08de-45bb-a185-f2d65e9d7e4d','Dust-Eater Beetle','Beetle','regular',false,38,'arthropod','beetle',NULL),
  ('a0ee2f84-7a08-4195-ac22-6c8bf49c2c9e','Dust-Hopper','Dust-Hopper','regular',false,16,'beast',NULL,NULL),
  ('9ba4c824-20ae-4472-adbd-1a3143efdd40','Dust-Walker Scout','Dust-Walker Scout','regular',true,35,'humanoid',NULL,NULL),
  ('2f6d10f9-acde-416b-9a6f-3ef14da00a5b','Dust-Wing Vulture','Vulture','regular',false,16,'bird','vulture',NULL),
  ('fa3415f3-b70a-4be9-9259-d6dfb97a0827','Ebon-Thorn Acolyte','Ebon-Thorn Acolyte','regular',true,30,'humanoid',NULL,NULL),
  ('8a911161-d132-4b0e-8680-8ecf8f8c9e1c','Echo-Bound Crusader','Echo-Bound Crusader','regular',true,45,NULL,NULL,NULL),
  ('9e9b1212-aa04-4d32-bbfd-ef70bc853723','Echo-Hollow Creeper','Echo-Hollow Creeper','regular',false,41,NULL,NULL,NULL),
  ('7d3d3caf-8d81-4f5b-a14c-7838ee4a4c7d','Echo-Pulse Warden','Echo-Pulse Warden','rare',false,41,'construct','automaton',NULL),
  ('9dfceb1a-8b56-4e54-b28a-5c4d3145590d','Echo-Wraith','Echo-Wraith','regular',false,31,'spirit','ghost',NULL),
  ('3f20ba11-e970-42bc-b019-55bad65efff8','Echoing Flutist','Echoing Flutist','regular',false,32,'spirit','ghost',NULL),
  ('befc597f-d3ac-4796-bc81-da065be11f93','Echoing Lutenist','Echoing Lutenist','regular',true,34,'spirit','ghost',NULL),
  ('f39fbeba-144e-4b1a-bfe3-ac3e0886c31f','Edge-Wood Fox','Fox','regular',false,3,'beast','fox',NULL),
  ('d1a25430-a66a-4fd9-a131-e974ce24c112','Elder Flame-Guard','Elder Flame-Guard','rare',true,41,'humanoid',NULL,NULL),
  ('fa74169a-27ac-461f-b7b0-2a1e41276475','Elderwood Stag','Deer','regular',false,4,'beast','deer',NULL),
  ('8aa8f3d2-f5f5-46bf-a208-a2a48def4500','Ember-Feather Owl','Owl','regular',false,11,'bird','owl',NULL),
  ('b389b7e9-7e85-4303-aa2e-e9cd2318f3d8','Ember-Maned Stalker','Ember-Maned Stalker','regular',false,41,'beast',NULL,NULL),
  ('4d863573-1d74-47d7-84b4-652419ab16a2','Emberspark Wisp','Emberspark Wisp','regular',false,39,'elemental','fire_elemental',NULL),
  ('cb9d5aea-3c86-4bd5-ae5c-cdbcc990ae5d','Enraged Sun-Gazer','Enraged Sun-Gazer','rare',false,19,NULL,NULL,NULL),
  ('36c21e34-1856-4cae-ad41-3916a06f1527','Enthralled Dervish','Enthralled Dervish','regular',true,35,'humanoid',NULL,NULL),
  ('965c646e-3b4f-4c91-a0c8-c5c7515202e5','Enthralled Soprano','Enthralled Soprano','regular',true,34,'humanoid',NULL,NULL),
  ('0115340f-2692-4a8b-bf96-9d7b065641a1','Extinguished Soul','Extinguished Soul','regular',false,30,'spirit','ghost',NULL),
  ('b5763ea9-c669-4b22-82d8-0ae80e38b78a','Faceless Woodsman','Faceless Woodsman','regular',false,26,'plant','blight',NULL),
  ('44e84b37-335f-4d52-9b4f-9916176bd851','Fallen Blackstone Knight','Fallen Blackstone Knight','regular',true,30,'undead','skeleton',NULL),
  ('93d7b6a5-a964-4407-b925-0b4a41b9a4fb','Fallen Blackstone Knight','Fallen Blackstone Knight','regular',true,28,'undead','skeleton',NULL),
  ('a728ab57-2dbb-4017-93a0-e06defbcfb36','Fallen Blackstone Knight','Fallen Blackstone Knight','regular',true,29,'undead','skeleton',NULL),
  ('f13ebb67-6d4e-4a37-b2ba-171fa5c5ff50','Fallen Blackstone Knight','Fallen Blackstone Knight','regular',true,30,'undead','skeleton',NULL),
  ('f37f775b-18a0-4e06-bf46-fedb03f0a3b5','Fallen Blackstone Knight','Fallen Blackstone Knight','regular',true,28,'undead','skeleton',NULL),
  ('f7c91fb6-64e0-45de-a306-7bb32ddbf937','Fallen Blackstone Knight','Fallen Blackstone Knight','regular',true,28,'undead','skeleton',NULL),
  ('6887db70-1bbe-42a2-b874-0e9fa0ba1b78','Fen-Cutter Mudcrab','Crab','regular',false,11,'arthropod','crab',NULL),
  ('f5f12cfc-b2e4-4f4a-bf58-341a0aeab325','Fen-Dweller Scavenger','Fen-Dweller Scavenger','regular',true,14,'humanoid',NULL,NULL),
  ('369840b3-5efb-4775-a7b3-7b31a646568e','Feral Brass Scuttler','Feral Brass Scuttler','regular',false,40,'construct','automaton',NULL),
  ('5aae11f5-801c-486a-9a32-dabcf7d8e8c5','Feral Mourn-Boar','Boar','regular',false,30,'beast','boar',NULL),
  ('95ee7b95-555d-4f7e-99dc-014299dfae11','Feral Sheep-Dog','Hound','regular',false,2,'beast','hound',NULL),
  ('2c0d97c6-2a4c-44cf-a3e6-897a6dd81665','Fern-Crested Skink','Lizard','regular',false,4,'reptile','lizard',NULL),
  ('31786ffd-9f3c-42c0-886a-310f4dbc5f6f','Field Rat','Rat','regular',false,4,'beast','rat',NULL),
  ('386f77ea-2b1b-4d74-aeb8-5bff59a271aa','Flicker-Wing Midge Swarm','Midge Swarm','regular',false,12,'arthropod','midge',NULL),
  ('ba3e89e1-5bbd-4ca4-bacf-a31e0bc275b6','Flurry-Pounce Lynx','Cat','regular',false,39,'beast','cat',NULL),
  ('484201af-9ea2-40c3-ab88-a99145b99afa','Forest Lurker','Forest Lurker','regular',true,5,'humanoid',NULL,NULL),
  ('1cca6d1a-a01a-4d4e-9467-2cc56ce4256e','Forsworn Guard','Forsworn Guard','regular',true,35,'spirit','ghost',NULL),
  ('f8d0cfb1-bc4e-4ccb-8546-f4ee740db065','Frost-Bound Eyrie-Guard','Eagle','regular',false,37,'bird','eagle',NULL),
  ('52bcb020-55f5-4ce6-898d-fd858e63d7d5','Frost-Peak Howler','Wolf','regular',false,24,'beast','wolf',NULL),
  ('210b5211-1ea9-4ff2-b106-6f702622f5c6','Frost-Peak Owl','Owl','regular',false,25,'bird','owl',NULL),
  ('40fb3be8-7d9f-48af-850a-aa09776e0af5','Frost-Peak Owl','Owl','regular',false,20,'bird','owl',NULL),
  ('5de01afe-b979-41b2-b82d-b24a5aaf0687','Frost-Stair Sentry','Frost-Stair Sentry','regular',true,21,'humanoid',NULL,NULL),
  ('a8eada0a-d486-4d63-a0c2-1d1fa05663d2','Frost-Wool Ram','Ram','regular',false,23,'beast','sheep',NULL),
  ('29f9fd93-2bb6-4eda-975a-5f62e600057a','Fungal Gatherer','Fungal Gatherer','regular',true,30,'humanoid',NULL,NULL),
  ('e94afe8c-060d-4b89-bceb-eb16116f933e','Gale-Crested Serpent','Snake','regular',false,32,'reptile','snake',NULL),
  ('5f11ed4c-48c5-4340-8107-0c8e7e1bbcc4','Gallows Alpha','Four-Headed Hound','rare',false,33,'beast','hound',NULL),
  ('106df9bb-ac7a-451c-8f23-d96496667459','Gallows Hound','Gallows Hound','regular',false,33,'undead','hound',NULL),
  ('63720611-453b-425e-8342-428458262ac9','Gallows Hound','Gallows Hound','regular',false,33,'undead','hound',NULL),
  ('e668e860-ce82-4e2b-a181-3725c1c0b3d7','Gargantuan Keystone Mask','Keystone Mask','regular',false,33,'construct','animated_mask',NULL),
  ('4d2ebc5f-5cca-4495-89b2-0314bd7fda79','Ghost-Tail Eel','Eel','regular',false,14,'fish','eel',NULL),
  ('fbd37aa6-12b5-46dc-84f5-8e390f78d456','Ghost-Tail Fox','Fox','regular',false,4,'beast','fox',NULL),
  ('70c36473-8028-446e-bed7-92881f90d5a9','Giant Moss-Back Toad','Toad','rare',false,12,'amphibian','toad',NULL),
  ('48a2e240-e206-4cfb-9f91-17345d9237cf','Gilded Hart','Deer','rare',false,5,'beast','deer',NULL),
  ('2d993b0f-8f82-4d2d-9e0e-4eaa43faed08','Gilded Meadow Stag','Deer','regular',false,1,'beast','deer',NULL),
  ('e3216de1-c025-4513-9ba2-e012949fa95f','Gilded Pheasant','Pheasant','regular',false,3,'bird','pheasant',NULL),
  ('2252eac6-3fbf-4244-9ae4-ea0bba2ce9d0','Gilded Sky-Sovereign','Bird','rare',false,20,'bird',NULL,NULL),
  ('179289b7-31b2-4044-bdd9-5416977da7c1','Girdle-Stone Behemoth','Girdle-Stone Behemoth','rare',false,40,'construct','golem',NULL),
  ('394198ad-8e54-4a66-8a02-acf9f4ef686b','Glacial Monolith','Glacial Monolith','rare',false,39,'elemental','ice_elemental',NULL),
  ('cc102ae7-2fe0-4e9a-933b-c80bf655c2a7','Glass-Eater Skitterer','Lizard','regular',false,40,'reptile','lizard',NULL),
  ('a12843d0-31c6-4a83-a682-f039647c7c7b','Glass-Feather Owl','Glass-Feather Owl','regular',false,30,'bird','owl',NULL),
  ('7e162e87-e3c4-4fe7-b77c-bc7d28e7663f','Glass-Shard Weaver','Glass-Shard Weaver','regular',false,36,'elemental','earth_elemental',NULL),
  ('940bff57-4308-4b3d-9480-bc30bf021964','Glass-Step Marauder','Glass-Step Marauder','regular',true,40,'humanoid',NULL,NULL),
  ('717a6658-7244-4c39-8871-1d87f389f298','Glass-Step Nanny','Goat','regular',false,35,'beast','goat',NULL),
  ('7c7b9983-29ff-4f22-8e72-6e0e0af10277','Glass-Wing Diver','Eagle','regular',false,38,'bird','eagle',NULL),
  ('9bc7d7e1-0ed3-4e8c-a699-76bc578f2a6f','Glimmer-Seed Squirrel','Squirrel','regular',false,3,'beast','squirrel',NULL),
  ('40879497-9803-48d3-ad31-88b228f77a4d','Glinting Jackal','Jackal','regular',false,34,'beast','jackal',NULL),
  ('cd6015a0-7bde-468a-bad6-79ab1f2c217b','Gloom-Stalk Panther Bird','Cat','regular',false,26,'beast','cat',NULL),
  ('7514052b-91bc-43db-a58f-093b05f89a2f','Gloom-Stalker Scout','Gloom-Stalker Dark Elf Scout','regular',true,32,'humanoid','elf',NULL),
  ('2504fc12-bf6d-445c-ad1b-a619c2d527b1','Gloom-Stalker Widow','Spider','regular',false,30,'arthropod','spider',NULL),
  ('3f8118d4-704d-453e-b410-14b43a6d9ae6','Gnarl-Root Horror','Gnarl-Root Horror','rare',false,27,'plant','treant',NULL),
  ('c1172911-498c-48ed-9a6e-ad2438291e1e','Golden Mirage Spirit','Golden Mirage Spirit','rare',false,35,'spirit','ghost',NULL),
  ('d1a3b7f8-1b2b-4211-958a-f3e487c6d5f6','Gossamer Drake','Drake','regular',false,2,'dragon','dragon',NULL),
  ('581387d7-6c0e-44b5-a360-a72cc5cfa780','Gossamer Hare','Hare','rare',false,2,'beast','hare',NULL),
  ('33f032c3-d74f-4892-961e-39eec1f3f8ac','Grain-Thief Rodent','Rat','regular',false,4,'beast','rat',NULL),
  ('08715df0-5c08-4a02-a434-81f4252f0c06','Grand Stage-Warden','Grand Stage-Warden','regular',true,35,'humanoid',NULL,NULL),
  ('76234dbd-c176-4722-aa08-446ee3d15a22','Granite Crag-Leaper','Goat','regular',false,20,'beast','goat',NULL),
  ('8215cad3-a36a-4154-be5e-31fd7c058a04','Granite Marmot','Marmot','regular',false,25,'beast','marmot',NULL),
  ('9dae5d7f-a806-409f-8c20-a8ba70fa0350','Granite Outlaw','Granite Outlaw','regular',true,25,'humanoid',NULL,NULL),
  ('411145ad-f06c-4127-977b-18e4371a524c','Granite Scalers','Lizard','regular',false,22,'reptile','lizard',NULL),
  ('40a0ad54-342c-4e49-b1e2-4e4a55d3c602','Grass Viper','Snake','regular',false,4,'reptile','snake',NULL),
  ('e6b028ac-d652-46b2-9599-ae75f512775c','Grass-Weaver Spider','Spider','regular',false,3,'arthropod','spider',NULL),
  ('14b49504-13d6-49d8-8484-01723090c19b','Grass-Whistle Raptor','Raptor','regular',false,3,'bird',NULL,NULL),
  ('a095b87a-90ce-445d-9503-0fa68c54f3d1','Grassland Barker Mammal','Coyote','regular',false,4,'beast','coyote',NULL),
  ('394297bf-b565-474e-86cc-8843094624d0','Gravel-Skin Toad','Toad','rare',false,15,'amphibian','toad',NULL),
  ('4c78e4fc-8563-4100-a81a-6783045197ac','Great Mottled Strigid','Owl','rare',false,5,'bird','owl',NULL),
  ('281536c9-0367-4ced-b18f-6e95e6b847e2','Great Skerry Turtle','Turtle','regular',false,10,'reptile','turtle',NULL),
  ('f0971bfb-9f6c-4261-aa06-3325c3bb2e38','Great Sun-Basker','Lizard','rare',false,17,'reptile','lizard',NULL),
  ('cb0b37f8-fbf1-4323-867c-306addaa3a2e','Great-Horn Oxen','Ox','regular',false,3,'beast','cattle',NULL),
  ('f888b9a8-6c75-45a1-a768-f73bafbe6825','Great-Horn ram','Ram','regular',false,3,'beast','sheep',NULL),
  ('45a4b434-4bcd-47e5-9ae0-01ebf42f80a7','Great-Horned Grazer','Great-Horned Grazer','regular',false,35,'beast',NULL,NULL),
  ('8b951699-7247-4729-b010-4afac0703f38','Greater Soot-Ostrich','Ostrich','rare',false,39,'bird','ostrich',NULL),
  ('57d10d7f-58dd-425a-ae72-5746c91f7d8d','Grey-Tuft Brawler','Sheep','regular',false,35,'beast','sheep',NULL),
  ('3b054484-c05f-4c43-8c6a-3f24e2f83ea0','Greywatch Huntmaster','Greywatch Huntmaster','rare',true,38,'humanoid',NULL,NULL),
  ('46ea96e0-f666-4af0-8ca3-b53a24e44ce7','Greywatch Scout','Greywatch Scout','regular',true,37,'humanoid',NULL,NULL),
  ('e6a99983-9406-4748-82a5-3fc0d0942c76','Greywatch Tracker','Greywatch Tracker','regular',true,37,'humanoid',NULL,NULL),
  ('6e2fe99e-e808-4d39-b766-0b04452c17f2','Grothrik, King Beneath the Crags','Grothrik, King Beneath the Crags','boss',true,34,'humanoid','goblin',NULL),
  ('fed19f34-746f-48ce-ac80-8bdb9460ec3f','Haze-Scale Basilisk Vitriol','Haze-Scale Basilisk Vitriol','regular',false,41,'reptile',NULL,NULL),
  ('a33ee6d8-c20d-4eeb-8c86-2f6400ba234b','Hearthvale Ox','Ox','regular',false,1,'beast','cattle',NULL),
  ('cfd2be29-4e4f-43ac-be2c-48268a3a8a42','Heath-Hound Pup','Hound','regular',false,2,'beast','hound',NULL),
  ('1e4aaa98-35f6-43eb-86d9-86d239e36fb7','High Warden of the Bastion','High Warden of the Bastion','rare',true,37,'humanoid',NULL,NULL),
  ('a4321b88-2cfd-4fc7-968e-84bb339bd5f3','High-Ledge Scavenger','High-Ledge Scavenger','regular',true,40,'humanoid',NULL,NULL),
  ('be98a840-8bb5-4880-bf7f-db58c7853872','Highland Caprine','Goat','regular',false,25,'beast','goat',NULL),
  ('87c0bb70-7615-4f10-a0bb-858eac563677','Highland Marauder','Highland Marauder','regular',true,25,'humanoid',NULL,NULL),
  ('251087fc-7ef3-412e-ab72-98120cadec75','Highland Moss-Creeper Larry','Highland Moss-Creeper Larry','regular',false,5,'beast',NULL,NULL),
  ('8a571bec-0dc5-4f9e-9b9c-022fdd977134','Highland Ram','Ram','regular',false,3,'beast','sheep',NULL),
  ('2e96c98c-b414-4909-8368-dac98f0d42d2','Highway Reaver','Highway Reaver','regular',true,3,'humanoid',NULL,NULL),
  ('42459aa6-567a-4bdf-a8a7-e585cf971a25','Hollow-Guard Veteran','Hollow-Guard Veteran','rare',true,14,'humanoid',NULL,NULL),
  ('a734eef8-dd83-4c59-bfd9-a02cde806855','Hospice Acolyte','Hospice Acolyte','regular',true,25,'humanoid',NULL,NULL),
  ('f06bec87-7b44-40f2-b85d-e440d0eebf9a','Hospice Elder','Hospice Elder','regular',true,28,'humanoid',NULL,NULL),
  ('c871d64d-4f7a-4906-a85c-6a8996298f73','Ignis Colossus','Ignis Colossus','boss',false,42,'construct','golem',NULL),
  ('44047666-62f1-4826-8b43-f766f40432ef','Iron-Cursed Banshee','Iron-Cursed Banshee','regular',true,42,'spirit','banshee',NULL),
  ('263ab2a9-d489-465c-83cb-cbc184c27dee','Iron-Shell Monarch','Crab','rare',false,9,'arthropod','crab',NULL),
  ('09894f6e-1baf-4281-8969-78ee1e0ac3dd','Ithrak Vaal, the Ashen Arcanist','Ithrak Vaal, the Ashen Arcanist','boss',true,28,'humanoid',NULL,NULL),
  ('949e6eec-8cf1-4a1d-8b89-99c70b2a6126','Ithram, the Unbound Scholar','Ithram, the Unbound Scholar','boss',true,24,'spirit','ghost',NULL),
  ('b963d770-472c-496e-9f2c-3fcb9b7d0d25','Keep Deserter','Keep Deserter','regular',true,25,'humanoid',NULL,NULL),
  ('151b7a7a-715b-4d65-8bfa-4d2c8fac6cf2','Kelp-Strangle Viper','Snake','regular',false,9,'reptile','snake',NULL),
  ('e9d27dae-4e22-4d7b-bf9b-b2804b864294','Khar-Zul the Unmoving','Khar-Zul the Unmoving','boss',false,35,'beast',NULL,NULL),
  ('e1789e02-aa86-49a2-af02-148ac53503bc','King Aldric Vael, the Unbroken','King Aldric Vael, the Unbroken','boss',true,52,'humanoid','human',NULL),
  ('33d5eb04-2249-408c-819b-2013cc559daa','King Pasture Goose','Goose','regular',false,3,'bird','goose',NULL),
  ('85eab156-a41f-402f-9139-c7952d5976b4','Leaf-Lurker Stalker','Leaf-Lurker Stalker','regular',false,5,'beast',NULL,NULL),
  ('d2194042-6c28-4f77-8c29-4b0b1e797ba7','Ledge Ghoul','Ledge Ghoul','regular',false,39,'undead','ghoul',NULL),
  ('93972815-0f8d-442c-a9a3-f1627ea0c48f','Ledge Grazer','Ledge Grazer','regular',false,38,NULL,NULL,NULL),
  ('12b64c0c-e038-49e4-be33-f5b4e3aa53fd','Lesser Field Sprite','Lesser Field Sprite','regular',false,2,'fey','sprite',NULL),
  ('a4223b05-71f5-4d1d-b674-b9360beb2f48','Lingering Ash-Smith','Lingering Ash-Smith','regular',true,42,'spirit','ghost',NULL),
  ('56dac34d-841e-4ad7-a578-c7b488dd54c2','Lorebound Pilgrim','Lorebound Pilgrim','regular',true,42,'humanoid',NULL,NULL),
  ('e7a245eb-f7fc-4266-ad99-afb36c007c46','Lost Amber Camel','Camel','regular',false,34,'beast','camel',NULL),
  ('cdbe0558-a1bc-49c0-a94b-aeab8f5540b1','Lost Herder','Lost Herder','regular',true,2,'humanoid',NULL,NULL),
  ('67557e2a-3b68-41de-97cd-b0984ef5440b','Lost Mariner Ghoul','Lost Mariner Ghoul','rare',true,11,'undead','skeleton',NULL),
  ('c0956fc7-7bf6-4a3f-bdc4-592548d3ee71','Lost Sentinel of the Thorn-Wall','Lost Sentinel of the Thorn-Wall','rare',true,30,'spirit','ghost',NULL),
  ('01ebcffb-1984-48a5-8c1d-f0b61b913d66','Lost Sentry of the Wall','Lost Sentry of the Wall','regular',true,25,'undead','skeleton',NULL),
  ('2ba66361-774b-4f65-9701-45a14e91b773','Lost Steppe-Shadow','Lost Steppe-Shadow','regular',true,30,'spirit','ghost',NULL),
  ('bfff1d55-de1d-4fcb-ab79-9e8cf3c7828b','Maelor Ashvein, the Far-Stalker','Maelor Ashvein, the Far-Stalker','boss',true,38,'humanoid',NULL,NULL),
  ('7d9f9f0d-2ec9-4cf4-8c2c-c538049e0741','Marsh Skitterer','Insect','regular',false,14,'arthropod',NULL,NULL),
  ('eea706da-6959-41a3-a793-0afccda09639','Marsh-Stalker Outlaw','Marsh-Stalker Outlaw','regular',true,11,'humanoid',NULL,NULL),
  ('23a0ff14-c11a-47d2-aab4-9b41a3b6244c','Master of Chronologies','Master of Chronologies','regular',true,45,'humanoid',NULL,NULL),
  ('8aafdf5f-9535-4853-9fd7-a5a5ad69a4ef','Master of the Silent Forge','Master of the Silent Forge','rare',false,42,'construct','automaton',NULL),
  ('f257fbe2-240e-49bb-b31b-a2beb81e6286','Meadow Finch','Finch','regular',false,3,'bird','finch',NULL),
  ('cd81c8c0-f0d0-4797-bc82-3e7667be9160','Meadow Grazer','Meadow Grazer','regular',false,5,'beast',NULL,NULL),
  ('e9846dad-d81f-45c3-b2a0-4c821230458f','Meadow Hummer','Insect','regular',false,3,'arthropod',NULL,NULL),
  ('19517128-56ef-41ad-b484-485a51a763d4','Meadow Marauder','Meadow Marauder','regular',true,3,'humanoid',NULL,NULL),
  ('805bb6af-4258-4ddd-ac3f-d3aa49285a83','Mimic-Spore Miffid','Mimic Fungus','regular',false,26,'plant','fungus',NULL),
  ('073ce4d1-5945-4bf9-ba4d-2af480077fca','Minor Gale-Drake','Gale Drake','regular',false,31,'elemental','air_elemental',NULL),
  ('f9b36bfb-38e4-4dc4-9396-06549725080a','Mirage Fox','Fox','rare',false,16,'beast','fox',NULL),
  ('efb97956-680f-441e-80ed-6f6a2e9ba510','Mire-Adder','Snake','regular',false,11,'reptile','snake',NULL),
  ('5a76b0f8-20f1-4100-ae1b-38ae88975e97','Mire-Shell Crab','Crab','regular',false,14,'arthropod','crab',NULL),
  ('99e6eb3c-8aa5-4dc4-b0c8-d02d409de2fd','Mist-Pelt Alpha','Wolf','regular',false,37,'beast','wolf',NULL),
  ('864669ae-3ac2-4217-b22d-0964b9a1e20b','Mist-Stalker Prowler','Cat','rare',false,24,'beast','cat',NULL),
  ('5f0ac08f-ef33-44c3-b6d9-7dcb2930c5f7','Mocking-Thrush','Thrush','regular',false,2,'bird','thrush',NULL),
  ('c6d8a0b9-3294-481f-98ab-b0944b652ee2','Moon-Stalking Prowler','Cat','rare',false,28,'beast','cat',NULL),
  ('b59fbbc4-7b4f-4c66-99db-103103da91d4','Moss-Back Panther','Cat','regular',false,15,'beast','cat',NULL),
  ('49bf3f60-9846-4951-b725-601dba7e4f1e','Moss-Back Strider','Bird','regular',false,4,'bird',NULL,NULL),
  ('c4e86d65-1109-49b9-b2b3-c91b295be325','Mourn-Wood Apparition','Mourn-Wood Apparition','regular',false,30,'spirit','ghost',NULL),
  ('473d41e5-3216-4c02-9c73-a7a03a5bc956','Mourn-Wood Carrion Crow','Crow','regular',false,27,'bird','crow',NULL),
  ('340c090a-1ca1-44ed-b401-03967107df96','Mourn-Wood Deserter','Mourn-Wood Deserter','regular',true,30,'humanoid',NULL,NULL),
  ('e86940cd-9956-4c51-acab-dc5cd066e9ab','Mourn-Wood Hermit','Mourn-Wood Hermit','regular',true,30,'humanoid',NULL,NULL),
  ('409739eb-26ee-4a2e-9e18-4e7ab659edcb','Mourn-Wood Sentinel','Mourn-Wood Dark Elf Sentinel','regular',true,32,'humanoid','elf',NULL),
  ('daf4368d-b4a3-46ce-92c0-3a603012dadb','Mourning Healer','Mourning Healer','regular',true,26,'humanoid',NULL,NULL),
  ('36af2b06-9faf-4659-adc2-58e954fd99b1','Needle-Hair Spider','Spider','regular',false,4,'arthropod','spider',NULL),
  ('f2833341-1954-48b1-8181-9912586f3b85','Nomad Feather-Stalker','Nomad Feather-Stalker','regular',true,34,'humanoid',NULL,NULL),
  ('15cb9fe0-6f8d-4834-814c-8dd4345f593d','Oak-Spinner Spider','Spider','regular',false,5,'arthropod','spider',NULL),
  ('0bc3985b-ee60-47e3-bd03-7920ccf9b70e','Oathbound Knight','Oathbound Knight','regular',true,37,'undead',NULL,NULL),
  ('4339f365-e325-425c-8637-3ab3d0b76e06','Oathbound Knight','Oathbound Knight','regular',true,35,'undead',NULL,NULL),
  ('b500bbc2-284a-42da-a6a2-3c9655150a85','Oathbound Knight','Oathbound Knight','regular',true,28,'undead',NULL,NULL),
  ('88ae8bd0-270b-40f2-882b-0dc0c0390b2e','Oathbound Knight-Captain','Oathbound Knight-Captain','regular',true,30,NULL,NULL,NULL),
  ('7493af06-f309-4528-97e0-7e7331641851','Obsidian Forge Guardian','Obsidian Forge Guardian','regular',false,42,'construct','golem',NULL),
  ('7e2be19c-a973-4b4e-abec-b9d86fcceda7','Obsidian Golem Mote','Obsidian Golem Mote','regular',false,39,'construct','golem',NULL),
  ('69271861-cf86-43ec-868d-34a4f0b05314','Obsidian Hexer','Obsidian Goblin Hexer','rare',true,32,'humanoid','goblin',NULL),
  ('88eb0c9f-6443-4093-adbd-e1f405a14a8d','Obsidian Initiate','Obsidian Dark Elf Initiate','regular',true,32,'humanoid','elf',NULL),
  ('2a02e3e8-3f74-462b-94c7-b4bc22ff3874','Obsidian Stalker','Cat','regular',false,38,'beast','cat',NULL),
  ('02c8966a-59db-40c9-9b91-04825a56ca99','Obsidian-Horn Rammax','Goat','regular',false,13,'beast','goat',NULL),
  ('698bd123-6134-442d-809a-774bbb5fc75f','Old Scar-Hide','Bear','rare',false,5,'beast','bear',NULL),
  ('9a6afee8-19e8-4afd-bca0-cf94634d8ed5','Onyx-Stinger Alpha','Scorpion','rare',false,20,'arthropod','scorpion',NULL),
  ('be5d5a29-bb4c-434e-ae23-3d8138761aa3','Ooze-Tongue Newt','Salamander','regular',false,11,'amphibian','salamander',NULL),
  ('a0b9ca20-7d12-431b-8877-8c53f250e6d2','Orath Veyl, Keeper of the Turning Mind','Orath Veyl, Keeper of the Turning Mind','boss',true,42,'humanoid',NULL,NULL),
  ('b442b0e8-3017-4a2c-bb0c-d6bed21e9b29','Pack Alpha Shadow-Fur','Wolf','rare',false,5,'beast','wolf',NULL),
  ('24ca9fd1-3b9a-487f-8599-5a9c617ab17d','Pale Deep-Wraith','Pale Deep-Wraith','regular',true,42,'spirit','ghost',NULL),
  ('90c75e55-1691-47a2-9c9d-df6b0b459232','Pale Dusk-Wing','Moth','regular',false,26,'arthropod','moth',NULL),
  ('47f3034d-16a0-4b2c-951c-b6150be1592a','Pale Will-O-Wisp Flare','Pale Will-O-Wisp Flare','rare',false,10,'spirit','wisp',NULL),
  ('dfcc1e21-77c2-4ba2-b89a-38ce69c7ecce','Pasture Crane','Crane','regular',false,5,'bird','crane',NULL),
  ('0f9857d1-e605-4c56-9d51-3d298ab9ca0c','Pasture Hare','Hare','regular',false,2,'beast','hare',NULL),
  ('8a616fa6-82da-4f46-a87b-5db4ebbfcfa2','Pasture Hare','Hare','regular',false,3,'beast','hare',NULL),
  ('a9c13a2d-977a-4e6c-bba8-16c6edbadcb6','Pasture Poacher','Pasture Poacher','regular',true,5,'humanoid',NULL,NULL),
  ('a1689869-7ff4-4cad-a2fe-e5f3f1df7113','Pasture Prowler','Pasture Prowler','regular',true,2,'humanoid',NULL,NULL),
  ('90447540-a4dd-4ad9-bcde-a62480e87f6f','Pasture Skulker','Pasture Skulker','regular',true,4,'humanoid',NULL,NULL),
  ('7813e356-3264-4153-beee-5fea19e5094b','Pasture Vole','Vole','regular',false,2,'beast','vole',NULL),
  ('52d6a7d1-b5ac-408d-ab6e-383cf87737fb','Pasture Wolf','Wolf','regular',false,3,'beast','wolf',NULL),
  ('45b80f36-59d8-4a14-ac49-cd807438e0e8','Pasture Wolfbolt','Wolf','regular',false,3,'beast','wolf',NULL),
  ('0e3fa55b-25dc-4c29-92a9-ac1baa0cee5e','Peak-Crush Ancient','Peak-Crush Ancient','rare',false,22,'elemental','earth_elemental',NULL),
  ('c7ab922c-e4ac-4fc3-8ef4-531e22966899','Pensive Wanderer Mazara','Pensive Wanderer Mazara','regular',true,42,'humanoid',NULL,NULL),
  ('3fa67f90-d88e-4e11-9b23-9df547ec347e','Plains Doe','Deer','regular',false,5,'beast','deer',NULL),
  ('79758e0b-a0c0-4962-95af-87f20612ccf8','Plains Gopher','Gopher','regular',false,1,'beast','gopher',NULL),
  ('6bb81843-3798-4b80-a512-73825c677357','Plains Hummer','Bee','regular',false,4,'arthropod','bee',NULL),
  ('7452f126-06e5-4e6f-8d57-ffcc4a1cf52d','Prism-Back Skink','Lizard','rare',false,37,'reptile','lizard',NULL),
  ('469546d0-e98e-4604-884f-0474a6ba0722','Puff-Ball Beetle','Beetle','regular',false,4,'arthropod','beetle',NULL),
  ('0970ca42-c1e4-4dc4-aaa1-06a3e2bb7ec0','Rare Magma Apparition','Rare Magma Apparition','rare',false,38,'elemental','fire_elemental',NULL),
  ('5f4a80dd-d6f4-40d9-9e04-ac72cbfcf52c','Red-Crag Centipede','Centipede','regular',false,18,'arthropod','centipede',NULL),
  ('77f4f1ba-5fa3-4b65-a641-f646f2b4055a','Red-Crested Vulture','Vulture','regular',false,1,'bird','vulture',NULL),
  ('b3543f6a-7e1b-40bb-b0da-33ece5252731','Red-Rock Stalker','Red-Rock Stalker','regular',false,18,'beast',NULL,NULL),
  ('9b76b83d-24df-48cf-b2bb-a2c5e2ecc8de','Rell Vane, the Third Cut','Rell Vane, the Third Cut','boss',true,20,'humanoid',NULL,NULL),
  ('5aafc7c9-8081-484e-80b4-043cd23d2933','Resonant Pebble-Sprite','Resonant Pebble-Sprite','regular',false,38,'elemental','air_elemental',NULL),
  ('80aaad6e-0d4a-49ac-ba56-cefa603f8d37','Restless Condemned Spirit','Restless Condemned Spirit','regular',false,32,'spirit','ghost',NULL),
  ('914c662c-4931-4408-8a6c-fb8745c4aa2e','Restless Condemned Spirit','Restless Condemned Spirit','regular',false,33,'spirit','ghost',NULL),
  ('e8a5b4fe-be15-4b3a-917b-b0e8def348c7','Restless Condemned Spirit','Restless Condemned Spirit','regular',false,33,'spirit','ghost',NULL),
  ('6bcb82b1-6b99-4b7c-a21a-e0d3633ca9c1','Rift-Scale Serpent','Snake','regular',false,45,'reptile','snake',NULL),
  ('d706cce8-291d-45ab-9ca8-e7eea0c86d4e','Rock-Back Tortoise','Turtle','regular',false,15,'reptile','turtle',NULL),
  ('20565fa1-491f-4a72-9c4f-ec2ee0609911','Rock-Hopper Goat','Goat','regular',false,40,'beast','goat',NULL),
  ('5c9f0165-00b8-4469-b2ec-f9572d76d39e','Root-Bound Bandit','Root-Bound Bandit','regular',true,25,'plant','blight',NULL),
  ('3de61641-ebfa-4dd1-9fe5-96b6112d09dd','Root-Gatherer Elf','Root-Gatherer Dark Elf','regular',true,32,'humanoid','elf',NULL),
  ('899cda02-c94a-49cf-8c62-ecabecfaa5f2','Root-Wight Shade','Root-Wight Shade','regular',false,5,'spirit','ghost',NULL),
  ('9f4ae0d4-73bb-4e0c-85cc-f229d5f2cdb5','Royal Crypt Warden','Royal Crypt Warden','regular',true,27,'humanoid',NULL,NULL),
  ('93a6067f-a967-48e9-a084-ee64c692b6f7','Royal Crypt Warden','Royal Crypt Warden','rare',true,37,'humanoid',NULL,NULL),
  ('96371ffc-77e6-4f34-943b-0c1b8a74f07f','Ruin Scribe','Ruin Scribe','regular',true,27,'humanoid',NULL,NULL),
  ('7b304957-bcd0-4928-9e40-dae8947f81e5','Rusted Sentry-Golem','Rusted Sentry-Golem','rare',false,15,'construct','golem',NULL),
  ('4774d792-e785-4f72-99e6-1d583c7ad1c6','Salt-Wing Osprey','Osprey','regular',false,8,'bird','osprey',NULL),
  ('be97faa0-5cff-4679-b1f4-8dca2a70f0a6','Saltwake Assassin','Saltwake Assassin','regular',true,28,'humanoid',NULL,NULL),
  ('6392c4bc-26e9-42f6-b959-f0fda57851a2','Saltwake Gate-Warden','Saltwake Gate-Warden','regular',true,25,'undead','skeleton',NULL),
  ('43e461f2-6dfb-4143-af5a-9dda6d8b40a0','Saltwake Lieutenant','Saltwake Lieutenant','rare',true,30,'humanoid',NULL,NULL),
  ('5e4154af-181f-41d4-b19b-8ec78abdc667','Sand-Gale Wisp','Sand-Gale Wisp','regular',false,19,'elemental','air_elemental',NULL),
  ('b73e2fec-f602-4283-9da1-c0f89a5a3cc3','Sand-Skin Python','Snake','regular',false,17,'reptile','snake',NULL),
  ('16e37722-a672-4923-a1bd-b883f8ee30c1','Sand-Spitter Skink','Lizard','regular',false,16,'reptile','lizard',NULL),
  ('df124a9a-ff74-4b49-8b1a-dd07db982ec1','Scarland Marksman','Scarland Marksman','regular',true,40,'humanoid',NULL,NULL),
  ('7f78fb8e-365a-4c0d-a455-016883ddd218','Scarland Ravager','Scarland Ravager','regular',true,39,'humanoid',NULL,NULL),
  ('bd985e5e-0533-4418-b5bb-78c799273292','Scarland Sharpshooter','Scarland Goblin Sharpshooter','regular',true,32,'humanoid','goblin',NULL),
  ('61262b3f-6b5c-46b2-ba8d-ed24b2f4c309','Scarred Brush-Mauler Savage','Bear','regular',false,4,'beast','bear',NULL),
  ('a767dcc5-6249-4475-86c8-f6aa959bffaa','Scarred Steppe Sentinel Rose','Scarred Steppe Sentinel Rose','rare',true,33,'humanoid',NULL,NULL),
  ('6058b93f-fab5-42f0-a9f0-51c7f4f05993','Scarred Tribesman','Scarred Tribesman','regular',true,40,'humanoid',NULL,NULL),
  ('5549ea29-6acd-4dc8-90f5-67aa5ccb17b5','Scorch-Runner Packling','Lizard','regular',false,41,'reptile','lizard',NULL),
  ('09208396-5939-4f82-a885-55b037a84395','Scrap-Chitin Hunter','Spider','regular',false,40,'arthropod','spider',NULL),
  ('8de76fd8-95b6-4824-bc41-473624608927','Scroll-Seeker Vade','Scroll-Seeker Vade','rare',true,45,'humanoid',NULL,NULL),
  ('baf43fdd-aa1a-4f55-8418-7602ebf3d7c6','Sentinel Mirage','Sentinel Mirage','rare',false,40,NULL,NULL,NULL),
  ('3fc61566-798a-4a6c-8020-4db41dcb3b0a','Ser Caldris, the Drowned Blade','Ser Caldris, the Drowned Blade','boss',true,30,'undead',NULL,NULL),
  ('b3a149fe-77ef-45c4-b2dc-6a9fea74b169','Shadow of the Stillpoint','Shadow of the Stillpoint','rare',true,39,'spirit','ghost',NULL),
  ('26a88b08-b0d8-44a2-bc8f-50ff0bd1a085','Shadow-Bound Mastiff','Hound','regular',false,30,'beast','hound',NULL),
  ('7f669420-d2a2-4b2c-a2c6-5655266594c0','Shadow-Mane Doe','Deer','regular',false,3,'beast','deer',NULL),
  ('37ac1cc0-9bf9-47de-bdd6-e704b8f6316b','Shadow-Pelt Ravager','Wolf','regular',false,29,'beast','wolf',NULL),
  ('16d86974-58ff-44a0-bc8a-e238b8043576','Shadow-Weaver Acolyte','Shadow-Weaver Acolyte','regular',true,32,'humanoid',NULL,NULL),
  ('aa8b9037-57c5-404f-8e3c-ece3db63ed6f','Shale-Viper Group','Snake','regular',false,17,'reptile','snake',NULL),
  ('e16e5454-ef59-4c1b-9b5a-c9ea590bb9f9','Shard-Bound Sentinel','Shard-Bound Sentinel','regular',false,42,'construct','golem',NULL),
  ('772232cd-54c0-4bf3-abe5-45d1c7a18192','Sharp-Tooth Rat','Rat','regular',false,1,'beast','rat',NULL),
  ('849242b2-ba99-434a-aa68-9b280097fa0a','Shimmer-Skin Toad','Toad','regular',false,4,'amphibian','toad',NULL),
  ('5625fdb9-e0bd-49af-9358-76cefa7b5d3a','Silent Row-Warden','Silent Row-Warden','regular',true,33,'humanoid',NULL,NULL),
  ('28101e50-70f5-4c9f-85e5-f6e777e098aa','Silken Larva','Insect','regular',false,30,'arthropod',NULL,NULL),
  ('8675f9d9-fd96-4239-9859-b8800f88a613','Silt-Sucker Lamprey','Lamprey','regular',false,12,'fish','lamprey',NULL),
  ('72d2d82e-c56f-48a5-87cd-51bf45f59307','Silver-Dappled Stag','Deer','regular',false,5,'beast','deer',NULL),
  ('f53a1213-f290-4ce1-830e-e3b2f3959c59','Silver-Dust Wisp','Silver-Dust Wisp','regular',false,3,'spirit','wisp',NULL),
  ('8929a38a-c3f9-491d-ad25-0c8535cb8742','Silver-Gaze Owl','Owl','regular',false,5,'bird','owl',NULL),
  ('695e281c-cc96-4372-a393-df60037d381f','Silver-Horn Hart captive','Deer','regular',false,5,'beast','deer',NULL),
  ('5d24f93f-e44c-4f65-a002-add0ba3e5b23','Silver-Pelt Stalker','Wolf','regular',false,27,'beast','wolf',NULL),
  ('e2b61b38-e5be-442a-b465-6a7848eb7143','Silver-Tail Marmot','Marmot','regular',false,11,'beast','marmot',NULL),
  ('e5541630-9ba8-4155-88c2-7904a633b3e0','Silverback Stalker','Wolf','rare',false,5,'beast','wolf',NULL),
  ('22e68ed1-8b73-46c3-817f-f8ddbef49ad6','Siren of the Peaks','Siren of the Peaks','regular',false,40,'elemental','air_elemental',NULL),
  ('8877a3a9-5e36-4881-85f9-65d0a402979c','Sister Veyra, the Drowned Saint','Sister Veyra, the Drowned Saint','boss',true,28,'humanoid',NULL,NULL),
  ('1b77f42f-120e-4895-bc81-f72feba8f734','Skeldrath, the Shattered Peak','Skeldrath, the Shattered Peak','boss',false,37,'elemental','earth_elemental',NULL),
  ('099e55f9-3505-440c-9e27-d5c00b951246','Skerry Scavenger','Skerry Scavenger','regular',true,10,'humanoid',NULL,NULL),
  ('fd2342e4-6bf5-441b-81c4-3bd04f3e84d4','Skerry Snow-Hunter','Skerry Snow-Hunter','regular',true,37,'humanoid',NULL,NULL),
  ('b5b3dc68-11ca-4f3e-b9c1-5739dde9f4f0','Slate-Wing Raptor','Raptor','regular',false,21,'bird',NULL,NULL),
  ('4296783e-d346-4c5a-a682-d3b3b1c71cbd','Slate-Wing RaptorCode','Eagle','regular',false,21,'bird','eagle',NULL),
  ('943d7ce7-4b58-4943-a206-b5a4cf205b27','Snarling Stray','Hound','regular',false,2,'beast','hound',NULL),
  ('da696048-bd7e-4598-800b-290483587b0d','Snow-Grizzly','Bear','regular',false,22,'beast','bear',NULL),
  ('c55c6bdd-ce3f-442b-a904-23fe93094a42','Snow-Leopard of the Glass-Step','Cat','regular',false,39,'beast','cat',NULL),
  ('3989a4d0-d432-42d8-af68-1adc041e3163','Sodden Drowner','Sodden Drowner','regular',true,6,'undead','zombie',NULL),
  ('0ce50bf1-bf98-4367-a914-1cba08f6a340','Sodden Ghoul','Sodden Ghoul','regular',true,13,'undead','zombie',NULL),
  ('a16a0675-7479-4823-bbcd-d767ba575425','Solenne, the Last Lamplighter','Solenne, the Last Lamplighter','boss',true,39,'spirit','ghost',NULL),
  ('a1a73951-72ef-468c-a057-d88b627813be','Soot-Feather Crane','Crane','regular',false,10,'bird','crane',NULL),
  ('d3879b64-00af-4e3a-9dd7-8e45c5779247','Soot-Feathered Crow','Crow','regular',false,2,'bird','crow',NULL),
  ('eaf95784-5b45-4955-8d85-e8fc7fe3079f','Speckled Badger','Badger','regular',false,5,'beast','badger',NULL),
  ('7e2569e0-904a-4ca5-8aa9-e4b08f1e34f4','Stair-Runner Thug','Stair-Runner Thug','regular',true,24,'humanoid',NULL,NULL),
  ('c405f864-37be-44dd-97a4-11098b7aead3','Star-Bound Thespian','Star-Bound Thespian','rare',true,35,'humanoid',NULL,NULL),
  ('fa9bb8ad-aba6-4bd3-b1dc-db05b7d3e54e','Static Lynx','Cat','regular',false,3,'beast','cat',NULL),
  ('cd1e2c64-d1df-4690-9612-7315c4b1aa66','Steppe Scavenger','Steppe Scavenger','regular',false,36,'humanoid',NULL,NULL),
  ('396e7429-a998-4e90-997c-f673c9675875','Steppe Scavenger','Steppe Scavenger','regular',true,29,'humanoid',NULL,NULL),
  ('b5d781ce-6437-4246-ae25-9aa5c9b1101f','Steppe Scythe-Claw','Insect','regular',false,35,'arthropod',NULL,NULL),
  ('10e4e608-958b-406f-b031-da5755ea310d','Steppe Sky-Slider','Feathered Snake','regular',false,31,'reptile','snake',NULL),
  ('5752fead-5aa6-4545-9423-b9f82be6da29','Steppe Strider','Steppe Strider','regular',false,33,'humanoid',NULL,NULL),
  ('43aec1c5-2c71-44a0-a985-ad60ac2ef6a2','Steppe-Watcher Nomad','Bird','regular',true,34,'bird',NULL,NULL),
  ('51a86029-bda0-4108-891b-943e3f591dc6','Stillpoint Sentry','Stillpoint Sentry','regular',true,38,'humanoid',NULL,NULL),
  ('6e887203-7a3b-4156-bbe4-69579d79eb4e','Stilt-Walker Heron','Heron','regular',false,15,'bird','heron',NULL),
  ('d7aaa959-ef9e-4b2c-9426-014cd08602fd','Stone-Reader Elder','Stone-Reader Elder','regular',true,43,'humanoid',NULL,NULL),
  ('1d40118c-abd7-48ae-a4b4-1f9cf54b540b','Stray Bull','Bull','regular',false,3,'beast','cattle',NULL),
  ('7b0ef355-c68c-44a9-8aec-e5a88c64de3d','Sulfur-Back Tanker','Beetle','regular',false,39,'arthropod','beetle',NULL),
  ('272c5da4-0448-4b68-8a50-9a5f065a80e6','Sun-Basker Skink','Lizard','regular',false,1,'reptile','lizard',NULL),
  ('47d99be4-3109-4ce6-9e5b-ce947b7fa464','Sun-Basking Skink','Lizard','regular',false,2,'reptile','lizard',NULL),
  ('d2e31d0e-7d7a-4d72-bd87-6ca9ee67e7c5','Swift-Strike Viper','Snake','regular',false,30,'reptile','snake',NULL),
  ('3d082fe3-c01b-429f-94b9-fad8d3bb3c8d','The Bell-Shell Matriarch','The Bell-Shell Matriarch','boss',false,10,'arthropod','crab',NULL),
  ('4087de0c-33be-4fc2-9e30-d0c1ffa2f617','The Great White Hart','The Great White Hart','rare',false,2,'beast','deer',NULL),
  ('3d7dea41-e442-4ba2-bfed-972a5af56e05','The Hollowroot Warden','The Hollowroot Warden','boss',false,5,'plant','treant',NULL),
  ('38021920-ba06-4c71-90d9-f8e3084b5f0d','The Kings Treasurer','The Kings Treasurer','regular',false,1,NULL,NULL,NULL),
  ('9c20cc14-37c5-43e5-8c00-da28a2781eb0','The Mirelight Devourer','The Mirelight Devourer','boss',false,12,NULL,NULL,NULL),
  ('0327333a-a1e1-4de9-99f0-f972b9328f09','The Penitent King','The Penitent King','boss',true,38,NULL,NULL,NULL),
  ('4d6e9e6d-fb37-48d9-ab30-f9f409b8f0cd','The Rot-King of Hollow-Rib','The Rot-King of Hollow-Rib','boss',true,15,'undead','giant',NULL),
  ('8f339aad-0fe3-4696-85cf-121c6ee53749','Thicket Kobold Scout','Thicket Kobold Scout','regular',false,4,'humanoid','kobold',NULL),
  ('84d6989a-a03d-4676-a3bb-ebe237f838af','Thicket Prowler','Thicket Prowler','regular',true,4,'humanoid',NULL,NULL),
  ('e6909637-295f-4932-ad25-d5e31b6088a8','Thicket Sentry','Thicket Sentry','regular',true,4,'humanoid',NULL,NULL),
  ('0043bfc2-fa29-4296-af87-3d6765ede703','Thicket Sharpshooter','Thicket Sharpshooter','regular',true,38,'humanoid',NULL,NULL),
  ('b934b3e2-a840-4966-8aca-c97676962341','Thicket Trapper','Thicket Trapper','regular',true,37,'humanoid',NULL,NULL),
  ('6f434fe4-ffbd-4246-a2ab-a1e9700ba383','Thicket Wolf','Wolf','regular',false,4,'beast','wolf',NULL),
  ('291a4560-80a0-411b-bac3-4502211e6763','Thorn-Knit Blightgateman','Thorn-Knit Blightgateman','regular',false,30,'plant','vine',NULL),
  ('97498608-0450-4243-8492-37331bec0a1d','Thorn-Stalker Widow','Spider','regular',false,28,'arthropod','spider',NULL),
  ('da6b8e8d-84d8-4f69-ae01-717962b706da','Thorn-Wall Constrictor','Thorn-Wall Constrictor','regular',false,25,'plant','vine',NULL),
  ('7691a252-0027-44d2-8c51-0e4e32416953','Threshold Sentinel','Threshold Sentinel','regular',true,45,NULL,NULL,NULL),
  ('a7ed7ae8-d599-4a81-bc90-de1576834258','Thrum the Stone-King','Thrum the Stone-King','boss',false,25,'humanoid','troll',NULL),
  ('a714623a-ea8f-43c6-9336-a5648c54170d','Tidal Scribe','Tidal Scribe','regular',true,40,'humanoid',NULL,NULL),
  ('d1b80834-ee71-424b-aaaf-7776d6fb5c0b','Tide-Hunter Moray','Eel','rare',false,7,'fish','eel',NULL),
  ('7ea33d74-a371-4f5f-b34f-d1a8d4e4cd0e','Toll-Keeper Thug','Toll-Keeper Thug','regular',true,40,'humanoid',NULL,NULL),
  ('32ade59d-5544-4c0f-8b0c-fc0db4ecc882','Trench-Digger Badger','Badger','regular',false,5,'beast','badger',NULL),
  ('4ae49ea6-f310-4001-818c-dc5135369628','Tunnel Champion','Tunnel Goblin Champion','rare',true,33,'humanoid','goblin',NULL),
  ('3c725aca-0576-4992-9b02-f1d8834c4226','Twilight Owl','Owl','regular',false,3,'bird','owl',NULL),
  ('9388ebc3-f2d2-4619-a226-db4fa67b848d','Tyz''Balabalaax, the Black Wyrm','Tyz''Balabalaax, the Black Wyrm','boss',false,31,'dragon','dragon',NULL),
  ('c366ba6a-e62d-457b-989a-25b0efdd925b','Undercrag Miner','Undercrag Goblin Miner','regular',true,31,'humanoid','goblin',NULL),
  ('05be48d5-f4e9-4d13-8fc9-670a4cee0153','Undercrag Smith','Undercrag Goblin Smith','regular',true,31,'humanoid','goblin',NULL),
  ('97ebf55c-5450-425b-a2e2-28e037cb241c','Undercrag Wolf-Handler','Undercrag Goblin Wolf-Handler','regular',true,32,'humanoid','goblin',NULL),
  ('a32419be-a200-4471-8d50-8ba5ed2df6bb','Unmade Singularity','Unmade Singularity','regular',false,45,'aberration',NULL,NULL),
  ('1b97b39b-6972-4dbc-82c0-17c3f6a06943','Vaeroth, the Sleeping Hoard','Vaeroth, the Sleeping Hoard','boss',false,45,'dragon','dragon',NULL),
  ('ad3dad60-054a-460e-9b56-bd24c4cf725a','Vanguard of the Nightfall','Nightfall Dark Elf Vanguard','rare',true,32,'humanoid','elf',NULL),
  ('dd61b9e8-f596-4ffe-ad1f-4a8b9e10c128','Varkhul, the Ashen Headsman','Varkhul, the Ashen Headsman','boss',true,33,'humanoid',NULL,NULL),
  ('2c1b8648-d27a-474e-9a0a-1d8f24e2043d','Varneth Historian','Varneth Historian','regular',true,40,'humanoid',NULL,NULL),
  ('a1005d0f-5ec6-484a-9407-0b6142999e3b','Vault Shadow-Stalker','Vault Shadow-Stalker','regular',true,42,NULL,NULL,NULL),
  ('5fde415e-2425-4eef-bc38-20e4a46c06ad','Vel’kaar, the Unbound Executioner','Vel’kaar, the Unbound Executioner','boss',true,45,'spirit','wraith',NULL),
  ('28bcb37c-be56-439e-9087-845e20f2681c','Verbalis Warbler','Warbler','regular',false,5,'bird','warbler',NULL),
  ('d28b01b6-e9af-401d-8377-257d31596458','Verge Ember-Fox','Fox','regular',false,5,'beast','fox',NULL),
  ('7bf6d25a-2cbe-4691-aaac-ee011c60c7ff','Verge Scavenger','Verge Scavenger','regular',true,5,'humanoid',NULL,NULL),
  ('81153a79-a684-42bb-8444-88b421e6bebf','Verge Timberwolf','Wolf','regular',false,5,'beast','wolf',NULL),
  ('e503763f-c355-442b-92d9-34d40b8c12da','Verge Timberwolf','Wolf','regular',false,5,'beast','wolf',NULL),
  ('839a1552-355e-46b9-bc43-b404c09bfbc4','Veteran of the Salt-Guard','Veteran of the Salt-Guard','rare',true,28,'humanoid',NULL,NULL),
  ('23767282-c9c3-4333-b047-b7518bd56312','Vile-Vine Creeper Savage','Vile-Vine Creeper Savage','regular',false,10,'plant','vine',NULL),
  ('e99506c0-deaa-4e82-bf42-5c8631faf6d4','Void-Slasher Hound','Hound','regular',false,32,'beast','hound',NULL),
  ('bed1e134-f7b0-452d-98b1-30776780f240','Void-Stitched Weaver','Spider','regular',false,45,'arthropod','spider',NULL),
  ('21919335-4162-49f8-9983-b8a6ea3b7c21','Votive Caretaker','Votive Caretaker','regular',true,27,'humanoid',NULL,NULL),
  ('56b52f26-75ae-416b-af69-a253f675f0db','Wailing Grass-Wraith','Wailing Grass-Wraith','regular',false,30,'elemental','air_elemental',NULL),
  ('36dd446d-08e7-4efd-9ef7-7639f4c4a5e5','Wall-Grip Creeper','Wall-Grip Creeper','regular',false,29,'plant','vine',NULL),
  ('f3706c4e-2e2b-4252-ba16-d78cbc103d05','Wandering Ascetic','Wandering Ascetic','regular',true,38,'humanoid',NULL,NULL),
  ('35e5a529-5d66-4de2-92f9-8963082a2c77','Wandering Ash-Priest','Wandering Ash-Priest','regular',true,38,'humanoid',NULL,NULL),
  ('5f7d0ea3-1323-4ef2-8c11-7fb50f27e6c6','Warren Sentry','Warren Goblin Sentry','regular',true,31,'humanoid','goblin',NULL),
  ('7fee4ad5-4fc2-4140-a298-1aecd16be5e1','Waste-Spitter Frill-Lizard','Lizard','regular',false,19,'reptile','lizard',NULL),
  ('1b8865e8-8ed3-4515-aa49-7b0e0b70f866','Wastes Coyote','Coyote','regular',false,20,'beast','coyote',NULL),
  ('17ef4e34-016d-4840-9530-bc24e3cd9445','Wastes Drifter','Wastes Drifter','regular',true,17,'humanoid',NULL,NULL),
  ('e2e386a7-d937-427c-aa15-b48f86e0476e','Wastes LookoutLocal Bandits','Wastes Lookout','regular',true,15,'humanoid',NULL,NULL),
  ('4edf1904-aa0f-4145-867f-4eb2d8983a60','Wayfaring Scholar','Wayfaring Scholar','regular',true,41,'humanoid',NULL,NULL),
  ('96ae7e9b-f97b-4710-a4bb-69d9f8ac9bb9','Waylaid Deserter','Waylaid Deserter','regular',true,4,'humanoid',NULL,NULL),
  ('4f3e9b00-ab9f-4560-9393-a4aec640d326','Waylaid Scoundrel','Waylaid Scoundrel','regular',true,2,'humanoid',NULL,NULL),
  ('8a68dd17-ed4f-4b8b-9aff-81c7bf363417','Weary Pilgrim','Weary Pilgrim','regular',true,26,'humanoid',NULL,NULL),
  ('5dd4052d-201d-43b7-be2a-514c06bc395e','Weaver-in-the-Wind','Weaver-in-the-Wind','regular',false,32,'spirit','ghost',NULL),
  ('818aa3c8-d721-4850-ae29-e3bae5383351','Web-Cloaked Ravager','Wolf','regular',false,30,'beast','wolf',NULL),
  ('03329559-dbaa-4632-a5d1-dd9a1ba25009','Weeping Apparition','Weeping Apparition','rare',false,26,'spirit','ghost',NULL),
  ('12c3f897-6649-440f-a699-0d4ed69ac2c1','Whispering Midge Swarm','Midge Swarm','regular',false,28,'arthropod','midge',NULL),
  ('1131fbf3-2871-40ed-a5eb-8f945c09b86b','Whispering Outcast','Whispering Outcast','regular',true,5,'humanoid',NULL,NULL),
  ('3ef23467-8e96-48e0-9f8e-5be1399dafca','Whispering Stalker','Whispering Stalker','regular',false,31,'elemental','air_elemental',NULL),
  ('04c59592-e856-4235-aa05-613c5f227b62','Wind-Sear Hermit','Wind-Sear Hermit','regular',true,40,'humanoid',NULL,NULL),
  ('a8348269-9935-4978-964f-6f5df11a5ce1','Wooly Hill-Grazer','Wooly Hill-Grazer','regular',false,12,'beast',NULL,NULL),
  ('b7d7cd9f-fadb-4062-bc1a-5a24f48620ea','Yrsa Rimefeather, the Gale-Huntress','Yrsa Rimefeather, the Gale-Huntress','boss',true,22,'humanoid',NULL,NULL),
  ('75d98ddd-390d-4b33-be02-b4049c40c507','Zhar’gorath, the Chain of Cinders','Zhar’gorath, the Chain of Cinders','boss',false,45,'elemental','fire_elemental',NULL),
  ('ffff5025-0000-4000-8000-000000000001','ZZ_COMBAT2_TEST_BOSS_SENTINEL','ZZ_COMBAT2_TEST_BOSS_SENTINEL','boss',false,25,NULL,NULL,NULL),
  ('ffff5022-0000-4000-8000-000000000001','ZZ_COMBAT2_TEST_EQUAL_AGGRESSOR','ZZ_COMBAT2_TEST_EQUAL_AGGRESSOR','regular',false,20,NULL,NULL,NULL),
  ('ffff5023-0000-4000-8000-000000000001','ZZ_COMBAT2_TEST_HIGH_BRUTE','ZZ_COMBAT2_TEST_HIGH_BRUTE','rare',false,28,NULL,NULL,NULL),
  ('ffff5024-0000-4000-8000-000000000001','ZZ_COMBAT2_TEST_HIGH_SKIRMISHER','ZZ_COMBAT2_TEST_HIGH_SKIRMISHER','regular',false,24,NULL,NULL,NULL),
  ('ffff5020-0000-4000-8000-000000000001','ZZ_COMBAT2_TEST_LOW_AGGRESSOR','ZZ_COMBAT2_TEST_LOW_AGGRESSOR','regular',false,5,NULL,NULL,NULL),
  ('ffff5021-0000-4000-8000-000000000001','ZZ_COMBAT2_TEST_LOW_PASSIVE','ZZ_COMBAT2_TEST_LOW_PASSIVE','regular',false,5,NULL,NULL,NULL);

DO $guard$
BEGIN
  IF (SELECT count(*) FROM public.creatures)<>459 OR (SELECT count(*) FROM creature_identity_v3_map)<>459
    OR EXISTS(SELECT 1 FROM public.creatures c FULL JOIN creature_identity_v3_map m ON m.creature_id=c.id
      WHERE c.id IS NULL OR m.creature_id IS NULL OR c.name IS DISTINCT FROM m.previous_name
        OR c.rarity IS DISTINCT FROM m.rarity OR c.is_humanoid IS DISTINCT FROM m.is_humanoid OR c.level IS DISTINCT FROM m.level) THEN
    RAISE EXCEPTION 'Creature V3 source catalogue changed; migration refused';
  END IF;
END $guard$;

CREATE TEMP TABLE creature_identity_v3_preserved ON COMMIT DROP AS
SELECT c.id, to_jsonb(c)-ARRAY['name','family_id','species_id','variant'] AS preserved
FROM public.creatures c;

INSERT INTO public.creature_identity_v3_backup(creature_id,previous_name,applied_name,family_key,species_key,variant)
SELECT creature_id,previous_name,new_name,family_key,species_key,variant FROM creature_identity_v3_map;

UPDATE public.creatures c SET name=m.new_name,family_id=f.id,species_id=s.id,variant=m.variant
FROM creature_identity_v3_map m
LEFT JOIN public.creature_families f ON f.key=m.family_key
LEFT JOIN public.creature_species s ON s.key=m.species_key
WHERE c.id=m.creature_id;

DO $verify$
BEGIN
  IF (SELECT count(*) FROM public.creature_identity_v3_backup)<>459 OR EXISTS(
    SELECT 1 FROM public.creatures c JOIN creature_identity_v3_map m ON m.creature_id=c.id
    LEFT JOIN public.creature_families f ON f.id=c.family_id LEFT JOIN public.creature_species s ON s.id=c.species_id
    WHERE c.name IS DISTINCT FROM m.new_name OR c.variant IS DISTINCT FROM m.variant
      OR f.key IS DISTINCT FROM m.family_key OR s.key IS DISTINCT FROM m.species_key) THEN
    RAISE EXCEPTION 'Creature V3 identity application verification failed';
  END IF;
  IF EXISTS(SELECT 1 FROM creature_identity_v3_preserved p JOIN public.creatures c ON c.id=p.id
    WHERE p.preserved IS DISTINCT FROM (to_jsonb(c)-ARRAY['name','family_id','species_id','variant'])) THEN
    RAISE EXCEPTION 'Creature V3 gameplay/reference preservation verification failed';
  END IF;
  IF EXISTS(SELECT 1 FROM public.creatures WHERE name LIKE 'ZZ\_%' AND (family_id IS NOT NULL OR species_id IS NOT NULL OR variant IS NOT NULL)) THEN
    RAISE EXCEPTION 'Creature V3 test fixtures must remain unclassified';
  END IF;
END $verify$;

CREATE OR REPLACE FUNCTION public.admin_creature_mutate(_action text, _creature_id uuid, _expected jsonb, _patch jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
DECLARE c public.creatures; desired public.creatures; key text; answer text; protected boolean; multiplier numeric;
 hp_mult numeric; ac_add integer; base integer; generated_max integer; new_hp integer; dest uuid; all_match boolean;
BEGIN
 IF auth.uid() IS NULL OR public.is_steward_or_overlord() IS DISTINCT FROM true THEN
   answer:='not_authorized';
 ELSIF _creature_id IS NULL OR _action IS NULL OR _action NOT IN('save','create','move','delete')
 OR jsonb_typeof(_expected) IS DISTINCT FROM 'object' OR jsonb_typeof(_patch) IS DISTINCT FROM 'object' THEN
   answer:='invalid_request';
 ELSE
   IF _action IN('save','create') THEN
     IF EXISTS(SELECT 1 FROM jsonb_object_keys(_patch) k WHERE k NOT IN('name','description','node_id','level','rarity',
       'is_aggressive','is_humanoid','respawn_seconds','boss_crit_flavors','boss_death_cry','boss_cast','regen_percent_4s','max_hp',
        'family_id','species_id','variant'))
       OR (_action='save' AND _patch?'node_id') OR (_action='create' AND _patch?'max_hp') THEN
       RAISE EXCEPTION 'invalid config fields' USING ERRCODE='22023';
     END IF;
     IF EXISTS(SELECT 1 FROM jsonb_each(_patch) v WHERE v.key IN('level','respawn_seconds','max_hp') AND coalesce(v.value#>>'{}','') !~ '^[0-9]+$') THEN RAISE EXCEPTION 'integer config required' USING ERRCODE='22023'; END IF;
     IF _patch?'regen_percent_4s' AND (coalesce(_patch->>'regen_percent_4s','') !~ '^(0|[1-9][0-9]*)(\.[0-9]{1,2})?$'
       OR length(_patch->>'regen_percent_4s')>6) THEN RAISE EXCEPTION 'invalid rate' USING ERRCODE='22023'; END IF;
   ELSIF (_action='move' AND (_patch-'node_id'<>'{}' OR NOT _patch?'node_id'))
      OR (_action='delete' AND _patch<>'{}') THEN RAISE EXCEPTION 'invalid action fields' USING ERRCODE='22023'; END IF;
   protected:=_action<>'save' OR EXISTS(SELECT 1 FROM jsonb_object_keys(_patch) k WHERE k NOT IN('name','description','family_id','species_id','variant'));
   dest:=CASE WHEN _action IN('move','create') THEN (_patch->>'node_id')::uuid END;
   IF protected THEN
     -- Serialize concurrent creation of this one stable identity BEFORE coverage;
     -- no other supported branch takes this request-independent creation key.
     IF _action='create' THEN PERFORM pg_advisory_xact_lock(hashtextextended('creature-create:'||_creature_id::text,0)); END IF;
     PERFORM public.creature_admin_cover(_creature_id,dest);
   END IF;
   SELECT * INTO c FROM public.creatures WHERE id=_creature_id FOR UPDATE;
   IF _action='create' AND FOUND THEN answer:='identity_exists';
   ELSIF _action<>'create' AND NOT FOUND THEN answer:=CASE WHEN _action='delete' THEN 'already_absent' ELSE 'not_found' END;
   ELSE
     IF _action='create' THEN
       SELECT * INTO c FROM jsonb_populate_record(NULL::public.creatures,
         '{"description":"","level":1,"rarity":"regular","is_aggressive":false,"is_humanoid":false,"respawn_seconds":300,"regen_percent_4s":2,"boss_crit_flavors":[],"boss_death_cry":"","boss_cast":null}');
     END IF;
     desired:=jsonb_populate_record(c,_patch);
     desired.variant:=CASE WHEN _patch?'variant' THEN nullif(btrim(desired.variant),'') ELSE c.variant END;
     IF desired.family_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.creature_families f WHERE f.id=desired.family_id) THEN
       RAISE EXCEPTION 'invalid creature family' USING ERRCODE='22023';
     END IF;
     IF desired.species_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.creature_species s WHERE s.id=desired.species_id) THEN
       RAISE EXCEPTION 'invalid creature species' USING ERRCODE='22023';
     END IF;
     IF _action IN('save','create') THEN
       IF desired.name IS NULL OR btrim(desired.name)='' OR desired.description IS NULL
         OR desired.level IS NULL OR desired.level<1
         OR desired.rarity IS NULL OR desired.rarity::text NOT IN('regular','rare','boss') OR desired.respawn_seconds IS NULL OR desired.respawn_seconds<0
         OR desired.is_aggressive IS NULL OR desired.is_humanoid IS NULL OR desired.regen_percent_4s IS NULL
         OR desired.regen_percent_4s<0 OR desired.regen_percent_4s>100 THEN RAISE EXCEPTION 'invalid config' USING ERRCODE='22023'; END IF;
       -- Existing rich boss documents need the real catalogue validator, not a
       -- permissive JSON recreation here. Unchanged documents are preserved.
       IF desired.boss_cast IS DISTINCT FROM c.boss_cast AND NOT public.creature_admin_boss_valid(desired.boss_cast) THEN answer:='unsupported_boss'; END IF;
       IF _patch?'boss_crit_flavors' AND (jsonb_typeof(desired.boss_crit_flavors) IS DISTINCT FROM 'array') THEN
         RAISE EXCEPTION 'flavor array required' USING ERRCODE='22023';
       END IF;
     END IF;
     all_match:=_action='save';
     FOR key IN SELECT jsonb_object_keys(_patch) LOOP
       IF (CASE WHEN key='is_aggressive' THEN to_jsonb(c.base_aggressive) ELSE to_jsonb(c)->key END)
          IS DISTINCT FROM to_jsonb(desired)->key THEN all_match:=false; END IF;
     END LOOP;
     IF _action='move' THEN all_match:=c.node_id IS NOT DISTINCT FROM dest; END IF;
     IF answer IS NULL AND all_match THEN answer:='already_matches'; END IF;
     IF answer IS NULL AND _action<>'create' THEN
       -- Exactly touched fields, plus derived-max dependencies or displayed delete identity.
       IF _action='delete' THEN
         IF NOT (_expected ?& ARRAY['name','node_id']) OR _expected-ARRAY['name','node_id']<>'{}' THEN answer:='invalid_request'; END IF;
       ELSIF _action='move' THEN
         IF NOT _expected?'node_id' OR _expected-'node_id'<>'{}' THEN answer:='invalid_request'; END IF;
       ELSE
         IF EXISTS(SELECT 1 FROM jsonb_object_keys(_patch) k WHERE NOT _expected?k)
           OR EXISTS(SELECT 1 FROM jsonb_object_keys(_expected) k WHERE NOT _patch?k AND NOT
             ((_patch?'level' OR _patch?'rarity') AND k IN('level','rarity','max_hp')))
           OR ((_patch?'level' OR _patch?'rarity') AND NOT _expected ?& ARRAY['level','rarity','max_hp'])
           THEN answer:='invalid_request'; END IF;
       END IF;
       FOR key IN SELECT jsonb_object_keys(_expected) LOOP
         IF (CASE WHEN key='regen_percent_4s' THEN to_jsonb(c.regen_percent_4s) WHEN key='is_aggressive' THEN to_jsonb(c.base_aggressive) ELSE to_jsonb(c)->key END) IS DISTINCT FROM (CASE WHEN key='regen_percent_4s' THEN to_jsonb((_expected->>key)::numeric) ELSE _expected->key END) THEN answer:=coalesce(answer,'stale'); END IF;
       END LOOP;
     END IF;
     IF answer IS NULL AND protected THEN
       IF public.creature_regen_blocked(_creature_id) OR (dest IS NOT NULL AND EXISTS(
         SELECT 1 FROM public.node_encounter WHERE node_id=dest AND (status='active' OR claim_token IS NOT NULL)))
         THEN answer:='combat_active';
       ELSIF (_action='delete' OR (_action='move' AND dest IS NULL)) AND public.creature_admin_referenced(_creature_id) THEN answer:='retained_references';
       ELSIF EXISTS(SELECT 1 FROM public.node_creature WHERE creature_id=_creature_id AND spawn_seq<>c.spawn_seq) THEN
         answer:='integration_required'; -- safe-ended projection transfer/config awaits full HP cutover
       END IF;
       IF dest IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.nodes WHERE id=dest) THEN answer:='invalid_request'; END IF;
       IF _action='move' AND dest IS NOT NULL AND (NOT EXISTS(SELECT 1 FROM public.node_encounter WHERE node_id=dest AND status='ended')
         OR EXISTS(SELECT 1 FROM public.node_encounter e WHERE e.node_id=dest AND (
           EXISTS(SELECT 1 FROM public.node_effect x WHERE x.encounter_id=e.id)
           OR EXISTS(SELECT 1 FROM public.node_creature nc WHERE nc.encounter_id=e.id AND nc.pending_action IS NOT NULL)
           OR EXISTS(SELECT 1 FROM public.node_intent i WHERE i.encounter_id=e.id AND i.status='pending')
           OR EXISTS(SELECT 1 FROM public.node_pending_event p WHERE p.encounter_id=e.id AND p.consumed_at IS NULL))))
       THEN answer:='integration_required'; END IF;
     END IF;
     IF answer IS NULL THEN
       IF _action='create' OR (_action='save' AND (_patch?'level' OR _patch?'rarity')) THEN
         IF _patch?'max_hp' THEN RAISE EXCEPTION 'derived and explicit max conflict' USING ERRCODE='22023'; END IF;
         multiplier:=CASE desired.rarity::text WHEN 'rare' THEN 1.3 WHEN 'boss' THEN 2.5 ELSE 1 END;
         hp_mult:=CASE desired.rarity::text WHEN 'rare' THEN 1.5 WHEN 'boss' THEN 6 ELSE 1 END;
         ac_add:=CASE desired.rarity::text WHEN 'boss' THEN 6 ELSE 2 END;
         base:=8+floor(desired.level::numeric*0.7)::integer;
         desired.stats:=jsonb_build_object('str',round(base*multiplier),'dex',round((base-1)*multiplier));
         desired.ac:=round(10+desired.level::numeric*0.575+ac_add)::integer;
         desired.max_hp:=round((15+desired.level::numeric*8)*hp_mult)::integer;
       END IF;
       IF _action='create' THEN
         INSERT INTO public.creatures(id,name,description,node_id,level,rarity,hp,max_hp,stats,ac,is_aggressive,base_aggressive,
           is_humanoid,respawn_seconds,boss_crit_flavors,boss_death_cry,boss_cast,regen_percent_4s,family_id,species_id,variant,
           regen_eligible_since,regen_accounted_at)
         VALUES(_creature_id,btrim(desired.name),desired.description,dest,desired.level,desired.rarity,desired.max_hp,desired.max_hp,
           desired.stats,desired.ac,desired.is_aggressive,desired.is_aggressive,desired.is_humanoid,desired.respawn_seconds,
           desired.boss_crit_flavors,desired.boss_death_cry,desired.boss_cast,desired.regen_percent_4s,
           desired.family_id,desired.species_id,desired.variant,now(),now());
         UPDATE public.creatures SET regen_generation=spawn_seq WHERE id=_creature_id;
         answer:='created';
       ELSIF _action='delete' THEN DELETE FROM public.creatures WHERE id=_creature_id; answer:='deleted';
       ELSIF NOT protected THEN
         UPDATE public.creatures SET name=desired.name,description=desired.description,family_id=desired.family_id,species_id=desired.species_id,
           variant=desired.variant WHERE id=_creature_id; answer:='updated';
       ELSE
         PERFORM public.creature_regen_settle(_creature_id,now());
         SELECT * INTO STRICT c FROM public.creatures WHERE id=_creature_id;
         IF desired.max_hp IS NULL OR desired.max_hp<1 THEN RAISE EXCEPTION 'invalid maximum' USING ERRCODE='22023'; END IF;
         new_hp:=CASE WHEN c.is_alive THEN greatest(1,desired.max_hp-(c.max_hp-c.hp)) ELSE 0 END;
         IF _action='move' THEN
           UPDATE public.node_creature SET encounter_id=(SELECT id FROM public.node_encounter WHERE node_id=dest),
             engaged=false,tank_fighter_id=NULL WHERE creature_id=_creature_id AND spawn_seq=c.spawn_seq;
           UPDATE public.creatures SET node_id=dest WHERE id=_creature_id;
           UPDATE public.node_encounter SET state_version=state_version+1,claim_token=NULL,claimed_tick=NULL,claim_expires_at=NULL
             WHERE node_id=c.node_id OR node_id=dest;
         ELSE
           UPDATE public.creatures SET name=desired.name,description=desired.description,level=desired.level,rarity=desired.rarity,
           stats=desired.stats,ac=desired.ac,is_aggressive=CASE WHEN _patch?'is_aggressive' THEN desired.is_aggressive ELSE c.is_aggressive END,
           base_aggressive=CASE WHEN _patch?'is_aggressive' THEN desired.is_aggressive ELSE c.base_aggressive END,
           is_humanoid=desired.is_humanoid,respawn_seconds=desired.respawn_seconds,boss_crit_flavors=desired.boss_crit_flavors,
           boss_death_cry=desired.boss_death_cry,boss_cast=desired.boss_cast,max_hp=desired.max_hp,hp=new_hp,
           regen_percent_4s=desired.regen_percent_4s,
           family_id=desired.family_id,species_id=desired.species_id,variant=desired.variant,
           regen_credit=CASE WHEN desired.regen_percent_4s<>c.regen_percent_4s OR new_hp=desired.max_hp THEN 0 ELSE regen_credit END,
           regen_accounted_at=CASE WHEN desired.regen_percent_4s<>c.regen_percent_4s OR desired.max_hp<>c.max_hp THEN now() ELSE regen_accounted_at END
           WHERE id=_creature_id;
         END IF;
         UPDATE public.node_creature SET hp=new_hp,is_alive=c.is_alive WHERE creature_id=_creature_id AND spawn_seq=c.spawn_seq;
         IF _action='save' THEN
           UPDATE public.node_encounter SET state_version=state_version+1,claim_token=NULL,claimed_tick=NULL,claim_expires_at=NULL
             WHERE id IN(SELECT encounter_id FROM public.node_creature WHERE creature_id=_creature_id AND spawn_seq=c.spawn_seq);
         END IF;
         answer:='updated';
       END IF;
     END IF;
   END IF;
 END IF;
 RETURN jsonb_build_object('ok',answer IN('updated','created','already_matches','deleted','already_absent'),
   'kind',answer,'creatureId',_creature_id);
EXCEPTION WHEN invalid_parameter_value OR invalid_text_representation OR numeric_value_out_of_range OR check_violation OR not_null_violation THEN
 RETURN jsonb_build_object('ok',false,'kind','invalid_request','creatureId',_creature_id);
END $function$;

COMMENT ON FUNCTION public.admin_creature_mutate(text,uuid,jsonb,jsonb) IS
  'Guarded creature administration. Name, description, Family, Species and Variant are metadata-only and never settle or rewrite HP.';
