import { createClient } from '@supabase/supabase-js'

// Anon/publishable key is safe to ship in the client. Fallbacks keep the
// showcase working even if env vars are not configured on the host.
const url =
  import.meta.env.VITE_SUPABASE_URL ??
  'https://wdxfkhuuiqianutbwimt.supabase.co'
const anonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  'sb_publishable_lLPBw0gUCoZ0CHfk91dJ6A_kg_3jBZ4'

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: false },
})
