-- Preserve pickup authority, ownership, uniqueness checks, signatures and ACLs.
-- Normalize only the two empty representations; never discard actual gem data.
-- Managed Drizzle owns the outer transaction. No historical migration replay.
DO $repair$
DECLARE
  target regprocedure := 'public.pickup_ground_loot(uuid,uuid)'::regprocedure;
  definition text;
  before_acl aclitem[];
  before_owner oid;
  before_settings text[];
  before_definer boolean;
  old_expression constant text := 'COALESCE(_loot.applied_gems, ''[]''::jsonb)';
  new_expression constant text := 'CASE WHEN _loot.applied_gems IS NULL OR _loot.applied_gems = ''[]''::jsonb THEN ''{}''::jsonb ELSE _loot.applied_gems END';
BEGIN
  SELECT pg_get_functiondef(oid), proacl, proowner, proconfig, prosecdef
  INTO definition, before_acl, before_owner, before_settings, before_definer
  FROM pg_proc WHERE oid = target;
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid = target) <> '0531786a6603b3a61a4a659b83c787b1' THEN
    RAISE EXCEPTION 'pickup_ground_loot changed since review';
  END IF;
  IF (length(definition) - length(replace(definition, old_expression, ''))) / length(old_expression) <> 1 THEN
    RAISE EXCEPTION 'expected exactly one pickup gem expression';
  END IF;
  EXECUTE replace(definition, old_expression, new_expression);
  IF EXISTS (SELECT 1 FROM pg_proc WHERE oid = target AND
    (proacl IS DISTINCT FROM before_acl OR proowner <> before_owner
      OR proconfig IS DISTINCT FROM before_settings OR prosecdef <> before_definer)) THEN
    RAISE EXCEPTION 'pickup authority metadata changed';
  END IF;
END;
$repair$;