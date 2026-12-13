-- Cover the new foreign keys without changing data or access rules.
CREATE INDEX character_familiarity_award_character_id_idx
ON public.character_familiarity_award (character_id);
CREATE INDEX character_family_familiarity_family_id_idx
ON public.character_family_familiarity (family_id);
CREATE INDEX character_family_species_family_id_idx
ON public.character_family_species (family_id);
CREATE INDEX character_family_species_species_id_idx
ON public.character_family_species (species_id);
CREATE INDEX character_species_familiarity_species_id_idx
ON public.character_species_familiarity (species_id);
