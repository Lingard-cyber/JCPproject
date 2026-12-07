export type SupabaseConfig = {
  url: string
  publishableKey: string
}

export type SupabaseAdminConfig = {
  url: string
  serviceRoleKey: string
}

function readSupabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '').trim()
}

export function readSupabaseConfig(): SupabaseConfig | null {
  const url = readSupabaseUrl()
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim()

  if (!url || !publishableKey) {
    return null
  }

  return { url, publishableKey }
}

export function hasSupabaseConfig(): boolean {
  return readSupabaseConfig() !== null
}

export function getSupabaseConfig(): SupabaseConfig {
  const config = readSupabaseConfig()
  if (!config) {
    throw new Error(
      'Konfigurasi Supabase belum lengkap. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di environment server.',
    )
  }
  return config
}

export function readSupabaseAdminConfig(): SupabaseAdminConfig | null {
  const url = readSupabaseUrl()
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim()

  if (!url || !serviceRoleKey) {
    return null
  }

  return { url, serviceRoleKey }
}

export function hasSupabaseAdminConfig(): boolean {
  return readSupabaseAdminConfig() !== null
}

export function getSupabaseAdminConfig(): SupabaseAdminConfig {
  const config = readSupabaseAdminConfig()
  if (!config) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY belum diisi di environment server. Salin Secret / service_role key dari Supabase Dashboard > Project Settings > API Keys.',
    )
  }
  return config
}
