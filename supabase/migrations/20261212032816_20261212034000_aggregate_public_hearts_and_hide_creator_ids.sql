-- Public clients need totals, not the visitor/supporter identifiers behind them.
GRANT USAGE ON SCHEMA private TO anon, authenticated;

REVOKE SELECT ON TABLE public.community_dish_hearts FROM PUBLIC, anon, authenticated;
REVOKE SELECT ON TABLE public.community_testimonial_hearts FROM PUBLIC, anon, authenticated;
REVOKE SELECT ON TABLE public.kitchen_post_hearts FROM PUBLIC, anon, authenticated;
REVOKE SELECT ON TABLE public.creator_hearts FROM PUBLIC, anon, authenticated;
REVOKE SELECT ON TABLE public.creator_supporters FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Anyone can count hearts" ON public.community_dish_hearts;
DROP POLICY IF EXISTS "Testimonial heart totals are public" ON public.community_testimonial_hearts;
DROP POLICY IF EXISTS "Hearts visible with their kitchen post" ON public.kitchen_post_hearts;
DROP POLICY IF EXISTS "Creator heart totals are public" ON public.creator_hearts;
DROP POLICY IF EXISTS "Supporter counts are public" ON public.creator_supporters;

CREATE OR REPLACE FUNCTION private.community_dish_heart_counts(p_dish_ids uuid[])
RETURNS TABLE(dish_id uuid, heart_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT h.dish_id, count(*)::bigint
  FROM public.community_dish_hearts h
  JOIN public.community_dishes d ON d.id = h.dish_id
  WHERE h.dish_id = ANY(COALESCE(p_dish_ids, ARRAY[]::uuid[]))
    AND cardinality(COALESCE(p_dish_ids, ARRAY[]::uuid[])) <= 100
    AND d.moderation_status = 'approved'
  GROUP BY h.dish_id;
$$;
REVOKE ALL ON FUNCTION private.community_dish_heart_counts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.community_dish_heart_counts(uuid[]) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.community_dish_heart_counts(p_dish_ids uuid[])
RETURNS TABLE(dish_id uuid, heart_count bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$ SELECT * FROM private.community_dish_heart_counts(p_dish_ids); $$;
REVOKE ALL ON FUNCTION public.community_dish_heart_counts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.community_dish_heart_counts(uuid[]) TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.community_testimonial_heart_counts(p_testimonial_ids uuid[])
RETURNS TABLE(testimonial_id uuid, heart_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT h.testimonial_id, count(*)::bigint
  FROM public.community_testimonial_hearts h
  JOIN public.community_testimonials t ON t.id = h.testimonial_id
  WHERE h.testimonial_id = ANY(COALESCE(p_testimonial_ids, ARRAY[]::uuid[]))
    AND cardinality(COALESCE(p_testimonial_ids, ARRAY[]::uuid[])) <= 100
    AND t.status = 'published'
  GROUP BY h.testimonial_id;
$$;
REVOKE ALL ON FUNCTION private.community_testimonial_heart_counts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.community_testimonial_heart_counts(uuid[]) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.community_testimonial_heart_counts(p_testimonial_ids uuid[])
RETURNS TABLE(testimonial_id uuid, heart_count bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$ SELECT * FROM private.community_testimonial_heart_counts(p_testimonial_ids); $$;
REVOKE ALL ON FUNCTION public.community_testimonial_heart_counts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.community_testimonial_heart_counts(uuid[]) TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.kitchen_post_heart_counts(p_post_ids uuid[])
RETURNS TABLE(post_id uuid, heart_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT h.post_id, count(*)::bigint
  FROM public.kitchen_post_hearts h
  JOIN public.kitchen_posts p ON p.id = h.post_id
  WHERE h.post_id = ANY(COALESCE(p_post_ids, ARRAY[]::uuid[]))
    AND cardinality(COALESCE(p_post_ids, ARRAY[]::uuid[])) <= 100
    AND ((p.visibility = 'public' AND p.moderation_status = 'approved') OR p.owner_user_id = auth.uid())
  GROUP BY h.post_id;
$$;
REVOKE ALL ON FUNCTION private.kitchen_post_heart_counts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.kitchen_post_heart_counts(uuid[]) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.kitchen_post_heart_counts(p_post_ids uuid[])
RETURNS TABLE(post_id uuid, heart_count bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$ SELECT * FROM private.kitchen_post_heart_counts(p_post_ids); $$;
REVOKE ALL ON FUNCTION public.kitchen_post_heart_counts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.kitchen_post_heart_counts(uuid[]) TO anon, authenticated;

CREATE OR REPLACE FUNCTION private.creator_public_stats(p_creator_id uuid)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'supporters', (SELECT count(*) FROM public.creator_supporters WHERE creator_id = p_creator_id),
    'hearts', (SELECT count(*) FROM public.creator_hearts WHERE creator_id = p_creator_id),
    'comments', (SELECT count(*) FROM public.creator_comments WHERE creator_id = p_creator_id)
  )
  WHERE EXISTS (
    SELECT 1 FROM public.creator_profiles
    WHERE id = p_creator_id AND visibility = 'public' AND moderation_status = 'approved'
  );
$$;
REVOKE ALL ON FUNCTION private.creator_public_stats(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.creator_public_stats(uuid) TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.creator_public_stats(p_creator_id uuid)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$ SELECT private.creator_public_stats(p_creator_id); $$;
REVOKE ALL ON FUNCTION public.creator_public_stats(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.creator_public_stats(uuid) TO anon, authenticated;
