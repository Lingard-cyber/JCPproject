'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { useDialogA11y } from '../admin/components/useDialogA11y'
import styles from './PhotoLightbox.module.css'

export type LightboxPhoto = {
  src: string
  alt: string
  title: string
  eyebrow?: string
  caption?: string
}

type PhotoLightboxProps = {
  isOpen: boolean
  photos: LightboxPhoto[]
  currentIndex: number
  onIndexChange: (nextIndex: number) => void
  onClose: () => void
  ariaLabel?: string
}

const SWIPE_THRESHOLD_PX = 42

export default function PhotoLightbox({
  isOpen,
  photos,
  currentIndex,
  onIndexChange,
  onClose,
  ariaLabel = 'Pratinjau foto karya',
}: PhotoLightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const stageImgRef = useRef<HTMLImageElement>(null)
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null)
  const didSwipeRef = useRef(false)

  const [zoomed, setZoomed] = useState(false)
  const [imageState, setImageState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [retryToken, setRetryToken] = useState(0)

  const total = photos.length
  const safeIndex = total > 0 ? ((currentIndex % total) + total) % total : 0
  const activePhoto = total > 0 ? photos[safeIndex] : null

  const goPrev = useCallback(() => {
    if (total <= 1) return
    setZoomed(false)
    onIndexChange((safeIndex - 1 + total) % total)
  }, [onIndexChange, safeIndex, total])

  const goNext = useCallback(() => {
    if (total <= 1) return
    setZoomed(false)
    onIndexChange((safeIndex + 1) % total)
  }, [onIndexChange, safeIndex, total])

  useDialogA11y({
    isOpen,
    containerRef: dialogRef,
    initialFocusRef: closeBtnRef,
    onClose,
  })

  useEffect(() => {
    if (!isOpen) return
    setZoomed(false)
    setRetryToken(0)
    const imgEl = stageImgRef.current
    if (!activePhoto?.src) {
      setImageState('error')
    } else if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setImageState('ready')
    } else {
      setImageState('loading')
    }
  }, [isOpen, safeIndex, activePhoto?.src])

  useEffect(() => {
    if (!isOpen) return
    const handleArrows = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        goNext()
      } else if (event.key === 'Home' && total > 1) {
        event.preventDefault()
        setZoomed(false)
        onIndexChange(0)
      } else if (event.key === 'End' && total > 1) {
        event.preventDefault()
        setZoomed(false)
        onIndexChange(total - 1)
      }
    }
    window.addEventListener('keydown', handleArrows)
    return () => window.removeEventListener('keydown', handleArrows)
  }, [goNext, goPrev, isOpen, onIndexChange, total])

  if (!isOpen || !activePhoto) return null

  const imageSrc = retryToken > 0 && activePhoto.src
    ? `${activePhoto.src}${activePhoto.src.includes('?') ? '&' : '?'}retry=${retryToken}`
    : activePhoto.src

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (zoomed || event.button > 0) return
    swipeStartRef.current = { x: event.clientX, y: event.clientY }
    didSwipeRef.current = false
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (zoomed || !swipeStartRef.current) return
    const dx = event.clientX - swipeStartRef.current.x
    const dy = event.clientY - swipeStartRef.current.y
    swipeStartRef.current = null

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true
      if (dx < 0) goNext()
      else goPrev()
    }
  }

  function handleStageClick() {
    if (didSwipeRef.current) {
      didSwipeRef.current = false
      return
    }
    if (imageState === 'ready') {
      setZoomed(current => !current)
    }
  }

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby="np-lightbox-title"
        aria-describedby="np-lightbox-meta"
      >
        <header className={styles.topbar}>
          <div className={styles.headingGroup}>
            {activePhoto.eyebrow && <p className={styles.eyebrow}>{activePhoto.eyebrow}</p>}
            <h2 id="np-lightbox-title" className={styles.title}>
              {activePhoto.title}
            </h2>
          </div>

          <div className={styles.topActions}>
            {total > 1 && (
              <span className={styles.counter} aria-live="polite">
                {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            )}
            <button
              type="button"
              className={`${styles.actionBtn}${zoomed ? ` ${styles.isActive}` : ''}`}
              aria-pressed={zoomed}
              disabled={imageState !== 'ready'}
              onClick={() => setZoomed(current => !current)}
            >
              {zoomed ? 'Sesuaikan layar' : 'Perbesar foto'}
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              className={styles.actionBtn}
              aria-label="Tutup tampilan foto"
              onClick={onClose}
            >
              Tutup
            </button>
          </div>
        </header>

        <div className={styles.stageRow}>
          <button
            type="button"
            className={styles.navBtn}
            disabled={total <= 1}
            aria-label="Foto sebelumnya"
            onClick={goPrev}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15 6l-6 6 6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            className={`${styles.stageViewport}${zoomed ? ` ${styles.isZoomed}` : ''}`}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              swipeStartRef.current = null
            }}
          >
            <figure className={styles.stageFigure}>
              {imageSrc && (
                <button
                  type="button"
                  className={styles.stageButton}
                  disabled={imageState !== 'ready'}
                  aria-pressed={zoomed}
                  aria-label={zoomed ? 'Sesuaikan ukuran foto ke layar' : 'Perbesar foto'}
                  onClick={handleStageClick}
                >
                  <img
                    ref={stageImgRef}
                    key={imageSrc}
                    src={imageSrc}
                    alt={activePhoto.alt}
                    className={`${styles.stageImage}${imageState === 'loading' ? ` ${styles.isLoading}` : ''}`}
                    onLoad={() => setImageState('ready')}
                    onError={() => setImageState('error')}
                  />
                </button>
              )}
            </figure>

            {imageState === 'loading' && (
              <div className={styles.stateOverlay} role="status" aria-live="polite">
                <p>Memuat foto...</p>
              </div>
            )}

            {imageState === 'error' && (
              <div className={styles.stateOverlay} role="alert">
                <p>Foto tidak dapat dimuat saat ini.</p>
                {activePhoto.src && (
                  <button
                    type="button"
                    className={styles.actionBtn}
                    onClick={() => {
                      setImageState('loading')
                      setRetryToken(count => count + 1)
                    }}
                  >
                    Muat ulang foto
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className={styles.navBtn}
            disabled={total <= 1}
            aria-label="Foto berikutnya"
            onClick={goNext}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M9 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <footer className={styles.footer}>
          <div className={styles.metaRow}>
            <p id="np-lightbox-meta" className={styles.caption}>
              {activePhoto.caption || activePhoto.alt}
            </p>
            <p className={styles.hint}>
              {total > 1
                ? 'Geser kiri atau kanan, pakai tombol panah, lalu tekan Escape untuk menutup.'
                : 'Klik foto untuk perbesar, tekan Escape untuk menutup.'}
            </p>
          </div>

          {total > 1 && (
            <div className={styles.mobileNavRow}>
              <button type="button" className={styles.mobileNavBtn} onClick={goPrev}>
                Sebelumnya
              </button>
              <button type="button" className={styles.mobileNavBtn} onClick={goNext}>
                Berikutnya
              </button>
            </div>
          )}

          {total > 1 && (
            <div className={styles.thumbStrip} role="group" aria-label="Pilih foto dalam galeri">
              {photos.map((photo, index) => {
                const isSelected = index === safeIndex
                return (
                  <button
                    key={`${photo.src}-${index}`}
                    type="button"
                    className={`${styles.thumbBtn}${isSelected ? ` ${styles.isSelected}` : ''}`}
                    aria-current={isSelected ? 'true' : undefined}
                    aria-label={`Lihat foto ${index + 1}: ${photo.title}`}
                    onClick={() => {
                      setZoomed(false)
                      onIndexChange(index)
                    }}
                  >
                    <img src={photo.src} alt="" width={128} height={96} loading="lazy" />
                  </button>
                )
              })}
            </div>
          )}
        </footer>
      </div>
    </div>
  )
}
