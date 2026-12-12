ALTER TABLE public.community_testimonials
  ALTER COLUMN status SET DEFAULT 'published',
  ALTER COLUMN display_name SET DEFAULT 'Community cook';

ALTER TABLE public.community_testimonials
  DROP CONSTRAINT IF EXISTS community_testimonials_status_check;
ALTER TABLE public.community_testimonials
  ADD CONSTRAINT community_testimonials_status_check
  CHECK (status IN ('published','hidden','removed'));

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
  NEW.status := 'published';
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
  AND status = 'published'
  AND moderated_at IS NULL
  AND moderation_note IS NULL
);

ALTER TABLE public.community_moderation_log
  DROP CONSTRAINT IF EXISTS community_moderation_log_action_check;
ALTER TABLE public.community_moderation_log
  ADD CONSTRAINT community_moderation_log_action_check
  CHECK (action IN (
    'hide','restore','remove',
    'dismiss_report','review_report','block_member','unblock_member',
    'approve_banner','reject_banner','approve_avatar','reject_avatar'
  ));
