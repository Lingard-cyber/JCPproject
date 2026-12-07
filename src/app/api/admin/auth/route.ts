import { NextResponse } from 'next/server'
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getAdminLoginName,
  isAdminAuthenticated,
  verifyAdminPassword,
} from '../../../../lib/admin-auth'

export async function GET() {
  const authenticated = await isAdminAuthenticated()
  return NextResponse.json({
    authenticated,
    name: authenticated ? getAdminLoginName() : null,
  })
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: unknown }
    const password = typeof body.password === 'string' ? body.password : ''

    if (!password) {
      return NextResponse.json(
        { error: 'Masukkan kata sandi terlebih dahulu.' },
        { status: 400 },
      )
    }

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: 'Kata sandi tidak sesuai. Periksa kembali lalu coba lagi.' },
        { status: 401 },
      )
    }

    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase()
    const isHttps = forwardedProto === 'https' || request.url.startsWith('https://')
    const token = createSessionToken()
    const response = NextResponse.json({
      authenticated: true,
      name: getAdminLoginName(),
    })
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
      secure: isHttps,
    })
    return response
  } catch {
    return NextResponse.json(
      { error: 'Permintaan login tidak valid.' },
      { status: 400 },
    )
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false })
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}
