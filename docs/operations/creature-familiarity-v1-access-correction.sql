-- Remove inherited/default write access: player-facing rows are read-only.
REVOKE ALL ON public.creature_familiarity_config FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.character_species_familiarity FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.character_family_familiarity FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.character_family_species FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.creature_familiarity_config TO authenticated;
GRANT SELECT ON public.character_species_familiarity TO authenticated;
GRANT SELECT ON public.character_family_familiarity TO authenticated;
GRANT SELECT ON public.character_family_species TO authenticated;

-- The private ledger remains server-only.
REVOKE ALL ON public.character_familiarity_award FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.character_familiarity_award TO service_role;
