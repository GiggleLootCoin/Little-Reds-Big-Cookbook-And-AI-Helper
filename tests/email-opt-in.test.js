import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('welcome emails require opt-in and confirmed email', async () => {
  const authScreen = await readFile(new URL('../src/AuthScreen.tsx', import.meta.url), 'utf8');
  const migration = await readFile(new URL('../supabase/migrations/20261210220429_require_email_opt_in_for_welcome_messages.sql', import.meta.url), 'utf8');
  const privacyMigration = await readFile(new URL('../supabase/migrations/20261210220510_store_only_explicit_email_opt_ins.sql', import.meta.url), 'utf8');
  const birthdayMigration = await readFile(new URL('../supabase/migrations/20261210220637_add_optional_birthday_month_day.sql', import.meta.url), 'utf8');
  assert.ok(authScreen.includes("email_opt_in: emailOptIn"));
  assert.ok(authScreen.includes("checked={emailOptIn}"));
  assert.ok(authScreen.includes('Optional email updates'));
  assert.ok(migration.includes("NEW.raw_user_meta_data ->> 'email_opt_in'"));
  assert.ok(migration.includes('NEW.email_confirmed_at IS NOT NULL'));
  assert.ok(migration.includes('welcome_sent_at IS NOT NULL'));
  assert.ok(migration.includes('private.cookbook_email_subscribers'));
  assert.ok(migration.includes('AFTER INSERT OR UPDATE OF raw_user_meta_data, email_confirmed_at, email'));
  assert.ok(migration.includes('FROM PUBLIC, anon, authenticated, service_role'));
  assert.ok(privacyMigration.includes('OR NOT v_opt_in'));
  assert.ok(privacyMigration.includes('DELETE FROM private.cookbook_email_subscribers WHERE user_id = NEW.id'));
  assert.ok(authScreen.includes('useState(false)'));
  assert.ok(authScreen.includes('birthday_month: emailOptIn ? (birthdayMonth || null) : null'));
  assert.ok(authScreen.includes('No birth year is collected'));
  assert.ok(birthdayMigration.includes('birthday_month smallint'));
  assert.ok(birthdayMigration.includes('birthday_day smallint'));
  assert.ok(birthdayMigration.includes('WHEN v_birthday_month = 2 THEN 29'));
});
