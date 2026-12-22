import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Retrieve credentials from Vite environment or localStorage override
const metaEnv = (import.meta as any)?.env || {};
const envUrl = metaEnv.VITE_SUPABASE_URL || '';
const envAnonKey = metaEnv.VITE_SUPABASE_ANON_KEY || '';

// Check localStorage for user-supplied project settings if env is placeholder
const storedUrl = typeof window !== 'undefined' ? localStorage.getItem('tplana_supabase_url') : null;
const storedKey = typeof window !== 'undefined' ? localStorage.getItem('tplana_supabase_anon_key') : null;

export const supabaseUrl = (storedUrl || envUrl || '').trim();
export const supabaseAnonKey = (storedKey || envAnonKey || '').trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project') &&
  !supabaseAnonKey.includes('your-anon-key')
);

// Create the Supabase client
// If not configured with live credentials, create a client with fallback placeholder to prevent module crash
export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export function saveSupabaseConfig(url: string, anonKey: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('tplana_supabase_url', url.trim());
    localStorage.setItem('tplana_supabase_anon_key', anonKey.trim());
    window.location.reload();
  }
}

export function clearSupabaseConfig() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('tplana_supabase_url');
    localStorage.removeItem('tplana_supabase_anon_key');
    window.location.reload();
  }
}
