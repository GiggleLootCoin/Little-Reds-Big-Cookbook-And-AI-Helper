-- Shared, server-side cap for free Gemini Google Search grounding.
-- This deliberately fails closed so the app never falls through to paid search.
CREATE SCHEMA IF NOT EXISTS private;

CREATE TABLE IF NOT EXISTS private.ai_daily_search_quota (
  usage_date date PRIMARY KEY,
  requests integer NOT NULL DEFAULT 0 CHECK (requests >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE private.ai_daily_search_quota ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE private.ai_daily_search_quota FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_free_search_request()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO private.ai_daily_search_quota (usage_date, requests)
  VALUES (CURRENT_DATE, 0)
  ON CONFLICT (usage_date) DO NOTHING;

  UPDATE private.ai_daily_search_quota
  SET requests = requests + 1, updated_at = now()
  WHERE usage_date = CURRENT_DATE AND requests < 50;

  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_free_search_request() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_free_search_request() TO service_role;
