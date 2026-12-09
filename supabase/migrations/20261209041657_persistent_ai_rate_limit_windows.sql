create schema if not exists private;
create table if not exists private.ai_rate_limit_windows (
  rate_key text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0)
);
revoke all on table private.ai_rate_limit_windows from public, anon, authenticated;
grant usage on schema private to service_role;
grant select, insert, update, delete on table private.ai_rate_limit_windows to service_role;
create or replace function private.consume_ai_rate_limit(p_key text, p_limit integer default 20, p_window_seconds integer default 60)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if p_key is null or length(p_key) < 32 or length(p_key) > 128
     or p_limit < 1 or p_limit > 1000
     or p_window_seconds < 1 or p_window_seconds > 86400 then
    return false;
  end if;

  insert into private.ai_rate_limit_windows(rate_key, window_started_at, request_count)
  values (p_key, pg_catalog.now(), 1)
  on conflict (rate_key) do update
    set window_started_at = case
          when private.ai_rate_limit_windows.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => p_window_seconds)
          then pg_catalog.now()
          else private.ai_rate_limit_windows.window_started_at
        end,
        request_count = case
          when private.ai_rate_limit_windows.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => p_window_seconds)
          then 1
          else private.ai_rate_limit_windows.request_count + 1
        end
  returning request_count into v_count;

  if pg_catalog.random() < 0.01 then
    delete from private.ai_rate_limit_windows
    where window_started_at < pg_catalog.now() - interval '2 days';
  end if;

  return v_count <= p_limit;
end;
$$;
revoke all on function private.consume_ai_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function private.consume_ai_rate_limit(text, integer, integer) to service_role;
