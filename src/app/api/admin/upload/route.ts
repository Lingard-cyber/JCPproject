import path from 'node:path'
import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '../../../../lib/admin-auth'
import { listPublicMediaAssets, STUDIO_MEDIA_BUCKET } from '../../../../lib/cms-store'
import { createAdminSupabaseClient } from '../../../../lib/supabase/admin'
import { hasSupabaseAdminConfig } from '../../../../lib/supabase/config'

const EXTENSION_MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024

function sanitizeSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'media'
  )
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
  }

  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json(
      {
        error:
          'SUPABASE_SERVICE_ROLE_KEY belum diisi di environment server. Tambahkan Secret / service_role key dari Supabase Dashboard untuk mengunggah media.',
      },
      { status: 503 },
    )
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Pilih file foto atau video terlebih dahulu.' }, { status: 400 })
    }

    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'Ukuran file harus lebih dari 0 dan maksimal 15 MB.' },
        { status: 400 },
      )
    }

    const ext = path.extname(file.name).toLowerCase()
    const contentType = EXTENSION_MIME_TYPES[ext]
    if (!contentType) {
      return NextResponse.json(
        { error: 'Format file tidak didukung. Gunakan PNG, JPG, WEBP, AVIF, MP4, atau WEBM.' },
        { status: 400 },
      )
    }

    const baseName = sanitizeSlug(path.basename(file.name, ext))
    const finalName = `${baseName}-${Date.now()}${ext}`
    const objectPath = `uploads/${finalName}`
    const buffer = Buffer.from(await file.arrayBuffer())

    const supabase = createAdminSupabaseClient()
    const { error: uploadError } = await supabase.storage
      .from(STUDIO_MEDIA_BUCKET)
      .upload(objectPath, buffer, {
        contentType,
        upsert: false,
      })

    if (uploadError) {
      return NextResponse.json(
        { error: `Gagal mengunggah ke Supabase Storage: ${uploadError.message}` },
        { status: 500 },
      )
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(STUDIO_MEDIA_BUCKET).getPublicUrl(objectPath)

    const assets = await listPublicMediaAssets()
    return NextResponse.json({
      url: publicUrl,
      assets,
    })
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengunggah file media.' },
      { status: 500 },
    )
  }
}
