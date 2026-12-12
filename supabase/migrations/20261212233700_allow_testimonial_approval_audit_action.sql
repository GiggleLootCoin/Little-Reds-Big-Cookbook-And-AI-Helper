ALTER TABLE public.community_moderation_log
  DROP CONSTRAINT IF EXISTS community_moderation_log_action_check;
ALTER TABLE public.community_moderation_log
  ADD CONSTRAINT community_moderation_log_action_check
  CHECK (action IN (
    'hide','restore','remove','approve',
    'dismiss_report','review_report','block_member','unblock_member',
    'approve_banner','reject_banner','approve_avatar','reject_avatar'
  ));
