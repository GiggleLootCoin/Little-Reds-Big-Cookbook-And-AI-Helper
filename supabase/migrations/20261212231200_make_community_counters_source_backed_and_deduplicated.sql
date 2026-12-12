-- Public counters must reflect real community activity, not arbitrary client RPC calls.
CREATE TABLE IF NOT EXISTS private.cookbook_love_events (
  visitor_id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);
ALTER TABLE private.cookbook_love_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.cookbook_love_events FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.cookbook_show_love(p_visitor_id text)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE total_love bigint;
BEGIN
  IF p_visitor_id IS NULL OR char_length(p_visitor_id) < 13 OR char_length(p_visitor_id) > 128
     OR p_visitor_id !~ '^(user|guest)-[A-Za-z0-9_-]{8,120}$' THEN
    RAISE EXCEPTION 'Invalid visitor identifier' USING ERRCODE = '22023';
  END IF;
  INSERT INTO private.cookbook_love_events(visitor_id)
  VALUES (p_visitor_id) ON CONFLICT (visitor_id) DO NOTHING;
  SELECT count(*) INTO total_love FROM private.cookbook_love_events;
  RETURN COALESCE(total_love, 0);
END;
$function$;
REVOKE ALL ON FUNCTION private.cookbook_show_love(text) FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.cookbook_show_love(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.cookbook_show_love(p_visitor_id text)
RETURNS bigint LANGUAGE sql SECURITY INVOKER SET search_path = ''
AS $function$ SELECT private.cookbook_show_love(p_visitor_id); $function$;
REVOKE ALL ON FUNCTION public.cookbook_show_love(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cookbook_show_love(text) TO anon, authenticated, service_role;

-- Count only genuine inserted hearts. Existing cumulative totals remain intact.
CREATE OR REPLACE FUNCTION private.increment_community_heart_counter()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
BEGIN
  INSERT INTO private.cookbook_counters(counter_key, value, updated_at)
  VALUES ('community_hearts', 1, pg_catalog.now())
  ON CONFLICT (counter_key) DO UPDATE
    SET value = private.cookbook_counters.value + 1, updated_at = pg_catalog.now();
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION private.increment_community_heart_counter() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS count_community_dish_hearts ON public.community_dish_hearts;
CREATE TRIGGER count_community_dish_hearts AFTER INSERT ON public.community_dish_hearts
FOR EACH ROW EXECUTE FUNCTION private.increment_community_heart_counter();

DROP TRIGGER IF EXISTS count_kitchen_post_hearts ON public.kitchen_post_hearts;
CREATE TRIGGER count_kitchen_post_hearts AFTER INSERT ON public.kitchen_post_hearts
FOR EACH ROW EXECUTE FUNCTION private.increment_community_heart_counter();

DROP TRIGGER IF EXISTS count_testimonial_hearts ON public.community_testimonial_hearts;
CREATE TRIGGER count_testimonial_hearts AFTER INSERT ON public.community_testimonial_hearts
FOR EACH ROW EXECUTE FUNCTION private.increment_community_heart_counter();

-- Only recipe saves remain eligible for the generic client counter.
CREATE OR REPLACE FUNCTION private.cookbook_increment_community_counter(p_key text)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
DECLARE result_value bigint;
BEGIN
  IF p_key IS NULL OR p_key <> 'recipes_saved' THEN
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

-- Count public submissions from their actual records; private posts do not count.
CREATE OR REPLACE FUNCTION private.cookbook_community_stats()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$
  SELECT jsonb_build_object(
    'visits', COALESCE((SELECT value FROM private.cookbook_counters WHERE counter_key = 'visits'), 0),
    'actions', COALESCE((SELECT value FROM private.cookbook_counters WHERE counter_key = 'actions'), 0),
    'recipes_saved', COALESCE((SELECT value FROM private.cookbook_counters WHERE counter_key = 'recipes_saved'), 0),
    'community_hearts', COALESCE((SELECT value FROM private.cookbook_counters WHERE counter_key = 'community_hearts'), 0),
    'dishes_shared',
      (SELECT count(*) FROM public.community_dishes WHERE moderation_status IN ('pending','approved'))
      + (SELECT count(*) FROM public.kitchen_posts WHERE visibility = 'public' AND moderation_status IN ('pending','approved')),
    'show_love', (SELECT count(*) FROM private.cookbook_love_events)
  );
$function$;
REVOKE ALL ON FUNCTION private.cookbook_community_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.cookbook_community_stats() TO anon, authenticated, service_role;
