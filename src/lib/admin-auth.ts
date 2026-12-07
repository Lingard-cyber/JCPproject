import crypto from 'node:crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE_NAME = 'np_admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24

function getAdminPassword(): string {
  return process.env.ADMIN_LOGIN_PASSWORD || process.env.ADMIN_PASSWORD || 'adminJCP'
}

export function getAdminLoginName(): string {
  return (process.env.ADMIN_LOGIN_NAME || 'Admin North Production').trim() || 'Admin North Production'
}

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || 'north-production-jcp-session-signing-key'
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword()
  const candidateHash = crypto.createHash('sha256').update(candidate).digest()
  const expectedHash = crypto.createHash('sha256').update(expected).digest()
  return crypto.timingSafeEqual(candidateHash, expectedHash)
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac('sha256', getSessionSecret()).update(payloadB64).digest('base64url')
}

export function createSessionToken(): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  const nonce = crypto.randomBytes(12).toString('hex')
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', name: getAdminLoginName(), exp, nonce }),
    'utf8',
  ).toString('base64url')
  const signature = signPayload(payload)
  return `${payload}.${signature}`
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [payloadB64, signature] = parts
  if (!payloadB64 || !signature) return false

  const expectedSignature = signPayload(payloadB64)
  const sigBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expectedSignature)
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      exp?: number
      role?: string
    }
    if (decoded.role !== 'admin' || typeof decoded.exp !== 'number') return false
    return decoded.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  return verifySessionToken(token)
}
