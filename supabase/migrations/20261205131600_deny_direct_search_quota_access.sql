-- Explicitly deny direct client access to the private daily search counter.
-- The SECURITY DEFINER RPC remains the only supported access path.
CREATE POLICY deny_direct_client_access
ON private.ai_daily_search_quota
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);
