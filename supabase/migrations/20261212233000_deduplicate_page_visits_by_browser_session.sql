CREATE TABLE IF NOT EXISTS private.cookbook_visit_events (
  session_id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);
ALTER TABLE private.cookbook_visit_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.cookbook_visit_events FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.cookbook_record_visit(p_session_id uuid)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  inserted_rows integer;
  total_visits bigint;
BEGIN
  IF p_session_id IS NULL THEN
    RAISE EXCEPTION 'A visit session identifier is required' USING ERRCODE = '22023';
  END IF;

  INSERT INTO private.cookbook_visit_events(session_id)
  VALUES (p_session_id)
  ON CONFLICT (session_id) DO NOTHING;

  GET DIAGNOSTICS inserted_rows = ROW_COUNT;
  IF inserted_rows = 1 THEN
    INSERT INTO private.cookbook_counters(counter_key, value, updated_at)
    VALUES ('visits', 1, pg_catalog.now())
    ON CONFLICT (counter_key) DO UPDATE
      SET value = private.cookbook_counters.value + 1,
          updated_at = pg_catalog.now();
  END IF;

  SELECT value INTO total_visits
  FROM private.cookbook_counters
  WHERE counter_key = 'visits';

  RETURN COALESCE(total_visits, 0);
END;
$function$;
REVOKE ALL ON FUNCTION private.cookbook_record_visit(uuid) FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.cookbook_record_visit(uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.cookbook_record_visit(p_session_id uuid)
RETURNS bigint
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $function$
  SELECT private.cookbook_record_visit(p_session_id);
$function$;
REVOKE ALL ON FUNCTION public.cookbook_record_visit(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_record_visit(uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION private.cookbook_counter(p_key text, p_increment boolean DEFAULT false)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  result_value bigint;
BEGIN
  IF p_key IS NULL OR p_key NOT IN ('visits','actions') THEN
    RAISE EXCEPTION 'Unsupported cookbook counter' USING ERRCODE = '22023';
  END IF;

  IF p_key = 'visits' AND p_increment THEN
    RAISE EXCEPTION 'Use cookbook_record_visit for visit counting' USING ERRCODE = '22023';
  END IF;

  IF p_key = 'actions' AND p_increment THEN
    INSERT INTO private.cookbook_counters(counter_key, value, updated_at)
    VALUES (p_key, 1, pg_catalog.now())
    ON CONFLICT (counter_key) DO UPDATE
      SET value = private.cookbook_counters.value + 1,
          updated_at = pg_catalog.now()
    RETURNING value INTO result_value;
  ELSE
    SELECT value INTO result_value
    FROM private.cookbook_counters
    WHERE counter_key = p_key;
  END IF;

  RETURN COALESCE(result_value, 0);
END;
$function$;
REVOKE ALL ON FUNCTION private.cookbook_counter(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.cookbook_counter(text, boolean) TO anon, authenticated, service_role;
