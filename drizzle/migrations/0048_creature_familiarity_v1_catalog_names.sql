-- Use the installed V3 catalog display_name columns; fail closed on any other schema.
-- Carry rank wording through the existing combat2_sync safe-event text field.
CREATE OR REPLACE FUNCTION public.creature_familiarity_publish_rank_events()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public, pg_temp AS $$
DECLARE
  rank_labels text[] := ARRAY['Unknown','Recognized','Familiar','Experienced','Expert','Mastered'];
BEGIN
  WITH eligible AS (
    SELECT a.*, ch.name AS character_name, cs.display_name AS species_name, cf.display_name AS family_name
    FROM public.character_familiarity_award a
    JOIN public.characters ch ON ch.id = a.character_id
    LEFT JOIN public.creature_species cs ON cs.id = a.species_id
    LEFT JOIN public.creature_families cf ON cf.id = a.family_id
    WHERE a.encounter_id = NEW.encounter_id AND a.announced_at IS NULL
  ), rank_events AS (
    SELECT e.id AS award_id, x.scope, x.old_rank, x.new_rank, e.*
    FROM eligible e
    CROSS JOIN LATERAL (VALUES
      ('species', e.species_old_rank, e.species_new_rank),
      ('family', e.family_old_rank, e.family_new_rank)
    ) AS x(scope, old_rank, new_rank)
    WHERE x.new_rank > x.old_rank
  ), additions AS (
    SELECT jsonb_agg(jsonb_build_object(
      'kind', 'familiarity_rank_up',
      'id', 'familiarity:' || r.award_id::text || ':' || r.scope,
      'actor', jsonb_build_object('type', 'character', 'id', r.character_id, 'name', r.character_name),
      'target', jsonb_build_object('type', 'creature', 'id', r.creature_id),
      'meta', jsonb_build_object(
        'text', 'Your familiarity with ' || COALESCE(CASE WHEN r.scope = 'species' THEN r.species_name ELSE r.family_name END, 'creature') || ' rises to ' || rank_labels[r.new_rank + 1] || '.',
        'familiarityScope', r.scope,
        'rank', r.new_rank,
        'rankLabel', rank_labels[r.new_rank + 1],
        'speciesId', r.species_id,
        'speciesName', r.species_name,
        'familyId', r.family_id,
        'familyName', r.family_name,
        'creatureName', (SELECT name FROM public.creatures WHERE id = r.creature_id)
      )
    ) ORDER BY r.created_at, r.award_id, r.scope) AS events
    FROM rank_events r
  )
  UPDATE public.node_tick_batch b
  SET events = COALESCE(b.events, '[]'::jsonb) || COALESCE((SELECT events FROM additions), '[]'::jsonb)
  WHERE b.id = NEW.id;

  UPDATE public.character_familiarity_award a SET announced_at = now()
  WHERE a.encounter_id = NEW.encounter_id AND a.announced_at IS NULL;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.creature_familiarity_publish_rank_events() FROM PUBLIC, anon, authenticated, service_role;
