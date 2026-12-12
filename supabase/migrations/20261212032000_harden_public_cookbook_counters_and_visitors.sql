-- Protect raw browser/account identifiers and keep public activity counters RPC-only.
-- The browser app already uses cookbook_register_user() and the counter RPCs.
REVOKE ALL ON TABLE private.cookbook_visitors FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "Public can read cookbook visitor count rows" ON private.cookbook_visitors;
DROP POLICY IF EXISTS "Guests can register a browser visitor" ON private.cookbook_visitors;
DROP POLICY IF EXISTS "Members can register a browser visitor" ON private.cookbook_visitors;
DROP POLICY IF EXISTS "Members can associate their browser with their account" ON private.cookbook_visitors;
DROP POLICY IF EXISTS "Members can remove their duplicate browser records" ON private.cookbook_visitors;

CREATE OR REPLACE FUNCTION public.cookbook_register_user(p_visitor_id text)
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
REVOKE ALL ON FUNCTION public.cookbook_register_user(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_register_user(text) TO anon, authenticated;

-- Counters are readable as totals, but clients must increment them through the
-- allow-listed RPCs rather than submitting arbitrary values to the private table.
REVOKE INSERT, UPDATE, DELETE ON TABLE private.cookbook_counters FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE private.cookbook_counters TO anon, authenticated;
DROP POLICY IF EXISTS "Public can create approved cookbook counters" ON private.cookbook_counters;
DROP POLICY IF EXISTS "Public can update approved cookbook counters" ON private.cookbook_counters;

CREATE OR REPLACE FUNCTION public.cookbook_counter(p_key text, p_increment boolean DEFAULT false)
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
REVOKE ALL ON FUNCTION public.cookbook_counter(text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_counter(text, boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.cookbook_increment_community_counter(p_key text)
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
REVOKE ALL ON FUNCTION public.cookbook_increment_community_counter(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_increment_community_counter(text) TO anon, authenticated;

-- Public dish submissions must remain pending until the sole moderator approves them.
DROP POLICY IF EXISTS "Visitors can share community dishes" ON public.community_dishes;
CREATE POLICY "Visitors can share community dishes"
ON public.community_dishes FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(author_id) BETWEEN 8 AND 100
  AND char_length(author_name) BETWEEN 1 AND 48
  AND char_length(title) BETWEEN 2 AND 100
  AND char_length(story) <= 1200
  AND jsonb_typeof(recipe) = 'object'
  AND moderation_status = 'pending'
);
