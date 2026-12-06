import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '../../../../lib/admin-auth'
import {
  listPublicMediaAssets,
  readCmsContent,
  resetCmsContent,
  writeCmsContent,
} from '../../../../lib/cms-store'
import type { CmsContent } from '../../../../lib/cms-types'

function revalidateSiteRoutes() {
  revalidatePath('/', 'layout')
  revalidatePath('/')
  revalidatePath('/harga')
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
  }

  const [content, assets] = await Promise.all([
    readCmsContent(),
    listPublicMediaAssets(),
  ])

  return NextResponse.json({ content, assets })
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
  }

  try {
    const body = (await request.json()) as { content?: CmsContent }
    if (!body?.content || typeof body.content !== 'object') {
      return NextResponse.json({ error: 'Format data konten tidak valid.' }, { status: 400 })
    }

    const saved = await writeCmsContent(body.content)
    revalidateSiteRoutes()
    return NextResponse.json({ ok: true, content: saved })
  } catch {
    return NextResponse.json(
      { error: 'Gagal menyimpan perubahan konten ke penyimpanan.' },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
  }

  try {
    const body = (await request.json()) as { action?: string }
    if (body.action !== 'reset') {
      return NextResponse.json({ error: 'Aksi tidak dikenali.' }, { status: 400 })
    }

    const reset = await resetCmsContent()
    revalidateSiteRoutes()
    return NextResponse.json({ ok: true, content: reset })
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengatur ulang konten ke data awal.' },
      { status: 500 },
    )
  }
}
