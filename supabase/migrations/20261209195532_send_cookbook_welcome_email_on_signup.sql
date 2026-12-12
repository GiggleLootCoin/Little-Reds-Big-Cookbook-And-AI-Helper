CREATE TABLE IF NOT EXISTS private.cookbook_email_subscribers (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text NOT NULL DEFAULT 'there',
  opted_in boolean NOT NULL DEFAULT false,
  email_confirmed boolean NOT NULL DEFAULT false,
  opted_in_at timestamptz,
  welcome_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE private.cookbook_email_subscribers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.cookbook_email_subscribers FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "No direct client access" ON private.cookbook_email_subscribers;
CREATE POLICY "No direct client access"
ON private.cookbook_email_subscribers
FOR ALL TO anon, authenticated
USING (false)
WITH CHECK (false);
GRANT SELECT ON TABLE private.cookbook_email_subscribers TO service_role;

CREATE INDEX IF NOT EXISTS cookbook_email_subscribers_eligible_idx
ON private.cookbook_email_subscribers (opted_in, email_confirmed)
WHERE opted_in = true AND email_confirmed = true;

CREATE OR REPLACE FUNCTION public.send_cookbook_welcome_email_on_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_secret text;
  v_name text;
  v_opt_in boolean;
  v_confirmed boolean;
  v_welcome_sent_at timestamptz;
BEGIN
  IF NEW.email IS NULL OR length(trim(NEW.email)) = 0 THEN
    RETURN NEW;
  END IF;

  v_opt_in := COALESCE(NEW.raw_user_meta_data ->> 'email_opt_in', 'false') = 'true';
  v_confirmed := NEW.email_confirmed_at IS NOT NULL;
  v_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    'there'
  );

  INSERT INTO private.cookbook_email_subscribers (
    user_id, email, display_name, opted_in, email_confirmed, opted_in_at
  )
  VALUES (
    NEW.id, NEW.email, v_name, v_opt_in, v_confirmed,
    CASE WHEN v_opt_in THEN now() ELSE NULL END
  )
  ON CONFLICT (user_id) DO UPDATE
  SET email = EXCLUDED.email,
      display_name = EXCLUDED.display_name,
      opted_in = EXCLUDED.opted_in,
      email_confirmed = EXCLUDED.email_confirmed,
      opted_in_at = CASE
        WHEN EXCLUDED.opted_in
          THEN COALESCE(private.cookbook_email_subscribers.opted_in_at, now())
        ELSE NULL
      END,
      updated_at = now()
  RETURNING welcome_sent_at INTO v_welcome_sent_at;

  IF NOT v_opt_in OR NOT v_confirmed OR v_welcome_sent_at IS NOT NULL THEN
    RETURN NEW;
  END IF;

  SELECT decrypted_secret
    INTO v_secret
  FROM vault.decrypted_secrets
  WHERE name = 'cookbook_webhook_secret'
  LIMIT 1;

  IF v_secret IS NULL THEN
    RAISE WARNING 'Cookbook welcome email skipped: webhook secret is not configured in Vault.';
    RETURN NEW;
  END IF;

  PERFORM net.http_post(
    url := 'https://script.google.com/macros/s/AKfycbyhgRtnr2z9spVkDszyRMRXPTpxFykSbG-2AemVTTXUALKokGJLx7dUv-kThanfctNm/exec',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := jsonb_build_object(
      'type', 'welcome',
      'secret', v_secret,
      'email', NEW.email,
      'name', v_name
    )
  );

  UPDATE private.cookbook_email_subscribers
  SET welcome_sent_at = now(), updated_at = now()
  WHERE user_id = NEW.id;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Cookbook welcome email trigger failed: %', SQLERRM;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS cookbook_welcome_email_after_signup ON auth.users;
CREATE TRIGGER cookbook_welcome_email_after_signup
AFTER INSERT OR UPDATE OF raw_user_meta_data, email_confirmed_at, email
ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.send_cookbook_welcome_email_on_signup();

REVOKE ALL ON FUNCTION public.send_cookbook_welcome_email_on_signup()
FROM PUBLIC, anon, authenticated, service_role;
