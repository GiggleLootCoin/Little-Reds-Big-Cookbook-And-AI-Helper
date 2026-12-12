-- Give the public counters clear, separate meanings:
-- registered accounts, unique anonymous guest browsers, visits and Show Love presses.
ALTER TABLE private.cookbook_counters
  DROP CONSTRAINT IF EXISTS cookbook_counters_counter_key_check;
ALTER TABLE private.cookbook_counters
  ADD CONSTRAINT cookbook_counters_counter_key_check
  CHECK (counter_key IN ('visits','actions','recipes_saved','community_hearts','dishes_shared','show_love'));

INSERT INTO private.cookbook_counters(counter_key,value)
VALUES ('show_love',0)
ON CONFLICT (counter_key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.cookbook_community_stats()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE result jsonb;
BEGIN
  SELECT jsonb_object_agg(counter_key,value) INTO result
  FROM private.cookbook_counters
  WHERE counter_key IN ('visits','actions','recipes_saved','community_hearts','dishes_shared','show_love');
  RETURN COALESCE(result,'{}'::jsonb);
END;
$$;
REVOKE ALL ON FUNCTION public.cookbook_community_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_community_stats() TO anon,authenticated;

CREATE OR REPLACE FUNCTION public.cookbook_increment_community_counter(p_key text)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE result_value bigint;
BEGIN
  IF p_key IS NULL OR p_key NOT IN ('recipes_saved','community_hearts','dishes_shared','show_love') THEN
    RAISE EXCEPTION 'Unsupported community counter';
  END IF;
  INSERT INTO private.cookbook_counters(counter_key,value,updated_at)
  VALUES (p_key,1,now())
  ON CONFLICT (counter_key) DO UPDATE
    SET value = private.cookbook_counters.value + 1, updated_at = now()
  RETURNING value INTO result_value;
  RETURN result_value;
END;
$$;
REVOKE ALL ON FUNCTION public.cookbook_increment_community_counter(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_increment_community_counter(text) TO anon,authenticated;

CREATE OR REPLACE FUNCTION public.cookbook_audience_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'registered_members', COALESCE((SELECT registered_users FROM private.cookbook_user_totals WHERE singleton = true),0),
    'guests', (SELECT count(*) FROM private.cookbook_visitors WHERE user_id IS NULL)
  );
$$;
REVOKE ALL ON FUNCTION public.cookbook_audience_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_audience_stats() TO anon,authenticated;
