-- The AI rate-limit table is private and only accessed by the service role.
-- Enabling RLS adds defence in depth; service_role retains BYPASSRLS.
alter table private.ai_rate_limit_windows enable row level security;
create index if not exists ai_rate_limit_windows_started_at_idx
  on private.ai_rate_limit_windows(window_started_at);
