-- Track returning guest browsers while keeping the visitor table private.
ALTER TABLE private.cookbook_visitors
  ADD COLUMN IF NOT EXISTS visit_count integer NOT NULL DEFAULT 1;

CREATE OR REPLACE FUNCTION private.cookbook_register_user(p_visitor_id text)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  current_user_id uuid := auth.uid();
  total_users bigint;
BEGIN
  IF p_visitor_id IS NULL OR char_length(p_visitor_id) < 8 OR char_length(p_visitor_id) > 100 THEN
    RAISE EXCEPTION 'Invalid visitor identifier';
  END IF;

  IF current_user_id IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM private.cookbook_visitors v
      WHERE v.visitor_id = p_visitor_id
        AND v.user_id IS NOT NULL
        AND v.user_id <> current_user_id
    ) THEN
      RAISE EXCEPTION 'This visitor identifier is already associated with another account';
    END IF;

    DELETE FROM private.cookbook_visitors
    WHERE user_id = current_user_id AND visitor_id <> p_visitor_id;

    INSERT INTO private.cookbook_visitors(visitor_id, user_id)
    VALUES (p_visitor_id, current_user_id)
    ON CONFLICT (visitor_id) DO UPDATE
      SET user_id = EXCLUDED.user_id,
          visit_count = private.cookbook_visitors.visit_count + 1;
  ELSE
    INSERT INTO private.cookbook_visitors(visitor_id, user_id)
    VALUES (p_visitor_id, NULL)
    ON CONFLICT (visitor_id) DO UPDATE
      SET visit_count = private.cookbook_visitors.visit_count + 1;
  END IF;

  SELECT
    COALESCE((SELECT registered_users FROM private.cookbook_user_totals WHERE singleton = true), 0)
    + (SELECT count(*) FROM private.cookbook_visitors WHERE user_id IS NULL)
  INTO total_users;

  RETURN COALESCE(total_users, 0);
END;
$function$;
REVOKE ALL ON FUNCTION private.cookbook_register_user(text) FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.cookbook_register_user(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.cookbook_register_user(p_visitor_id text)
RETURNS bigint
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT private.cookbook_register_user(p_visitor_id);
$function$;
REVOKE ALL ON FUNCTION public.cookbook_register_user(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_register_user(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION private.cookbook_audience_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT jsonb_build_object(
    'registered_members', COALESCE((SELECT registered_users FROM private.cookbook_user_totals WHERE singleton = true), 0),
    'guests', (SELECT count(*) FROM private.cookbook_visitors WHERE user_id IS NULL),
    'returning_visitors', (SELECT count(*) FROM private.cookbook_visitors WHERE visit_count > 1)
  );
$function$;
REVOKE ALL ON FUNCTION private.cookbook_audience_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.cookbook_audience_stats() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.cookbook_audience_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT private.cookbook_audience_stats();
$function$;
REVOKE ALL ON FUNCTION public.cookbook_audience_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_audience_stats() TO anon, authenticated, service_role;
