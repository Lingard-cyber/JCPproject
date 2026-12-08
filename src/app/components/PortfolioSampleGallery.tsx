'use client'

import { useState } from 'react'
import PhotoLightbox, { type LightboxPhoto } from './PhotoLightbox'

type GalleryPhotoItem = {
  src: string
  alt: string
  caption: string
}

type PortfolioSampleGalleryProps = {
  photos: GalleryPhotoItem[]
  sampleLabel: string
}

export default function PortfolioSampleGallery({
  photos,
  sampleLabel,
}: PortfolioSampleGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (photos.length === 0) {
    return (
      <div className="portfolio-gallery-empty" role="status">
        <p>Belum ada foto pada kategori {sampleLabel} saat ini.</p>
      </div>
    )
  }

  const lightboxPhotos: LightboxPhoto[] = photos.map((photo, index) => ({
    src: photo.src,
    alt: photo.alt || photo.caption || sampleLabel,
    title: photo.caption || sampleLabel,
    eyebrow: `${String(index + 1).padStart(2, '0')} · ${sampleLabel}`,
    caption: photo.alt && photo.alt !== photo.caption ? photo.alt : photo.caption,
  }))

  return (
    <>
      <div className="portfolio-gallery-grid" role="list" aria-label={`Galeri contoh karya ${sampleLabel}`}>
        {photos.map((photo, index) => (
          <figure className="portfolio-gallery-card" key={`${photo.src}-${index}`} role="listitem">
            <button
              type="button"
              className="portfolio-gallery-trigger"
              aria-label={`Perbesar foto ${index + 1}: ${photo.caption || sampleLabel}`}
              onClick={() => setActiveIndex(index)}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                width={1200}
                height={830}
                loading="lazy"
                decoding="async"
              />
              <span className="portfolio-gallery-zoom" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <figcaption>{photo.caption}</figcaption>
            </button>
          </figure>
        ))}
      </div>

      <PhotoLightbox
        isOpen={activeIndex !== null}
        photos={lightboxPhotos}
        currentIndex={activeIndex ?? 0}
        onIndexChange={setActiveIndex}
        onClose={() => setActiveIndex(null)}
        ariaLabel={`Galeri ${sampleLabel}`}
      />
    </>
  )
}
