import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * True only when real Supabase credentials are present. When false, the app
 * runs in a self-contained "demo mode" backed by the browser's localStorage so
 * the UI is fully explorable with no backend. No secrets ever live here — the
 * anon key is public by design and protected server-side by Row Level Security.
 */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null

if (!isSupabaseConfigured && typeof console !== 'undefined') {
  console.warn(
    '[MatchPilot] No Supabase credentials found — running in local demo mode. ' +
      'Data is stored in your browser only. Set VITE_SUPABASE_URL and ' +
      'VITE_SUPABASE_ANON_KEY to use real accounts.',
  )
}
