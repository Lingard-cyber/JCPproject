import { createClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from './config'

/**
 * Cookie-less public Supabase client for reading publicly accessible CMS content.
 */
export function createPublicSupabaseClient() {
  const { url, publishableKey } = getSupabaseConfig()
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
