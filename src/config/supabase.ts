import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://wvksyfacpowkkistwxru.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_eym-DomOzDQS-ON5pFvQ2g_i_FRYklw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
