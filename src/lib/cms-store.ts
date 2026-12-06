import fs from 'node:fs/promises'
import path from 'node:path'
import { defaultCmsContent } from './cms-defaults'
import type { CmsContent, StudioMediaAsset } from './cms-types'

const DATA_DIR = path.join(process.cwd(), 'data')
const CMS_FILE = path.join(DATA_DIR, 'cms-content.json')
const PUBLIC_DIR = path.join(process.cwd(), 'public')

function cloneDefaults(): CmsContent {
  return JSON.parse(JSON.stringify(defaultCmsContent)) as CmsContent
}

export async function readCmsContent(): Promise<CmsContent> {
  try {
    const raw = await fs.readFile(CMS_FILE, 'utf8')
    const parsed = JSON.parse(raw) as Partial<CmsContent>
    const base = cloneDefaults()
    return {
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : base.updatedAt,
      contact: { ...base.contact, ...(parsed.contact ?? {}) },
      hero: { ...base.hero, ...(parsed.hero ?? {}) },
      about: { ...base.about, ...(parsed.about ?? {}) },
      ctaBand: { ...base.ctaBand, ...(parsed.ctaBand ?? {}) },
      works: Array.isArray(parsed.works) ? parsed.works : base.works,
      services: Array.isArray(parsed.services) ? parsed.services : base.services,
      priceCategories: Array.isArray(parsed.priceCategories) ? parsed.priceCategories : base.priceCategories,
      workSamples: Array.isArray(parsed.workSamples) ? parsed.workSamples : base.workSamples,
      socialGallery: Array.isArray(parsed.socialGallery) ? parsed.socialGallery : base.socialGallery,
    }
  } catch {
    return cloneDefaults()
  }
}

export async function writeCmsContent(content: CmsContent): Promise<CmsContent> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  const next: CmsContent = {
    ...content,
    updatedAt: new Date().toISOString(),
  }
  await fs.writeFile(CMS_FILE, JSON.stringify(next, null, 2), 'utf8')
  return next
}

export async function resetCmsContent(): Promise<CmsContent> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  const next = cloneDefaults()
  next.updatedAt = new Date().toISOString()
  await fs.writeFile(CMS_FILE, JSON.stringify(next, null, 2), 'utf8')
  return next
}

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif'])
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm'])

export async function listPublicMediaAssets(): Promise<StudioMediaAsset[]> {
  const assets: StudioMediaAsset[] = []

  async function walk(currentDir: string, relativePrefix: string) {
    try {
      const entries = await fs.readdir(currentDir, { withFileTypes: true })
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name)
        const relPath = relativePrefix ? `${relativePrefix}/${entry.name}` : entry.name
        if (entry.isDirectory()) {
          await walk(fullPath, relPath)
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase()
          const isImage = IMAGE_EXTENSIONS.has(ext)
          const isVideo = VIDEO_EXTENSIONS.has(ext)
          if (!isImage && !isVideo) continue
          assets.push({
            url: `/${relPath.replace(/\\/g, '/')}`,
            name: entry.name,
            folder: relativePrefix || 'root',
            kind: isVideo ? 'video' : 'image',
          })
        }
      }
    } catch {
      // Ignore unreadable directories so partial media scans still succeed.
    }
  }

  await walk(PUBLIC_DIR, '')
  return assets.sort((a, b) => a.url.localeCompare(b.url))
}
