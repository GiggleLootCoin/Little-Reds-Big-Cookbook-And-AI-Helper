-- Testimonials must enter moderation as pending, even if a client attempts to
-- submit a published status or forged moderation metadata.
ALTER TABLE public.community_testimonials
  ALTER COLUMN status SET DEFAULT 'pending',
  ALTER COLUMN display_name SET DEFAULT 'Community cook';

CREATE OR REPLACE FUNCTION private.stamp_and_guard_testimonial()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  current_user_id uuid := auth.uid();
BEGIN
  NEW.created_by := current_user_id;
  NEW.status := 'pending';
  NEW.moderated_at := NULL;
  NEW.moderation_note := NULL;

  IF current_user_id IS NOT NULL AND private.is_community_member_blocked(current_user_id) THEN
    RAISE EXCEPTION 'This account is temporarily restricted. Please contact the Developer after correcting the reported content.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$;

DROP POLICY IF EXISTS "Visitors can share testimonials" ON public.community_testimonials;
CREATE POLICY "Visitors can share testimonials"
ON public.community_testimonials
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(btrim(display_name)) BETWEEN 1 AND 48
  AND char_length(message) BETWEEN 8 AND 1800
  AND char_length(category) <= 48
  AND status = 'pending'
  AND moderated_at IS NULL
  AND moderation_note IS NULL
);

-- Profile creators cannot self-approve their own public profiles.
DROP POLICY IF EXISTS "Creators create own profile" ON public.creator_profiles;
CREATE POLICY "Creators create own profile"
ON public.creator_profiles
FOR INSERT TO authenticated
WITH CHECK (
  id = (SELECT auth.uid())
  AND moderation_status = 'pending'
);

-- Add moderation and restriction safeguards to every community write surface.
CREATE OR REPLACE FUNCTION private.guard_community_member_writes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  current_user_id uuid := auth.uid();
BEGIN
  IF current_user_id IS NOT NULL AND private.is_community_member_blocked(current_user_id) THEN
    IF tg_table_schema = 'storage' AND tg_table_name = 'objects' AND tg_op = 'INSERT' THEN
      IF (to_jsonb(NEW)->>'bucket_id') = 'creator-kitchen-banners'
         AND split_part(to_jsonb(NEW)->>'name', '/', 1) = current_user_id::text THEN
        RETURN NEW;
      END IF;
    END IF;

    IF tg_table_schema = 'public' AND tg_table_name = 'creator_profiles' AND tg_op = 'UPDATE' THEN
      IF (
        (
          (NEW.banner_image_path IS DISTINCT FROM OLD.banner_image_path
           AND NEW.banner_moderation_status = 'pending'
           AND NEW.banner_image_path LIKE current_user_id::text || '/%')
          OR
          (NEW.avatar_image_path IS DISTINCT FROM OLD.avatar_image_path
           AND NEW.avatar_moderation_status = 'pending'
           AND NEW.avatar_image_path LIKE current_user_id::text || '/%')
        )
        AND (
          (NEW.banner_image_path IS DISTINCT FROM OLD.banner_image_path
           AND NEW.banner_moderation_status = 'pending'
           AND NEW.banner_image_path LIKE current_user_id::text || '/%')
          OR
          (NEW.banner_image_path IS NOT DISTINCT FROM OLD.banner_image_path
           AND NEW.banner_moderation_status IS NOT DISTINCT FROM OLD.banner_moderation_status)
        )
        AND (
          (NEW.avatar_image_path IS DISTINCT FROM OLD.avatar_image_path
           AND NEW.avatar_moderation_status = 'pending'
           AND NEW.avatar_image_path LIKE current_user_id::text || '/%')
          OR
          (NEW.avatar_image_path IS NOT DISTINCT FROM OLD.avatar_image_path
           AND NEW.avatar_moderation_status IS NOT DISTINCT FROM OLD.avatar_moderation_status)
        )
        AND NEW.handle IS NOT DISTINCT FROM OLD.handle
        AND NEW.display_name IS NOT DISTINCT FROM OLD.display_name
        AND NEW.kitchen_name IS NOT DISTINCT FROM OLD.kitchen_name
        AND NEW.bio IS NOT DISTINCT FROM OLD.bio
        AND NEW.avatar_url IS NOT DISTINCT FROM OLD.avatar_url
        AND NEW.cover_url IS NOT DISTINCT FROM OLD.cover_url
        AND NEW.payment_links IS NOT DISTINCT FROM OLD.payment_links
        AND NEW.visibility IS NOT DISTINCT FROM OLD.visibility
        AND NEW.moderation_status IS NOT DISTINCT FROM OLD.moderation_status
      ) THEN
        RETURN NEW;
      END IF;
    END IF;

    RAISE EXCEPTION 'This account is temporarily restricted. Upload a corrected profile image or contact the Developer to resolve the restriction.'
      USING ERRCODE = '42501';
  END IF;

  IF tg_table_schema = 'public'
     AND tg_table_name = 'creator_profiles'
     AND NOT private.is_community_moderator() THEN
    IF tg_op = 'INSERT' THEN
      IF NEW.banner_moderation_status NOT IN ('none','pending')
         OR NEW.avatar_moderation_status NOT IN ('none','pending') THEN
        RAISE EXCEPTION 'Only the community moderator can approve or reject profile images.'
          USING ERRCODE = '42501';
      END IF;
      IF NEW.moderation_status IS DISTINCT FROM 'pending' THEN
        RAISE EXCEPTION 'New creator profiles must enter moderator review.'
          USING ERRCODE = '42501';
      END IF;
    ELSIF tg_op = 'UPDATE' THEN
      IF NEW.banner_image_path IS DISTINCT FROM OLD.banner_image_path
         AND NEW.banner_moderation_status <> 'pending' THEN
        RAISE EXCEPTION 'A new banner must enter moderator review.' USING ERRCODE = '42501';
      END IF;
      IF NEW.avatar_image_path IS DISTINCT FROM OLD.avatar_image_path
         AND NEW.avatar_moderation_status <> 'pending' THEN
        RAISE EXCEPTION 'A new profile picture must enter moderator review.' USING ERRCODE = '42501';
      END IF;
      IF NEW.banner_moderation_status IS DISTINCT FROM OLD.banner_moderation_status
         AND (NEW.banner_moderation_status <> 'pending'
              OR NEW.banner_image_path IS NOT DISTINCT FROM OLD.banner_image_path) THEN
        RAISE EXCEPTION 'Only the community moderator can approve or reject profile banners.'
          USING ERRCODE = '42501';
      END IF;
      IF NEW.avatar_moderation_status IS DISTINCT FROM OLD.avatar_moderation_status
         AND (NEW.avatar_moderation_status <> 'pending'
              OR NEW.avatar_image_path IS NOT DISTINCT FROM OLD.avatar_image_path) THEN
        RAISE EXCEPTION 'Only the community moderator can approve or reject profile pictures.'
          USING ERRCODE = '42501';
      END IF;

      IF NEW.moderation_status IS DISTINCT FROM OLD.moderation_status
         AND NEW.moderation_status IS DISTINCT FROM 'pending' THEN
        RAISE EXCEPTION 'Only the community moderator can approve or reject creator profiles.'
          USING ERRCODE = '42501';
      END IF;

      IF (
        NEW.handle IS DISTINCT FROM OLD.handle
        OR NEW.display_name IS DISTINCT FROM OLD.display_name
        OR NEW.kitchen_name IS DISTINCT FROM OLD.kitchen_name
        OR NEW.bio IS DISTINCT FROM OLD.bio
        OR NEW.avatar_url IS DISTINCT FROM OLD.avatar_url
        OR NEW.cover_url IS DISTINCT FROM OLD.cover_url
        OR NEW.payment_links IS DISTINCT FROM OLD.payment_links
        OR NEW.visibility IS DISTINCT FROM OLD.visibility
      ) AND NEW.moderation_status IS DISTINCT FROM 'pending' THEN
        RAISE EXCEPTION 'Profile changes must return to moderator review before they are public.'
          USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- The account restriction applies to posts, comments, hearts and follows.
DROP TRIGGER IF EXISTS guard_blocked_kitchen_posts ON public.kitchen_posts;
CREATE TRIGGER guard_blocked_kitchen_posts
BEFORE INSERT OR UPDATE ON public.kitchen_posts
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

DROP TRIGGER IF EXISTS guard_blocked_kitchen_post_comments ON public.kitchen_post_comments;
CREATE TRIGGER guard_blocked_kitchen_post_comments
BEFORE INSERT OR UPDATE ON public.kitchen_post_comments
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

DROP TRIGGER IF EXISTS guard_blocked_testimonial_comments ON public.community_testimonial_comments;
CREATE TRIGGER guard_blocked_testimonial_comments
BEFORE INSERT OR UPDATE ON public.community_testimonial_comments
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

DROP TRIGGER IF EXISTS guard_blocked_community_dish_hearts ON public.community_dish_hearts;
CREATE TRIGGER guard_blocked_community_dish_hearts
BEFORE INSERT OR UPDATE ON public.community_dish_hearts
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

DROP TRIGGER IF EXISTS guard_blocked_testimonial_hearts ON public.community_testimonial_hearts;
CREATE TRIGGER guard_blocked_testimonial_hearts
BEFORE INSERT OR UPDATE ON public.community_testimonial_hearts
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

DROP TRIGGER IF EXISTS guard_blocked_kitchen_post_hearts ON public.kitchen_post_hearts;
CREATE TRIGGER guard_blocked_kitchen_post_hearts
BEFORE INSERT OR UPDATE ON public.kitchen_post_hearts
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

DROP TRIGGER IF EXISTS guard_blocked_creator_hearts ON public.creator_hearts;
CREATE TRIGGER guard_blocked_creator_hearts
BEFORE INSERT OR UPDATE ON public.creator_hearts
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

DROP TRIGGER IF EXISTS guard_blocked_creator_supporters ON public.creator_supporters;
CREATE TRIGGER guard_blocked_creator_supporters
BEFORE INSERT OR UPDATE ON public.creator_supporters
FOR EACH ROW EXECUTE FUNCTION private.guard_community_member_writes();

-- Public creator comments cannot forge creator hearts or replies, and their
-- text is bounded at the database boundary as well as in the app.
DROP POLICY IF EXISTS "Signed in visitors can comment" ON public.creator_comments;
CREATE POLICY "Signed in visitors can comment"
ON public.creator_comments
FOR INSERT TO authenticated
WITH CHECK (
  author_id = (SELECT auth.uid())
  AND char_length(btrim(author_name)) BETWEEN 1 AND 48
  AND char_length(btrim(body)) BETWEEN 1 AND 1200
  AND creator_hearted_at IS NULL
  AND ai_reply IS NULL
);
