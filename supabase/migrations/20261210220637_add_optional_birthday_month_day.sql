ALTER TABLE private.cookbook_email_subscribers
  ADD COLUMN IF NOT EXISTS birthday_month smallint,
  ADD COLUMN IF NOT EXISTS birthday_day smallint;

DO $block$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'cookbook_email_subscribers_birthday_valid'
      AND conrelid = 'private.cookbook_email_subscribers'::regclass
  ) THEN
    ALTER TABLE private.cookbook_email_subscribers
    ADD CONSTRAINT cookbook_email_subscribers_birthday_valid
    CHECK (
      (birthday_month IS NULL AND birthday_day IS NULL)
      OR (
        birthday_month BETWEEN 1 AND 12
        AND birthday_day BETWEEN 1 AND
          CASE
            WHEN birthday_month = 2 THEN 29
            WHEN birthday_month IN (4,6,9,11) THEN 30
            ELSE 31
          END
      )
    );
  END IF;
END;
$block$;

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
  v_birthday_month smallint;
  v_birthday_day smallint;
  v_max_day smallint;
BEGIN
  v_opt_in := COALESCE(NEW.raw_user_meta_data ->> 'email_opt_in', 'false') = 'true';

  IF NEW.email IS NULL OR length(trim(NEW.email)) = 0 OR NOT v_opt_in THEN
    DELETE FROM private.cookbook_email_subscribers WHERE user_id = NEW.id;
    RETURN NEW;
  END IF;

  v_confirmed := NEW.email_confirmed_at IS NOT NULL;
  v_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    'there'
  );

  IF COALESCE(NEW.raw_user_meta_data ->> 'birthday_month', '') ~ '^(0?[1-9]|1[0-2])$' THEN
    v_birthday_month := (NEW.raw_user_meta_data ->> 'birthday_month')::smallint;
  END IF;
  IF COALESCE(NEW.raw_user_meta_data ->> 'birthday_day', '') ~ '^(0?[1-9]|[12][0-9]|3[01])$' THEN
    v_birthday_day := (NEW.raw_user_meta_data ->> 'birthday_day')::smallint;
  END IF;
  IF v_birthday_month IS NULL OR v_birthday_day IS NULL THEN
    v_birthday_month := NULL;
    v_birthday_day := NULL;
  ELSE
    v_max_day := CASE
      WHEN v_birthday_month = 2 THEN 29
      WHEN v_birthday_month IN (4,6,9,11) THEN 30
      ELSE 31
    END;
    IF v_birthday_day > v_max_day THEN
      v_birthday_month := NULL;
      v_birthday_day := NULL;
    END IF;
  END IF;

  INSERT INTO private.cookbook_email_subscribers (
    user_id, email, display_name, opted_in, email_confirmed, opted_in_at,
    birthday_month, birthday_day
  )
  VALUES (
    NEW.id, NEW.email, v_name, true, v_confirmed, now(),
    v_birthday_month, v_birthday_day
  )
  ON CONFLICT (user_id) DO UPDATE
  SET email = EXCLUDED.email,
      display_name = EXCLUDED.display_name,
      opted_in = true,
      email_confirmed = EXCLUDED.email_confirmed,
      opted_in_at = COALESCE(private.cookbook_email_subscribers.opted_in_at, now()),
      birthday_month = EXCLUDED.birthday_month,
      birthday_day = EXCLUDED.birthday_day,
      updated_at = now()
  RETURNING welcome_sent_at INTO v_welcome_sent_at;

  IF NOT v_confirmed OR v_welcome_sent_at IS NOT NULL THEN
    RETURN NEW;
  END IF;

  SELECT decrypted_secret INTO v_secret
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
    body := jsonb_build_object('type','welcome','secret',v_secret,'email',NEW.email,'name',v_name)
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
