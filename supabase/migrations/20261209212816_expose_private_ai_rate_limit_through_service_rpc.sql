-- PostgREST exposes public by default, not the private schema.
-- Keep the underlying rate-limit table and SECURITY DEFINER implementation private;
-- expose only an invoker-rights wrapper executable by service_role.
create or replace function public.consume_ai_rate_limit(
  p_key text,
  p_limit integer default 20,
  p_window_seconds integer default 60
)
returns boolean
language sql
security invoker
set search_path = ''
as $function$
  select private.consume_ai_rate_limit(p_key, p_limit, p_window_seconds);
$function$;

revoke all on function public.consume_ai_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_rate_limit(text, integer, integer) to service_role;
