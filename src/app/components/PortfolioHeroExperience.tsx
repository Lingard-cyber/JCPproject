'use client'

import { useState } from 'react'
import Link from './SiteLink'
import ServicePageBackdrop from './ServicePageBackdrop'
import type { WorkSample } from '../contoh-foto-video/samples'
import { whatsappLink } from '../contact'
import styles from './PortfolioHeroExperience.module.css'

type PortfolioHeroExperienceProps = {
  sample: WorkSample
  sampleIndex: number
  whatsappNumber?: string
}

type ShowcaseCardItem = {
  id: string
  src: string
  alt: string
  kicker: string
  title: string
  spec: string
}

function splitTitleEmphasis(title: string) {
  const words = title.trim().split(/\s+/)
  if (words.length <= 1) {
    return { lead: '', accent: title }
  }
  const tail = words[words.length - 1]
  return {
    lead: words.slice(0, -1).join(' '),
    accent: tail,
  }
}

export default function PortfolioHeroExperience({
  sample,
  sampleIndex,
  whatsappNumber,
}: PortfolioHeroExperienceProps) {
  const [pairIndex, setPairIndex] = useState(0)
  const [previewExpanded, setPreviewExpanded] = useState(false)
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [retryVersions, setRetryVersions] = useState<Record<string, number>>({})
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({})

  const primaryFactSpec = sample.facts[0]?.value ?? sample.label
  const secondaryFactSpec = sample.facts[1]?.value ?? sample.label
  const allFrames: ShowcaseCardItem[] = [
    {
      id: `${sample.slug}-utama`,
      src: sample.src,
      alt: sample.alt,
      kicker: `Karya Utama · ${sample.label}`,
      title: sample.title,
      spec: primaryFactSpec,
    },
    ...sample.gallery.slice(0, 5).map((photo, idx) => ({
      id: `${sample.slug}-galeri-${idx + 1}`,
      src: photo.src,
      alt: photo.alt,
      kicker: `Kurasi 0${idx + 1} · ${sample.label}`,
      title: photo.caption,
      spec: idx % 2 === 0 ? secondaryFactSpec : primaryFactSpec,
    })),
  ]

  const framePairs: [ShowcaseCardItem, ShowcaseCardItem][] = [
    [allFrames[0], allFrames[1] ?? allFrames[0]],
    [allFrames[2] ?? allFrames[0], allFrames[3] ?? allFrames[1] ?? allFrames[0]],
    [allFrames[4] ?? allFrames[1] ?? allFrames[0], allFrames[5] ?? allFrames[2] ?? allFrames[0]],
  ]

  const activePair = framePairs[pairIndex] ?? framePairs[0]
  const savedItems = allFrames.filter(item => savedIds.includes(item.id))

  const toggleSave = (id: string) => {
    setSavedIds(current =>
      current.includes(id) ? current.filter(entry => entry !== id) : [...current, id]
    )
  }

  const handleImageError = (id: string) => {
    setBrokenIds(current => ({ ...current, [id]: true }))
  }

  const retryImage = (id: string) => {
    setBrokenIds(current => ({ ...current, [id]: false }))
    setRetryVersions(current => ({ ...current, [id]: (current[id] ?? 0) + 1 }))
  }

  const whatsAppPrompt = savedItems.length
    ? `Halo, saya ingin mendiskusikan proyek serupa dengan contoh ${sample.label}. Referensi pilihan: ${savedItems.map(item => item.title).join(', ')}.`
    : `Halo, saya ingin mendiskusikan proyek serupa dengan contoh ${sample.label}.`

  const { lead, accent } = splitTitleEmphasis(sample.title)

  return (
    <section className={styles.heroSection} id="hero-contoh" aria-labelledby="portfolio-hero-title">
      <div className={styles.backdropLayer} aria-hidden="true">
        <ServicePageBackdrop className={styles.backdropCanvas} />
        <div className={styles.backdropScrim} />
      </div>

      <div className={styles.heroContainer} data-scroll-reveal="off">
        <div className={styles.heroTopUtility}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#ikuti-kami">Contoh foto dan video</Link>
            <span aria-hidden="true">/</span>
            <span className={styles.breadcrumbCurrent} aria-current="page">
              {sample.label}
            </span>
          </nav>
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.heroEditorial}>
            <p className={styles.eyebrow}>
              Contoh foto dan video · 0{sampleIndex + 1}
            </p>

            <h1 id="portfolio-hero-title" className={styles.heroTitle}>
              {lead ? (
                <>
                  {lead} <span className={styles.heroTitleAccent}>{accent}</span>
                </>
              ) : (
                sample.title
              )}
            </h1>

            <p className={styles.heroSummary}>{sample.description}</p>

            <p
              className={`${styles.referenceSyncNotice}${savedItems.length ? ` ${styles.referenceSyncNoticeActive}` : ''}`}
              aria-live="polite"
            >
              {savedItems.length
                ? `${savedItems.length} referensi ditandai untuk brief: ${savedItems.map(item => item.title).join(', ')}`
                : 'Arahkan kursor atau perluas kartu untuk menandai frame ke diskusi brief'}
            </p>

            <div className={styles.heroActions}>
              <a
                href={whatsappLink(whatsAppPrompt, whatsappNumber)}
                className={styles.btnPrimary}
                target="_blank"
                rel="noreferrer"
              >
                Diskusikan proyek serupa
              </a>
              <a className={styles.btnSecondary} href="#pendekatan-visual">
                Lihat pendekatan <span aria-hidden="true">↓</span>
              </a>
            </div>

            <div className={styles.factsGrid} aria-label="Detail produksi">
              {sample.facts.map(fact => (
                <div className={styles.factItem} key={fact.label}>
                  <span>{fact.label}</span>
                  <strong>{fact.value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.showcaseStage} aria-label={`Kurasi kartu portofolio ${sample.label}`}>
            <div className={styles.showcaseDeckGrid}>
              {activePair.map((item, cardIdx) => {
                const isSaved = savedIds.includes(item.id)
                const isBroken = Boolean(brokenIds[item.id])
                const retryVersion = retryVersions[item.id] ?? 0
                const srcWithRetry = retryVersion
                  ? `${item.src}${item.src.includes('?') ? '&' : '?'}retry=${retryVersion}`
                  : item.src

                return (
                  <article
                    key={item.id}
                    className={`${styles.mp4Card}${cardIdx === 1 ? ` ${styles.mp4CardOffset}` : ''}${previewExpanded ? ` ${styles.mp4CardExpanded}` : ''}`}
                  >
                    <div className={styles.mp4MediaBox}>
                      {isBroken ? (
                        <div className={styles.mp4ErrorBox}>
                          <p>Gambar referensi gagal dimuat.</p>
                          <button
                            type="button"
                            className={styles.mp4RetryBtn}
                            onClick={() => retryImage(item.id)}
                          >
                            Muat ulang
                          </button>
                        </div>
                      ) : (
                        <>
                          <img
                            src={srcWithRetry}
                            alt={item.alt}
                            className={styles.mp4MediaImg}
                            loading={cardIdx === 0 && pairIndex === 0 ? 'eager' : 'lazy'}
                            fetchPriority={cardIdx === 0 && pairIndex === 0 ? 'high' : 'auto'}
                            decoding="async"
                            onError={() => handleImageError(item.id)}
                          />
                          <div className={styles.mp4MistVeil} aria-hidden="true" />
                        </>
                      )}
                    </div>

                    <div className={styles.mp4TopBar}>
                      <button
                        type="button"
                        className={`${styles.mp4HeartBtn}${isSaved ? ` ${styles.mp4HeartBtnSaved}` : ''}`}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Hapus ${item.title} dari referensi` : `Tandai ${item.title} ke brief`}
                        title={isSaved ? 'Referensi tersimpan' : 'Tandai ke brief'}
                        onClick={() => toggleSave(item.id)}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M12 20.25s-7-4.55-9.12-8.7C1.15 8.17 3.24 4.5 6.86 4.5c2.04 0 3.74 1.07 5.14 2.79C13.4 5.57 15.1 4.5 17.14 4.5c3.62 0 5.71 3.67 3.98 7.05-2.12 4.15-9.12 8.7-9.12 8.7Z"
                            fill={isSaved ? '#D2691E' : 'none'}
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>

                      <span className={styles.mp4SpecBadge}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                          <path d="M12 7v5l3.2 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                        <span>{item.spec}</span>
                      </span>
                    </div>

                    <div className={styles.mp4Body}>
                      <p className={styles.mp4Tag}>{item.kicker}</p>
                      <h2 className={styles.mp4Title}>{item.title}</h2>
                      <p className={styles.mp4Byline}>
                        Karya <span className={styles.mp4AuthorHighlight}>North Production</span>
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className={styles.deckToolbar}>
              <div className={styles.deckPagerGroup} role="group" aria-label="Pilih pasangan frame contoh karya">
                {framePairs.map((_, idx) => (
                  <button
                    type="button"
                    key={`pair-${idx + 1}`}
                    aria-pressed={pairIndex === idx}
                    className={`${styles.deckPagerBtn}${pairIndex === idx ? ` ${styles.deckPagerBtnActive}` : ''}`}
                    onClick={() => setPairIndex(idx)}
                  >
                    Set 0{idx + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-pressed={previewExpanded}
                className={`${styles.previewToggleBtn}${previewExpanded ? ` ${styles.previewToggleBtnActive}` : ''}`}
                onClick={() => setPreviewExpanded(current => !current)}
              >
                {previewExpanded ? 'Tutup tampilan penuh' : 'Buka tampilan penuh'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
