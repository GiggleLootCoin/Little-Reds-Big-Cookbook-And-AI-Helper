-- Keep the REST-facing functions invoker-rights. Sensitive reads and counter
-- writes stay in the unexposed private schema behind narrowly scoped helpers.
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

CREATE OR REPLACE FUNCTION private.cookbook_community_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT COALESCE(jsonb_object_agg(counter_key, value), '{}'::jsonb)
  FROM private.cookbook_counters
  WHERE counter_key IN ('visits','actions','recipes_saved','community_hearts','dishes_shared','show_love');
$function$;

CREATE OR REPLACE FUNCTION private.cookbook_increment_community_counter(p_key text)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE result_value bigint;
BEGIN
  IF p_key IS NULL OR p_key NOT IN ('recipes_saved','community_hearts','dishes_shared','show_love') THEN
    RAISE EXCEPTION 'Unsupported community counter' USING ERRCODE = '22023';
  END IF;
  INSERT INTO private.cookbook_counters(counter_key, value, updated_at)
  VALUES (p_key, 1, pg_catalog.now())
  ON CONFLICT (counter_key) DO UPDATE
    SET value = private.cookbook_counters.value + 1, updated_at = pg_catalog.now()
  RETURNING value INTO result_value;
  RETURN result_value;
END;
$function$;

REVOKE ALL ON FUNCTION private.cookbook_audience_stats() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.cookbook_community_stats() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.cookbook_increment_community_counter(text) FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.cookbook_audience_stats() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.cookbook_community_stats() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.cookbook_increment_community_counter(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.cookbook_audience_stats()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $function$ SELECT private.cookbook_audience_stats(); $function$;

CREATE OR REPLACE FUNCTION public.cookbook_community_stats()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $function$ SELECT private.cookbook_community_stats(); $function$;

CREATE OR REPLACE FUNCTION public.cookbook_increment_community_counter(p_key text)
RETURNS bigint LANGUAGE sql SECURITY INVOKER SET search_path = ''
AS $function$ SELECT private.cookbook_increment_community_counter(p_key); $function$;

REVOKE ALL ON FUNCTION public.cookbook_audience_stats() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cookbook_community_stats() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cookbook_increment_community_counter(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_audience_stats() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cookbook_community_stats() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cookbook_increment_community_counter(text) TO anon, authenticated, service_role;
