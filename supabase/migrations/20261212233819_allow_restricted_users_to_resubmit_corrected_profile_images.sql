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
        AND (NEW.moderation_status = 'pending' OR NEW.moderation_status IS NOT DISTINCT FROM OLD.moderation_status)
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
