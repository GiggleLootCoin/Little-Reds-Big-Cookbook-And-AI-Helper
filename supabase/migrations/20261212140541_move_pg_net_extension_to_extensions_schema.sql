-- Supabase Security Advisor flags pg_net when its extension registry entry is in public.
-- pg_net is non-relocatable, so recreate it in the extensions schema as recommended by Supabase.
-- The extension's HTTP functions remain in the dedicated net schema; the welcome-email trigger
-- continues to call net.http_post. No requests were queued when this migration was applied.
DROP EXTENSION pg_net;
DROP SCHEMA IF EXISTS net CASCADE;
CREATE EXTENSION pg_net WITH SCHEMA extensions;
