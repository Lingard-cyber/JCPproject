import { createClient } from '@supabase/supabase-js'
import { getSupabaseAdminConfig } from './config'

/**
 * Server-only Supabase admin client using service_role / secret key.
 * Must only be used after verifying the admin session cookie.
 */
export function createAdminSupabaseClient() {
  const { url, serviceRoleKey } = getSupabaseAdminConfig()
  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
