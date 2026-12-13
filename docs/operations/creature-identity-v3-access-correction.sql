-- Remove inherited/default table access from the V3 catalog and private backup.
REVOKE ALL ON TABLE public.creature_families FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.creature_families TO authenticated;
GRANT ALL ON public.creature_families TO service_role;

REVOKE ALL ON TABLE public.creature_species FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.creature_species TO authenticated;
GRANT ALL ON public.creature_species TO service_role;

REVOKE ALL ON TABLE public.creature_identity_v3_backup FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.creature_identity_v3_backup TO service_role;
