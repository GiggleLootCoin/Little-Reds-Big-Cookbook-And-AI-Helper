import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://pikjqncyiunmheyfgmll.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_f-dgKx9zNF-GRg1kTsnnnA_34W8_4G5';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
  },
});
