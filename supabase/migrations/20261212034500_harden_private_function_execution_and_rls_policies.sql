-- Keep exposed RPCs SECURITY INVOKER. Privileged table operations live in the
-- unexposed private schema and are called only through the narrow public wrappers.
GRANT USAGE ON SCHEMA private TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.cookbook_register_user(p_visitor_id text)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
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
    ON CONFLICT (visitor_id) DO UPDATE SET user_id = EXCLUDED.user_id;
  ELSE
    INSERT INTO private.cookbook_visitors(visitor_id, user_id)
    VALUES (p_visitor_id, NULL)
    ON CONFLICT (visitor_id) DO NOTHING;
  END IF;

  SELECT
    COALESCE((SELECT registered_users FROM private.cookbook_user_totals WHERE singleton = true), 0)
    + (SELECT count(*) FROM private.cookbook_visitors WHERE user_id IS NULL)
  INTO total_users;

  RETURN COALESCE(total_users, 0);
END;
$$;
REVOKE ALL ON FUNCTION private.cookbook_register_user(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.cookbook_register_user(text) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.cookbook_register_user(p_visitor_id text)
RETURNS bigint
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$ SELECT private.cookbook_register_user(p_visitor_id); $$;
REVOKE ALL ON FUNCTION public.cookbook_register_user(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_register_user(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.cookbook_counter(p_key text, p_increment boolean DEFAULT false)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  result_value bigint;
BEGIN
  IF p_key IS NULL OR p_key NOT IN ('visits','actions') THEN
    RAISE EXCEPTION 'Unsupported cookbook counter';
  END IF;

  IF p_increment THEN
    INSERT INTO private.cookbook_counters(counter_key, value, updated_at)
    VALUES (p_key, 1, now())
    ON CONFLICT (counter_key) DO UPDATE
      SET value = private.cookbook_counters.value + 1, updated_at = now()
    RETURNING value INTO result_value;
  ELSE
    SELECT value INTO result_value
    FROM private.cookbook_counters
    WHERE counter_key = p_key;
  END IF;

  RETURN COALESCE(result_value, 0);
END;
$$;
REVOKE ALL ON FUNCTION private.cookbook_counter(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.cookbook_counter(text, boolean) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.cookbook_counter(p_key text, p_increment boolean DEFAULT false)
RETURNS bigint
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$ SELECT private.cookbook_counter(p_key, p_increment); $$;
REVOKE ALL ON FUNCTION public.cookbook_counter(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_counter(text, boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.cookbook_increment_community_counter(p_key text)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  result_value bigint;
BEGIN
  IF p_key IS NULL OR p_key NOT IN ('recipes_saved','community_hearts','dishes_shared') THEN
    RAISE EXCEPTION 'Unsupported community counter';
  END IF;

  INSERT INTO private.cookbook_counters(counter_key, value, updated_at)
  VALUES (p_key, 1, now())
  ON CONFLICT (counter_key) DO UPDATE
    SET value = private.cookbook_counters.value + 1, updated_at = now()
  RETURNING value INTO result_value;

  RETURN result_value;
END;
$$;
REVOKE ALL ON FUNCTION private.cookbook_increment_community_counter(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.cookbook_increment_community_counter(text) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.cookbook_increment_community_counter(p_key text)
RETURNS bigint
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$ SELECT private.cookbook_increment_community_counter(p_key); $$;
REVOKE ALL ON FUNCTION public.cookbook_increment_community_counter(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_increment_community_counter(text) TO anon, authenticated;

REVOKE ALL ON TABLE private.cookbook_email_subscribers FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "No direct client access" ON private.cookbook_visitors;
CREATE POLICY "No direct client access"
ON private.cookbook_visitors FOR ALL TO anon, authenticated
USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "No direct client access" ON private.cookbook_email_subscribers;
CREATE POLICY "No direct client access"
ON private.cookbook_email_subscribers FOR ALL TO anon, authenticated
USING (false) WITH CHECK (false);
