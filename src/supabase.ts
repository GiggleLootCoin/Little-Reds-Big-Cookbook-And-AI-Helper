import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://rdwatjuozsvykkzpoqdw.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_QSgJJB_LAF_gvJT-caLPXA_tqnMBt-H';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
  },
});
