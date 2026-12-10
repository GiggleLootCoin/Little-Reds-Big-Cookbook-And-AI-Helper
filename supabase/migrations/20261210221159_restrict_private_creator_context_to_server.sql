CREATE OR REPLACE FUNCTION public.get_private_creator_context()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT decrypted_secret
  FROM vault.decrypted_secrets
  WHERE name = 'RED_PRIVATE_CREATOR_CONTEXT'
  LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.get_private_creator_context() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_private_creator_context() TO service_role;
