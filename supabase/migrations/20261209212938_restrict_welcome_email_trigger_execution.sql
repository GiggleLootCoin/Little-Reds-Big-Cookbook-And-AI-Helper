-- This is an auth.users trigger function, not a client-callable RPC.
-- The trigger continues to run as its owner; revoke direct API execution.
revoke all on function public.send_cookbook_welcome_email_on_signup() from public, anon, authenticated, service_role;
