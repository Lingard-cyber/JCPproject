export type SupabaseConfig = {
  url: string
  publishableKey: string
}

export type SupabaseAdminConfig = {
  url: string
  serviceRoleKey: string
}

export type SupabaseAdminConfigStatus =
  | { ok: true; url: string; serviceRoleKey: string }
  | {
      ok: false
      issue: 'missing' | 'placeholder' | 'invalid_format' | 'invalid_url'
      message: string
    }

const PLACEHOLDER_KEY_PATTERNS = [
  /^service_role_atau/i,
  /^sb_secret_or_/i,
  /^sb_publishable_your/i,
  /^salin_dari/i,
  /^replace[-_]?with/i,
  /^your[-_]?key/i,
  /^placeholder/i,
  /^changeme/i,
]

function cleanEnvValue(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1).trim()
  }
  return trimmed
}

function isPlaceholderValue(value: string): boolean {
  if (!value) return true
  return PLACEHOLDER_KEY_PATTERNS.some(pattern => pattern.test(value))
}

function isValidSupabaseUrl(url: string): boolean {
  if (!url || url.includes('your-project-ref') || url.includes('your-project.supabase.co')) {
    return false
  }
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function isJwtFormat(value: string): boolean {
  const parts = value.split('.')
  return parts.length === 3 && value.startsWith('eyJ') && parts.every(part => part.length > 0)
}

function isValidAdminKeyFormat(value: string): boolean {
  if (!value || /\s/.test(value)) return false
  if (value.startsWith('sb_secret_')) {
    return value.length > 20
  }
  return isJwtFormat(value)
}

function readSupabaseUrl(): string {
  return cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)
}

export function readSupabaseConfig(): SupabaseConfig | null {
  const url = readSupabaseUrl()
  const publishableKey = cleanEnvValue(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY,
  )

  if (!isValidSupabaseUrl(url) || !publishableKey || isPlaceholderValue(publishableKey)) {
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

export function getSupabaseAdminConfigStatus(): SupabaseAdminConfigStatus {
  const url = readSupabaseUrl()
  if (!isValidSupabaseUrl(url)) {
    return {
      ok: false,
      issue: 'invalid_url',
      message:
        'NEXT_PUBLIC_SUPABASE_URL belum valid di environment server. Periksa file .env server lalu restart aplikasi.',
    }
  }

  const candidates = [
    cleanEnvValue(process.env.SUPABASE_SECRET_KEY),
    cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY),
  ].filter(Boolean)

  if (candidates.length === 0) {
    return {
      ok: false,
      issue: 'missing',
      message:
        'SUPABASE_SERVICE_ROLE_KEY atau SUPABASE_SECRET_KEY belum diisi di environment server. Salin Secret / service_role key dari Supabase Dashboard > Project Settings > API Keys ke file .env server agar perubahan dapat disimpan.',
    }
  }

  const validCandidate = candidates.find(
    candidate => !isPlaceholderValue(candidate) && isValidAdminKeyFormat(candidate),
  )

  if (validCandidate) {
    return { ok: true, url, serviceRoleKey: validCandidate }
  }

  if (candidates.some(isPlaceholderValue)) {
    return {
      ok: false,
      issue: 'placeholder',
      message:
        'Konfigurasi SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY di server masih berisi teks placeholder, bukan API key asli. Salin Secret key (sb_secret_...) atau service_role key dari Supabase Dashboard > Project Settings > API Keys ke file .env server lalu restart container.',
    }
  }

  return {
    ok: false,
    issue: 'invalid_format',
    message:
      'Format SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY di server tidak valid (harus berupa sb_secret_... atau JWT service_role key dari Supabase Dashboard).',
  }
}

export function readSupabaseAdminConfig(): SupabaseAdminConfig | null {
  const status = getSupabaseAdminConfigStatus()
  if (!status.ok) {
    return null
  }
  return { url: status.url, serviceRoleKey: status.serviceRoleKey }
}

export function hasSupabaseAdminConfig(): boolean {
  return readSupabaseAdminConfig() !== null
}

export function getSupabaseAdminConfig(): SupabaseAdminConfig {
  const status = getSupabaseAdminConfigStatus()
  if (!status.ok) {
    throw new Error(status.message)
  }
  return { url: status.url, serviceRoleKey: status.serviceRoleKey }
}
