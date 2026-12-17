
DECLARE
  _new_count integer;
BEGIN
  IF _delta IS NULL OR _delta <= 0 THEN
    RAISE EXCEPTION 'add_material requires a positive delta (got %)', _delta;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.materials WHERE key = _key) THEN
    RAISE EXCEPTION 'Unknown material key: %', _key;
  END IF;

  INSERT INTO public.character_materials (character_id, material_key, count, updated_at)
  VALUES (_character_id, _key, _delta, now())
  ON CONFLICT (character_id, material_key)
  DO UPDATE SET count = character_materials.count + _delta, updated_at = now()
  RETURNING count INTO _new_count;

  RETURN _new_count;
END;
