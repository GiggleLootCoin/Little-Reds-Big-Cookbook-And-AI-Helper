drop policy if exists "Service role manages AI rate limit windows" on private.ai_rate_limit_windows;
create policy "Service role manages AI rate limit windows"
on private.ai_rate_limit_windows
for all
to service_role
using (true)
with check (true);
