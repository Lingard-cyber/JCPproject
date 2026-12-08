import type { WorkSample } from '../app/contoh-foto-video/samples'
import type { PriceCategory } from '../app/harga/packages'
import type { ProductionService } from '../app/layanan/services'
import type { CmsContent, SelectedWorkItem, SocialPostItem } from './cms-types'

export type AdminSectionId = 'home' | 'works' | 'services' | 'pricing' | 'samples' | 'social' | 'contact'

export type FieldErrors = Record<string, string>

export type CmsValidationIssue = {
  section: AdminSectionId
  label: string
  message: string
}

function isBlank(value: string | undefined | null): boolean {
  return !value || value.trim().length === 0
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function cleanNonEmptyLines(lines: string[]): string[] {
  return lines.map(line => line.trim()).filter(Boolean)
}

export function generateUniqueKey(basePrefix: string, existingKeys: string[], suffixLength = 4): string {
  const existing = new Set(existingKeys.map(key => key.trim()))
  const stamp = Date.now().toString().slice(-suffixLength)
  let candidate = `${basePrefix}-${stamp}`
  let counter = 1
  while (existing.has(candidate)) {
    candidate = `${basePrefix}-${stamp}-${counter}`
    counter += 1
  }
  return candidate
}

export function validateWorkItem(
  item: SelectedWorkItem,
  allWorks: SelectedWorkItem[],
  index: number,
): FieldErrors {
  const errors: FieldErrors = {}
  if (isBlank(item.src)) {
    errors.src = 'URL atau path gambar karya wajib diisi.'
  }
  if (isBlank(item.title)) {
    errors.title = 'Judul karya wajib diisi.'
  }
  if (isBlank(item.type)) {
    errors.type = 'Kategori produksi wajib diisi.'
  }
  const trimmedId = item.id.trim()
  if (!trimmedId) {
    errors.id = 'ID CSS / Anchor wajib diisi.'
  } else if (allWorks.some((other, otherIndex) => otherIndex !== index && other.id.trim() === trimmedId)) {
    errors.id = `ID "${trimmedId}" sudah digunakan oleh karya lain.`
  }
  if (isBlank(item.alt)) {
    errors.alt = 'Teks alternatif gambar (alt) wajib diisi.'
  }
  return errors
}

export function validateSocialPost(
  post: SocialPostItem,
  allPosts: SocialPostItem[],
  index: number,
): FieldErrors {
  const errors: FieldErrors = {}
  if (isBlank(post.image)) {
    errors.image = 'Poster atau gambar postingan wajib diisi.'
  }
  const trimmedShortcode = post.shortcode.trim()
  if (!trimmedShortcode) {
    errors.shortcode = 'Shortcode Instagram wajib diisi.'
  } else if (
    allPosts.some((other, otherIndex) => otherIndex !== index && other.shortcode.trim() === trimmedShortcode)
  ) {
    errors.shortcode = `Shortcode "${trimmedShortcode}" sudah digunakan postingan lain.`
  }
  if (isBlank(post.alt)) {
    errors.alt = 'Teks alternatif (alt) wajib diisi.'
  }
  if (isBlank(post.caption)) {
    errors.caption = 'Caption postingan wajib diisi.'
  }
  return errors
}

export function validateServiceStep(step: ProductionService['timeline'][number]): FieldErrors {
  const errors: FieldErrors = {}
  if (isBlank(step.title)) {
    errors.title = 'Judul tahap wajib diisi.'
  }
  if (isBlank(step.description)) {
    errors.description = 'Deskripsi tahap wajib diisi.'
  }
  return errors
}

export function validatePriceFactor(factor: PriceCategory['factors'][number]): FieldErrors {
  const errors: FieldErrors = {}
  if (isBlank(factor.title)) {
    errors.title = 'Judul faktor wajib diisi.'
  }
  if (isBlank(factor.tag)) {
    errors.tag = 'Tag faktor wajib diisi.'
  }
  if (isBlank(factor.description)) {
    errors.description = 'Penjelasan faktor wajib diisi.'
  }
  return errors
}

export function validatePricePackage(pkg: PriceCategory['packages'][number]): FieldErrors {
  const errors: FieldErrors = {}
  if (isBlank(pkg.tier)) {
    errors.tier = 'Label tier wajib diisi.'
  }
  if (isBlank(pkg.name)) {
    errors.name = 'Nama paket wajib diisi.'
  }
  if (isBlank(pkg.action)) {
    errors.action = 'Label tombol CTA wajib diisi.'
  }
  if (isBlank(pkg.description)) {
    errors.description = 'Deskripsi paket wajib diisi.'
  }
  if (cleanNonEmptyLines(pkg.features).length === 0) {
    errors.features = 'Daftar fitur wajib memiliki minimal satu poin.'
  }
  return errors
}

export function validateSampleDetail(detail: WorkSample['details'][number]): FieldErrors {
  const errors: FieldErrors = {}
  if (isBlank(detail.title)) {
    errors.title = 'Judul elemen wajib diisi.'
  }
  if (isBlank(detail.description)) {
    errors.description = 'Penjelasan elemen wajib diisi.'
  }
  if (cleanNonEmptyLines(detail.tags).length === 0) {
    errors.tags = 'Tag elemen wajib diisi minimal satu baris.'
  }
  return errors
}

export function validateSampleGalleryPhoto(photo: WorkSample['gallery'][number]): FieldErrors {
  const errors: FieldErrors = {}
  if (isBlank(photo.src)) {
    errors.src = 'URL atau path foto wajib diisi.'
  }
  if (isBlank(photo.caption)) {
    errors.caption = 'Caption foto wajib diisi.'
  }
  if (isBlank(photo.alt)) {
    errors.alt = 'Alt teks foto wajib diisi.'
  }
  return errors
}

export function firstFieldErrorMessage(errors: FieldErrors): string | null {
  const firstKey = Object.keys(errors)[0]
  return firstKey ? errors[firstKey] : null
}

export function validateCmsContentPayload(content: CmsContent): CmsValidationIssue[] {
  const issues: CmsValidationIssue[] = []
  const push = (section: AdminSectionId, label: string, message: string) => {
    issues.push({ section, label, message })
  }

  // 01 Beranda & Identitas
  if (isBlank(content.hero.eyebrow)) {
    push('home', 'Hero · Eyebrow', 'Label atas hero (eyebrow) wajib diisi.')
  }
  if (isBlank(content.hero.titleLead) && isBlank(content.hero.titleAccent) && isBlank(content.hero.titleTail)) {
    push('home', 'Hero · Judul', 'Judul utama hero wajib diisi.')
  }
  if (isBlank(content.hero.description)) {
    push('home', 'Hero · Deskripsi', 'Deskripsi utama hero wajib diisi.')
  }
  if (isBlank(content.hero.primaryCtaLabel)) {
    push('home', 'Hero · Tombol utama', 'Label tombol utama hero wajib diisi.')
  }
  if (isBlank(content.hero.secondaryCtaLabel)) {
    push('home', 'Hero · Tombol WhatsApp', 'Label tombol WhatsApp hero wajib diisi.')
  }
  content.hero.marqueeItems.forEach((item, index) => {
    if (isBlank(item)) {
      push('home', `Hero · Pita marquee #${index + 1}`, `Item pita marquee #${index + 1} wajib diisi.`)
    }
  })

  if (isBlank(content.about.eyebrow)) {
    push('home', 'Tentang Kami · Label bagian', 'Label bagian Tentang Kami wajib diisi.')
  }
  if (isBlank(content.about.linkLabel)) {
    push('home', 'Tentang Kami · Tombol ajakan', 'Label tombol ajakan Tentang Kami wajib diisi.')
  }
  if (isBlank(content.about.titleLineOne) || isBlank(content.about.titleLineTwo)) {
    push('home', 'Tentang Kami · Judul', 'Judul baris pertama dan kedua Tentang Kami wajib diisi.')
  }
  if (isBlank(content.about.intro)) {
    push('home', 'Tentang Kami · Pengantar', 'Paragraf pengantar Tentang Kami wajib diisi.')
  }
  if (content.about.principles.length === 0) {
    push('home', 'Tentang Kami · Prinsip Studio', 'Minimal satu prinsip studio harus tersedia.')
  }
  content.about.principles.forEach((principle, index) => {
    if (isBlank(principle.title)) {
      push('home', `Prinsip ${index + 1} · Judul`, `Judul Prinsip 0${index + 1} wajib diisi.`)
    }
    if (isBlank(principle.description)) {
      push('home', `Prinsip ${index + 1} · Penjelasan`, `Penjelasan Prinsip 0${index + 1} wajib diisi.`)
    }
  })

  if (isBlank(content.ctaBand.eyebrow)) {
    push('home', 'Ajakan Kolaborasi · Label atas', 'Label atas CTA wajib diisi.')
  }
  if (isBlank(content.ctaBand.buttonLabel)) {
    push('home', 'Ajakan Kolaborasi · Tombol', 'Label tombol CTA wajib diisi.')
  }
  if (isBlank(content.ctaBand.headingPrefix) && isBlank(content.ctaBand.headingEmphasis)) {
    push('home', 'Ajakan Kolaborasi · Judul', 'Judul awal atau kata penekanan CTA wajib diisi.')
  }
  if (isBlank(content.ctaBand.description)) {
    push('home', 'Ajakan Kolaborasi · Deskripsi', 'Deskripsi CTA wajib diisi.')
  }

  // 02 Karya Pilihan
  content.works.forEach((work, index) => {
    const errors = validateWorkItem(work, content.works, index)
    Object.values(errors).forEach(message => {
      push('works', `Karya Pilihan #${index + 1}`, message)
    })
  })

  // 03 Layanan Produksi
  const serviceSlugs = new Set<string>()
  content.services.forEach((service, sIndex) => {
    const prefix = `Layanan "${service.name.trim() || `#${sIndex + 1}`}"`
    const slug = service.slug.trim()
    if (!slug) {
      push('services', `${prefix} · Slug`, `Slug URL pada ${prefix} wajib diisi.`)
    } else if (slug.includes('/')) {
      push('services', `${prefix} · Slug`, `Slug URL pada ${prefix} tidak boleh mengandung "/".`)
    } else if (serviceSlugs.has(slug)) {
      push('services', `${prefix} · Slug`, `Terdapat duplikat slug Layanan "${slug}".`)
    } else {
      serviceSlugs.add(slug)
    }
    if (isBlank(service.name)) push('services', `${prefix} · Nama`, `Nama layanan #${sIndex + 1} wajib diisi.`)
    if (isBlank(service.eyebrow)) push('services', `${prefix} · Eyebrow`, `Label eyebrow pada ${prefix} wajib diisi.`)
    if (isBlank(service.detailTitle)) push('services', `${prefix} · Judul detail`, `Judul halaman detail pada ${prefix} wajib diisi.`)
    if (isBlank(service.summary)) push('services', `${prefix} · Ringkasan`, `Ringkasan kartu pada ${prefix} wajib diisi.`)
    if (isBlank(service.description)) push('services', `${prefix} · Deskripsi`, `Deskripsi lengkap pada ${prefix} wajib diisi.`)
    if (isBlank(service.ctaTitle)) push('services', `${prefix} · Judul ajakan`, `Judul ajakan konsultasi pada ${prefix} wajib diisi.`)
    if (isBlank(service.image)) push('services', `${prefix} · Foto`, `Foto utama pada ${prefix} wajib diisi.`)
    if (isBlank(service.imageAlt)) push('services', `${prefix} · Alt foto`, `Alt teks foto pada ${prefix} wajib diisi.`)

    service.scope.forEach((item, scIndex) => {
      if (isBlank(item)) {
        push('services', `${prefix} · Cakupan #${scIndex + 1}`, `Cakupan #${scIndex + 1} pada ${prefix} wajib diisi.`)
      }
    })
    service.timeline.forEach((step, tIndex) => {
      const errors = validateServiceStep(step)
      Object.values(errors).forEach(message => {
        push('services', `${prefix} · Tahap 0${tIndex + 1}`, `${message} (${prefix}, Tahap 0${tIndex + 1})`)
      })
    })
  })

  // 04 Daftar Harga
  const priceSlugs = new Set<string>()
  content.priceCategories.forEach((category, cIndex) => {
    const prefix = `Kategori Harga "${category.name.trim() || `#${cIndex + 1}`}"`
    const slug = category.slug.trim()
    if (!slug) {
      push('pricing', `${prefix} · Slug`, `Slug URL pada ${prefix} wajib diisi.`)
    } else if (slug.includes('/')) {
      push('pricing', `${prefix} · Slug`, `Slug URL pada ${prefix} tidak boleh mengandung "/".`)
    } else if (priceSlugs.has(slug)) {
      push('pricing', `${prefix} · Slug`, `Terdapat duplikat slug Kategori Harga "${slug}".`)
    } else {
      priceSlugs.add(slug)
    }
    if (isBlank(category.name)) push('pricing', `${prefix} · Nama`, `Nama kategori harga #${cIndex + 1} wajib diisi.`)
    if (isBlank(category.eyebrow)) push('pricing', `${prefix} · Eyebrow`, `Label eyebrow pada ${prefix} wajib diisi.`)
    if (isBlank(category.summary)) push('pricing', `${prefix} · Ringkasan`, `Ringkasan pada ${prefix} wajib diisi.`)
    if (isBlank(category.description)) push('pricing', `${prefix} · Deskripsi`, `Deskripsi penawaran pada ${prefix} wajib diisi.`)
    if (isBlank(category.image)) push('pricing', `${prefix} · Gambar`, `Gambar kategori pada ${prefix} wajib diisi.`)
    if (isBlank(category.imageAlt)) push('pricing', `${prefix} · Alt gambar`, `Alt teks gambar pada ${prefix} wajib diisi.`)

    category.facts.forEach((fact, fIndex) => {
      if (isBlank(fact.label) || isBlank(fact.value)) {
        push('pricing', `${prefix} · Fakta #${fIndex + 1}`, `Label dan nilai fakta #${fIndex + 1} pada ${prefix} wajib diisi.`)
      }
    })
    category.factors.forEach((factor, fIndex) => {
      const errors = validatePriceFactor(factor)
      Object.values(errors).forEach(message => {
        push('pricing', `${prefix} · Faktor 0${fIndex + 1}`, `${message} (${prefix}, Faktor 0${fIndex + 1})`)
      })
    })
    category.packages.forEach((pkg, pIndex) => {
      const errors = validatePricePackage(pkg)
      Object.values(errors).forEach(message => {
        push('pricing', `${prefix} · Paket ${pkg.tier || `#${pIndex + 1}`}`, `${message} (${prefix}, Paket #${pIndex + 1})`)
      })
    })
  })

  // 05 Contoh Portofolio
  const sampleSlugs = new Set<string>()
  content.workSamples.forEach((sample, sIndex) => {
    const prefix = `Portofolio "${sample.label.trim() || `#${sIndex + 1}`}"`
    const slug = sample.slug.trim()
    if (!slug) {
      push('samples', `${prefix} · Slug`, `Slug URL pada ${prefix} wajib diisi.`)
    } else if (slug.includes('/')) {
      push('samples', `${prefix} · Slug`, `Slug URL pada ${prefix} tidak boleh mengandung "/".`)
    } else if (sampleSlugs.has(slug)) {
      push('samples', `${prefix} · Slug`, `Terdapat duplikat slug Contoh Portofolio "${slug}".`)
    } else {
      sampleSlugs.add(slug)
    }
    if (isBlank(sample.label)) push('samples', `${prefix} · Nama menu`, `Nama di menu pada kategori #${sIndex + 1} wajib diisi.`)
    if (isBlank(sample.title)) push('samples', `${prefix} · Judul`, `Judul halaman pada ${prefix} wajib diisi.`)
    if (isBlank(sample.description)) push('samples', `${prefix} · Ringkasan`, `Ringkasan halaman pada ${prefix} wajib diisi.`)
    if (isBlank(sample.context)) push('samples', `${prefix} · Konteks`, `Konteks pendekatan visual pada ${prefix} wajib diisi.`)
    if (isBlank(sample.src)) push('samples', `${prefix} · Sampul`, `Foto sampul utama pada ${prefix} wajib diisi.`)
    if (isBlank(sample.alt)) push('samples', `${prefix} · Alt sampul`, `Alt teks sampul utama pada ${prefix} wajib diisi.`)

    sample.facts.forEach((fact, fIndex) => {
      if (isBlank(fact.label) || isBlank(fact.value)) {
        push('samples', `${prefix} · Fakta #${fIndex + 1}`, `Label dan nilai fakta #${fIndex + 1} pada ${prefix} wajib diisi.`)
      }
    })
    sample.details.forEach((detail, dIndex) => {
      const errors = validateSampleDetail(detail)
      Object.values(errors).forEach(message => {
        push('samples', `${prefix} · Elemen 0${dIndex + 1}`, `${message} (${prefix}, Elemen 0${dIndex + 1})`)
      })
    })
    sample.gallery.forEach((photo, gIndex) => {
      const errors = validateSampleGalleryPhoto(photo)
      Object.values(errors).forEach(message => {
        push('samples', `${prefix} · Galeri 0${gIndex + 1}`, `${message} (${prefix}, Galeri 0${gIndex + 1})`)
      })
    })
  })

  // 06 Galeri Instagram
  content.socialGallery.forEach((post, index) => {
    const errors = validateSocialPost(post, content.socialGallery, index)
    Object.values(errors).forEach(message => {
      push('social', `Instagram #${index + 1}`, message)
    })
  })

  // 07 Kontak & Footer
  const waDigits = content.contact.whatsappNumber.replace(/[^\d]/g, '')
  if (waDigits.length < 8) {
    push('contact', 'Nomor WhatsApp', 'Nomor WhatsApp studio wajib diisi dengan nomor yang valid (minimal 8 digit).')
  }
  if (isBlank(content.contact.instagramHandle)) {
    push('contact', 'Handle Instagram', 'Handle Instagram wajib diisi.')
  }
  if (isBlank(content.contact.instagramUrl) || !isValidHttpUrl(content.contact.instagramUrl)) {
    push('contact', 'URL Instagram', 'URL Profil Instagram wajib diisi dengan tautan http:// atau https:// yang valid.')
  }
  if (isBlank(content.contact.locationLabel)) {
    push('contact', 'Lokasi Studio', 'Lokasi studio di footer wajib diisi.')
  }
  if (isBlank(content.contact.copyrightText)) {
    push('contact', 'Hak Cipta', 'Teks hak cipta footer wajib diisi.')
  }

  return issues
}

export function normalizeCmsContentForSave(content: CmsContent): CmsContent {
  return {
    ...content,
    hero: {
      ...content.hero,
      titleLead: content.hero.titleLead.trimEnd(),
    },
    ctaBand: {
      ...content.ctaBand,
      headingPrefix: content.ctaBand.headingPrefix.trimEnd(),
    },
    works: content.works.map((work, idx) => ({
      ...work,
      id: work.id.trim(),
      num: String(idx + 1).padStart(2, '0'),
    })),
    services: content.services.map(service => ({
      ...service,
      slug: service.slug.trim(),
      scope: service.scope.map(item => item.trim()),
    })),
    priceCategories: content.priceCategories.map(category => ({
      ...category,
      slug: category.slug.trim(),
      packages: category.packages.map(pkg => ({
        ...pkg,
        badge: pkg.badge?.trim() ? pkg.badge.trim() : undefined,
        features: cleanNonEmptyLines(pkg.features),
      })),
    })),
    workSamples: content.workSamples.map(sample => ({
      ...sample,
      slug: sample.slug.trim(),
      details: sample.details.map(detail => ({
        ...detail,
        tags: cleanNonEmptyLines(detail.tags),
      })),
    })),
    socialGallery: content.socialGallery.map(post => ({
      ...post,
      shortcode: post.shortcode.trim(),
      video: post.video?.trim() ? post.video.trim() : undefined,
    })),
  }
}

/**
 * Compares two CMS payloads regardless of object key ordering or omitted vs undefined optional fields.
 */
function canonicalEqualsStrictEmpty(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false
    return a.every((item, idx) => canonicalEqualsStrictEmpty(item, b[idx]))
  }

  const objA = a as Record<string, unknown>
  const objB = b as Record<string, unknown>
  const keysA = Object.keys(objA).filter(key => objA[key] !== undefined)
  const keysB = Object.keys(objB).filter(key => objB[key] !== undefined)
  if (keysA.length !== keysB.length) return false

  return keysA.every(key => {
    if (!Object.prototype.hasOwnProperty.call(objB, key)) return false
    return canonicalEqualsStrictEmpty(objA[key], objB[key])
  })
}

export function areCmsContentsEqual(a: CmsContent | null, b: CmsContent | null): boolean {
  if (a === b) return true
  if (!a || !b) return false
  return canonicalEqualsStrictEmpty(a, b)
}
