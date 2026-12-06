import fs from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { isAdminAuthenticated } from '../../../../lib/admin-auth'
import { listPublicMediaAssets } from '../../../../lib/cms-store'

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.mp4', '.webm'])
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'media'
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Sesi admin belum aktif.' }, { status: 401 })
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
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: 'Format file tidak didukung. Gunakan PNG, JPG, WEBP, AVIF, MP4, atau WEBM.' },
        { status: 400 },
      )
    }

    const baseName = sanitizeSlug(path.basename(file.name, ext))
    const finalName = `${baseName}-${Date.now()}${ext}`
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(path.join(uploadDir, finalName), buffer)

    const assets = await listPublicMediaAssets()
    return NextResponse.json({
      url: `/uploads/${finalName}`,
      assets,
    })
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengunggah file media.' },
      { status: 500 },
    )
  }
}
