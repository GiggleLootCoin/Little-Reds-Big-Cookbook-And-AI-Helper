-- Harden the two moderation RPCs that still inherited PUBLIC/anon EXECUTE.
-- The functions retain their explicit moderator identity check; only signed-in
-- members can invoke them, and their search_path cannot be shadowed.
REVOKE EXECUTE ON FUNCTION public.moderator_list_pending_kitchen_content() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.moderator_review_kitchen_content(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderator_list_pending_kitchen_content() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.moderator_review_kitchen_content(text, uuid, text) TO authenticated, service_role;
ALTER FUNCTION public.moderator_list_pending_kitchen_content() SET search_path = '';
ALTER FUNCTION public.moderator_review_kitchen_content(text, uuid, text) SET search_path = '';
