import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '../../../../lib/admin-auth'
import {
  CmsValidationError,
  listPublicMediaAssets,
  readCmsContent,
  resetCmsContent,
  writeCmsContent,
} from '../../../../lib/cms-store'
import type { CmsContent } from '../../../../lib/cms-types'
import { hasSupabaseAdminConfig } from '../../../../lib/supabase/config'

function revalidateSiteRoutes() {
  revalidatePath('/', 'layout')
  revalidatePath('/')
  revalidatePath('/harga')
  revalidatePath('/layanan/[slug]', 'page')
  revalidatePath('/harga/[slug]', 'page')
  revalidatePath('/contoh-foto-video/[slug]', 'page')
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
  }

  try {
    const [content, assets] = await Promise.all([
      readCmsContent({ strict: true }),
      listPublicMediaAssets(),
    ])

    return NextResponse.json({ content, assets })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal memuat konten CMS dari Supabase.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      {
        error:
          'SUPABASE_SERVICE_ROLE_KEY belum diisi di environment server. Tambahkan Secret / service_role key dari Supabase Dashboard agar perubahan dapat disimpan.',
      },
      { status: 503 },
    )
  }

  try {
    const body = (await request.json()) as { content?: CmsContent }
    if (!body?.content || typeof body.content !== 'object') {
      return NextResponse.json({ error: 'Format data konten tidak valid.' }, { status: 400 })
    }

    const saved = await writeCmsContent(body.content)
    revalidateSiteRoutes()
    return NextResponse.json({ ok: true, content: saved })
  } catch (error) {
    if (error instanceof CmsValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    const message = error instanceof Error ? error.message : 'Gagal menyimpan perubahan konten ke Supabase.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      {
        error:
          'SUPABASE_SERVICE_ROLE_KEY belum diisi di environment server. Tambahkan Secret / service_role key dari Supabase Dashboard agar reset konten dapat dijalankan.',
      },
      { status: 503 },
    )
  }

  try {
    const body = (await request.json()) as { action?: string }
    if (body.action !== 'reset') {
      return NextResponse.json({ error: 'Aksi tidak dikenali.' }, { status: 400 })
    }

    const reset = await resetCmsContent()
    revalidateSiteRoutes()
    return NextResponse.json({ ok: true, content: reset })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal mengatur ulang konten ke data awal.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
