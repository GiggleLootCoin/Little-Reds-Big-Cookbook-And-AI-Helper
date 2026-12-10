-- Keep unapproved community media private and serve approved/owned media with short-lived signed URLs.
UPDATE storage.buckets
SET public = false,
    allowed_mime_types = CASE id
      WHEN 'community-dishes' THEN ARRAY['image/jpeg','image/png','image/webp','image/gif','image/avif']::text[]
      WHEN 'kitchen-social' THEN ARRAY['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime']::text[]
      ELSE allowed_mime_types
    END
WHERE id IN ('community-dishes','kitchen-social');

DROP POLICY IF EXISTS "Anyone can view kitchen social media" ON storage.objects;
DROP POLICY IF EXISTS "Public can view community dish photos" ON storage.objects;
DROP POLICY IF EXISTS "Visitors can upload kitchen social media" ON storage.objects;
DROP POLICY IF EXISTS "Visitors can upload community dish photos" ON storage.objects;

CREATE POLICY "Public can read approved kitchen media"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'kitchen-social'
  AND EXISTS (
    SELECT 1 FROM public.kitchen_posts p
    WHERE p.media_path = storage.objects.name
      AND p.visibility = 'public'
      AND p.moderation_status = 'approved'
  )
);

CREATE POLICY "Owners can read their kitchen media"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'kitchen-social'
  AND EXISTS (
    SELECT 1 FROM public.kitchen_posts p
    WHERE p.media_path = storage.objects.name
      AND p.owner_user_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Moderators can read pending public kitchen media"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'kitchen-social'
  AND private.is_community_moderator()
  AND EXISTS (
    SELECT 1 FROM public.kitchen_posts p
    WHERE p.media_path = storage.objects.name
      AND p.visibility = 'public'
      AND p.moderation_status = 'pending'
  )
);

CREATE POLICY "Public can read approved dish photos"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'community-dishes'
  AND EXISTS (
    SELECT 1 FROM public.community_dishes d
    WHERE d.image_path = storage.objects.name
      AND d.moderation_status = 'approved'
  )
);

CREATE POLICY "Moderators can read pending dish photos"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'community-dishes'
  AND private.is_community_moderator()
  AND EXISTS (
    SELECT 1 FROM public.community_dishes d
    WHERE d.image_path = storage.objects.name
      AND d.moderation_status = 'pending'
  )
);

CREATE POLICY "Members upload their own kitchen media"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'kitchen-social'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND storage.extension(name) = ANY(ARRAY['jpg','jpeg','png','webp','gif','avif','mp4','webm','mov','qt'])
);

CREATE POLICY "Visitors can upload community dish photos"
ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (
  bucket_id = 'community-dishes'
  AND storage.extension(name) = ANY(ARRAY['jpg','jpeg','png','webp','gif','avif'])
);

DROP POLICY IF EXISTS "Signed-in members can create kitchen posts" ON public.kitchen_posts;
CREATE POLICY "Signed-in members can create kitchen posts"
ON public.kitchen_posts FOR INSERT TO authenticated
WITH CHECK (
  owner_user_id = (SELECT auth.uid())
  AND char_length(visitor_id) >= 8
  AND char_length(visitor_id) <= 100
  AND char_length(btrim(author_name)) >= 1
  AND char_length(btrim(author_name)) <= 48
  AND char_length(body) <= 3000
  AND (media_path IS NULL OR media_path LIKE (owner_user_id::text || '/%'))
  AND visibility = ANY(ARRAY['private','public'])
  AND moderation_status = 'pending'
);

-- Move privileged moderation logic out of the exposed public schema.
CREATE OR REPLACE FUNCTION private.moderator_list_pending_kitchen_content()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE result jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.community_moderators WHERE user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Moderator access required';
  END IF;

  SELECT jsonb_build_object(
    'posts', COALESCE((
      SELECT jsonb_agg(to_jsonb(p) ORDER BY p.created_at DESC)
      FROM public.kitchen_posts p
      WHERE p.visibility = 'public' AND p.moderation_status = 'pending'
    ), '[]'::jsonb),
    'dishes', COALESCE((
      SELECT jsonb_agg(to_jsonb(d) ORDER BY d.created_at DESC)
      FROM public.community_dishes d
      WHERE d.moderation_status = 'pending'
    ), '[]'::jsonb),
    'profiles', COALESCE((
      SELECT jsonb_agg(to_jsonb(p) ORDER BY p.updated_at DESC)
      FROM public.creator_profiles p
      WHERE p.visibility = 'public' AND p.moderation_status = 'pending'
    ), '[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$function$;

CREATE OR REPLACE FUNCTION private.moderator_review_kitchen_content(
  p_content_type text, p_content_id uuid, p_status text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.community_moderators WHERE user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Moderator access required';
  END IF;
  IF p_status IS NULL OR p_status NOT IN ('approved','rejected') THEN
    RAISE EXCEPTION 'Invalid review status';
  END IF;

  IF p_content_type = 'post' THEN
    UPDATE public.kitchen_posts
      SET moderation_status = p_status
      WHERE id = p_content_id AND visibility = 'public';
  ELSIF p_content_type = 'dish' THEN
    UPDATE public.community_dishes
      SET moderation_status = p_status
      WHERE id = p_content_id;
  ELSIF p_content_type = 'profile' THEN
    UPDATE public.creator_profiles
      SET moderation_status = p_status
      WHERE id = p_content_id AND visibility = 'public';
  ELSE
    RAISE EXCEPTION 'Invalid content type';
  END IF;
  RETURN FOUND;
END;
$function$;

GRANT USAGE ON SCHEMA private TO authenticated;
REVOKE ALL ON FUNCTION private.moderator_list_pending_kitchen_content() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.moderator_review_kitchen_content(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.moderator_list_pending_kitchen_content() TO authenticated;
GRANT EXECUTE ON FUNCTION private.moderator_review_kitchen_content(text, uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.moderator_list_pending_kitchen_content()
RETURNS jsonb
LANGUAGE sql
SECURITY INVOKER
SET search_path TO ''
AS $function$
  SELECT private.moderator_list_pending_kitchen_content();
$function$;

CREATE OR REPLACE FUNCTION public.moderator_review_kitchen_content(
  p_content_type text, p_content_id uuid, p_status text
)
RETURNS boolean
LANGUAGE sql
SECURITY INVOKER
SET search_path TO ''
AS $function$
  SELECT private.moderator_review_kitchen_content(p_content_type, p_content_id, p_status);
$function$;

REVOKE ALL ON FUNCTION public.moderator_list_pending_kitchen_content() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.moderator_review_kitchen_content(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderator_list_pending_kitchen_content() TO authenticated;
GRANT EXECUTE ON FUNCTION public.moderator_review_kitchen_content(text, uuid, text) TO authenticated;
