'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import Link from './SiteLink'
import ServicePageBackdrop from './ServicePageBackdrop'
import type { ProductionService } from '../layanan/services'
import { workSamples as defaultWorkSamples, type WorkSample } from '../contoh-foto-video/samples'
import type { SocialPostItem } from '../../lib/cms-types'
import { whatsappLink } from '../contact'
import styles from './ServiceDetailExperience.module.css'

type ServiceDetailExperienceProps = {
  service: ProductionService
  serviceIndex: number
  workSamples?: WorkSample[]
  socialGallery?: SocialPostItem[]
  whatsappNumber?: string
}

type AspectMode = '4:3' | '16:9' | '4:5'
type LightingMode = 'natural' | 'softbox' | 'drama' | 'monochrome'
type LightAngle = 'left' | 'center' | 'right'
type InspectorMode = 'channel' | 'detail' | 'tone'
type ChannelFormat = 'catalog' | 'social' | 'banner'
type TonePresetId = 'hangat' | 'kontras' | 'monokrom' | 'cerah'

type ServiceFrame = {
  src: string
  alt: string
  caption: string
}

const FALLBACK_STAGE_IMAGE = '/hero-studio-background.png'

const ASPECT_OPTIONS: { id: AspectMode; label: string }[] = [
  { id: '4:3', label: '4:3 Studio' },
  { id: '16:9', label: '16:9 Sinema' },
  { id: '4:5', label: '4:5 Sosial' },
]

const LIGHTING_OPTIONS: { id: LightingMode; label: string }[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'softbox', label: 'Softbox' },
  { id: 'drama', label: 'Dramatis' },
  { id: 'monochrome', label: 'Monokrom' },
]

const LIGHT_ANGLE_COORDS: Record<LightAngle, { label: string; x: number; y: number }> = {
  left: { label: 'Kiri', x: 24, y: 34 },
  center: { label: 'Tengah', x: 50, y: 24 },
  right: { label: 'Kanan', x: 76, y: 34 },
}

type FlowDiagramStyle = CSSProperties & {
  '--flow-count': number
  '--flow-progress': number
  '--flow-vertical-progress': number
}

const INSPECTOR_MODES: { id: InspectorMode; label: string }[] = [
  { id: 'channel', label: '01 · Simulasi Kanal' },
  { id: 'detail', label: '02 · Inspeksi Detail' },
  { id: 'tone', label: '03 · Suasana Warna' },
]

const CHANNEL_FORMATS: { id: ChannelFormat; label: string }[] = [
  { id: 'catalog', label: 'Katalog 1:1' },
  { id: 'social', label: 'Sosial 4:5' },
  { id: 'banner', label: 'Banner 16:9' },
]

const DETAIL_FOCUS_PRESETS: { id: LightAngle; label: string; x: number; y: number }[] = [
  { id: 'left', label: 'Fokus Kiri', x: 28, y: 42 },
  { id: 'center', label: 'Fokus Tengah', x: 50, y: 48 },
  { id: 'right', label: 'Fokus Kanan', x: 72, y: 42 },
]

const TONE_PRESETS: { id: TonePresetId; label: string; filter: string }[] = [
  { id: 'hangat', label: 'Hangat', filter: 'sepia(0.28) saturate(1.18) contrast(1.04)' },
  { id: 'kontras', label: 'Kontras', filter: 'contrast(1.18) saturate(0.95) brightness(0.96)' },
  { id: 'monokrom', label: 'Monokrom', filter: 'grayscale(1) contrast(1.16)' },
  { id: 'cerah', label: 'Cerah Studio', filter: 'brightness(1.09) saturate(1.06) contrast(0.98)' },
]

const SPLIT_PRESETS = [25, 50, 75] as const

const SAMPLE_SLUG_BY_SERVICE: Record<string, string> = {
  'foto-produk': 'visual-produk',
  'foto-video-event': 'dokumentasi-event',
  'portrait-corporate': 'portrait-editorial',
  'brand-lifestyle': 'produksi-komersial',
  'komersial-iklan': 'produksi-komersial',
  'company-profile-visual-digital': 'produksi-video',
}

const PRODUCT_BRIEF_OPTIONS = ['Katalog dan e-commerce', 'Detail dan variasi', 'Materi promosi']

const PRICE_PATHS_BY_SERVICE: Record<string, string> = {
  'foto-produk': '/harga/foto-produk',
  'foto-video-event': '/harga/dokumentasi-event',
  'company-profile-visual-digital': '/harga/company-profile',
}

function resolveServiceFrames(
  service: ProductionService,
  workSamples: WorkSample[],
  socialGallery: SocialPostItem[],
): ServiceFrame[] {
  const frames: ServiceFrame[] = []
  const seenSrc = new Set<string>()

  const pushFrame = (frame: ServiceFrame) => {
    if (!frame.src || seenSrc.has(frame.src)) return
    seenSrc.add(frame.src)
    frames.push(frame)
  }

  pushFrame({
    src: service.image || FALLBACK_STAGE_IMAGE,
    alt: service.imageAlt || service.name,
    caption: service.name,
  })

  if (service.slug === 'brand-lifestyle') {
    socialGallery.slice(0, 3).forEach(post => {
      pushFrame({
        src: post.image,
        alt: post.alt,
        caption: post.caption,
      })
    })
  }

  const matchedSlug = SAMPLE_SLUG_BY_SERVICE[service.slug]
  const matchedSample = workSamples.find(sample => sample.slug === matchedSlug)
  if (matchedSample) {
    matchedSample.gallery.forEach(item => {
      pushFrame({
        src: item.src,
        alt: item.alt,
        caption: item.caption,
      })
    })
  }

  return frames.slice(0, 4)
}

function defaultInspectorModeForIndex(index: number): InspectorMode {
  if (index === 1) return 'detail'
  if (index === 2) return 'tone'
  return 'channel'
}

export default function ServiceDetailExperience({
  service,
  serviceIndex,
  workSamples = defaultWorkSamples,
  socialGallery = [],
  whatsappNumber,
}: ServiceDetailExperienceProps) {
  const isProductService = service.slug === 'foto-produk'
  const hasMatchingBriefOptions = isProductService && service.scope.length === PRODUCT_BRIEF_OPTIONS.length
  const briefOptions = hasMatchingBriefOptions ? PRODUCT_BRIEF_OPTIONS : service.scope
  const serviceFrames = resolveServiceFrames(service, workSamples, socialGallery)

  const titleBreak = service.name.lastIndexOf(' ')
  const titleLead = titleBreak < 0 ? '' : service.name.slice(0, titleBreak)
  const titleAccent = titleBreak < 0 ? service.name : service.name.slice(titleBreak + 1)

  const [aspectMode, setAspectMode] = useState<AspectMode>('4:3')
  const [lightingMode, setLightingMode] = useState<LightingMode>('natural')
  const [lightAngle, setLightAngle] = useState<LightAngle>('center')
  const [spotPosition, setSpotPosition] = useState<{ x: number; y: number }>({
    x: LIGHT_ANGLE_COORDS.center.x,
    y: LIGHT_ANGLE_COORDS.center.y,
  })
  const [showGrid, setShowGrid] = useState(false)
  const [showSafeArea, setShowSafeArea] = useState(true)
  const [heroSrc, setHeroSrc] = useState(service.image || FALLBACK_STAGE_IMAGE)
  const [heroFailed, setHeroFailed] = useState(false)

  const [scopeIndex, setScopeIndex] = useState(0)
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>('channel')
  const [channelFormat, setChannelFormat] = useState<ChannelFormat>('catalog')
  const [selectedCatalogTile, setSelectedCatalogTile] = useState(0)
  const [frameIndex, setFrameIndex] = useState(0)
  const [failedFrameUrls, setFailedFrameUrls] = useState<string[]>([])
  const [zoomActive, setZoomActive] = useState(true)
  const [zoomFocus, setZoomFocus] = useState<{ x: number; y: number }>({ x: 50, y: 48 })
  const [activeTone, setActiveTone] = useState<TonePresetId>('hangat')
  const [toneSplit, setToneSplit] = useState(50)

  const [stepIndex, setStepIndex] = useState(0)
  const [hoveredStepIndex, setHoveredStepIndex] = useState<number | null>(null)
  const [briefSelections, setBriefSelections] = useState<boolean[]>(() =>
    briefOptions.map((_, index) => index === 0),
  )
  const [briefNote, setBriefNote] = useState('')
  const [briefCopyStatus, setBriefCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [briefSpot, setBriefSpot] = useState<{ x: number; y: number }>({ x: 82, y: 18 })

  const reduceMotion = useReducedMotion()
  const briefSectionRef = useRef<HTMLElement>(null)
  const copyTimerRef = useRef<number | null>(null)
  const { scrollYProgress: briefScrollProgress } = useScroll({
    target: briefSectionRef,
    offset: ['start end', 'end start'],
  })
  const briefBackdropY = useTransform(briefScrollProgress, [0, 1], [-22, 22])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const tabButtonRefs = useRef<(HTMLButtonElement | null)[]>([])
  const timelineLength = service.timeline.length
  const safeStepIndex = timelineLength > 0 ? Math.min(stepIndex, timelineLength - 1) : 0
  const displayStepIndex = hoveredStepIndex ?? safeStepIndex
  const flowDiagramStyle: FlowDiagramStyle = {
    '--flow-count': Math.max(timelineLength, 1),
    '--flow-progress': timelineLength > 1 ? displayStepIndex / (timelineLength - 1) : 1,
    '--flow-vertical-progress': timelineLength > 0 ? (displayStepIndex + 1) / timelineLength : 0,
  }

  const activeScopeTitle = service.scope[scopeIndex] ?? service.name
  const rawActiveFrame = serviceFrames[frameIndex % serviceFrames.length] ?? {
    src: FALLBACK_STAGE_IMAGE,
    alt: service.name,
    caption: service.name,
  }
  const activeFrameSrc = failedFrameUrls.includes(rawActiveFrame.src)
    ? FALLBACK_STAGE_IMAGE
    : rawActiveFrame.src
  const activeToneSpec = TONE_PRESETS.find(item => item.id === activeTone) ?? TONE_PRESETS[0]
  const activeAspectLabel = ASPECT_OPTIONS.find(item => item.id === aspectMode)?.label ?? '4:3 Studio'
  const activeLightingLabel = LIGHTING_OPTIONS.find(item => item.id === lightingMode)?.label ?? 'Natural'

  const selectedBrief = briefOptions.filter((_, index) => briefSelections[index])
  const selectedBriefCount = selectedBrief.length
  const cleanBriefNote = briefNote.trim().replace(/\.+$/, '')
  const briefMessage = `Halo North Production, saya ingin berdiskusi tentang ${service.name.toLowerCase()}${
    selectedBrief.length ? ` untuk ${selectedBrief.map(item => item.toLowerCase()).join(', ')}` : ''
  }${cleanBriefNote ? `. Catatan: ${cleanBriefNote}` : ''}.`
  const briefUrl = new URL(whatsappLink(undefined, whatsappNumber))
  briefUrl.searchParams.set('text', briefMessage)
  const pricePath = PRICE_PATHS_BY_SERVICE[service.slug]
  const briefPanelStyle = {
    '--brief-spot-x': `${briefSpot.x}%`,
    '--brief-spot-y': `${briefSpot.y}%`,
  } as CSSProperties

  const monitorFrameStyle = {
    '--spot-x': `${spotPosition.x}%`,
    '--spot-y': `${spotPosition.y}%`,
  } as CSSProperties

  const markFrameFailed = (url: string) => {
    if (url === FALLBACK_STAGE_IMAGE) return
    setFailedFrameUrls(current => (current.includes(url) ? current : [...current, url]))
  }

  const handleMonitorPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    if (lightingMode !== 'softbox' && lightingMode !== 'drama') return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const x = Math.min(92, Math.max(8, Math.round(((event.clientX - bounds.left) / bounds.width) * 100)))
    const y = Math.min(92, Math.max(8, Math.round(((event.clientY - bounds.top) / bounds.height) * 100)))
    setSpotPosition({ x, y })
  }

  const handleLightAngleSelect = (angle: LightAngle) => {
    setLightAngle(angle)
    setSpotPosition({ x: LIGHT_ANGLE_COORDS[angle].x, y: LIGHT_ANGLE_COORDS[angle].y })
    if (lightingMode === 'natural' || lightingMode === 'monochrome') {
      setLightingMode('drama')
    }
  }

  const handleScopeSelect = (index: number) => {
    setScopeIndex(index)
    setFrameIndex(index % serviceFrames.length)
    setInspectorMode(defaultInspectorModeForIndex(index))
  }

  const toggleBriefIndex = (index: number) => {
    setBriefSelections(current =>
      current.map((value, currentIndex) => (currentIndex === index ? !value : value)),
    )
  }

  const handleBriefPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || reduceMotion) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const x = Math.min(96, Math.max(4, Math.round(((event.clientX - bounds.left) / bounds.width) * 100)))
    const y = Math.min(96, Math.max(4, Math.round(((event.clientY - bounds.top) / bounds.height) * 100)))
    setBriefSpot({ x, y })
  }

  const handleCopyBrief = async () => {
    const scheduleReset = () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => setBriefCopyStatus('idle'), 2400)
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(briefMessage)
        setBriefCopyStatus('copied')
        scheduleReset()
        return
      }
    } catch {
      // Fallback below when Clipboard API is unavailable or denied.
    }

    try {
      const textarea = document.createElement('textarea')
      textarea.value = briefMessage
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      document.body.removeChild(textarea)
      setBriefCopyStatus(copied ? 'copied' : 'error')
      scheduleReset()
    } catch {
      setBriefCopyStatus('error')
      scheduleReset()
    }
  }

  const handleDetailPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse' || !zoomActive) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const x = Math.min(85, Math.max(15, Math.round(((event.clientX - bounds.left) / bounds.width) * 100)))
    const y = Math.min(85, Math.max(15, Math.round(((event.clientY - bounds.top) / bounds.height) * 100)))
    setZoomFocus({ x, y })
  }

  const handleInspectorTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null
    if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % INSPECTOR_MODES.length
    else if (event.key === 'ArrowLeft') nextIdx = (currentIdx + INSPECTOR_MODES.length - 1) % INSPECTOR_MODES.length
    else if (event.key === 'Home') nextIdx = 0
    else if (event.key === 'End') nextIdx = INSPECTOR_MODES.length - 1

    if (nextIdx === null) return
    event.preventDefault()
    setInspectorMode(INSPECTOR_MODES[nextIdx].id)
    tabButtonRefs.current[nextIdx]?.focus()
  }

  const linkedTimelineStep = service.timeline[scopeIndex % Math.max(1, service.timeline.length)]
  const activeTabId = `inspector-tab-${service.slug}-${inspectorMode}`
  const panelId = `inspector-panel-${service.slug}`

  return (
    <>
      <section className={styles.heroSection} id="hero-layanan" aria-labelledby="service-hero-title">
        <div className={styles.backdropLayer} aria-hidden="true">
          <ServicePageBackdrop className={styles.backdropCanvas} />
          <div className={styles.backdropScrim} />
        </div>

        <div className={styles.heroContainer} data-scroll-reveal="off">
          <div className={styles.heroTopUtility}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/#layanan">Layanan</Link>
              <span aria-hidden="true">/</span>
              <span className={styles.breadcrumbCurrent} aria-current="page">
                {service.name}
              </span>
            </nav>
          </div>

          <div className={styles.heroGrid}>
            <div className={styles.heroEditorial}>
              <p className={styles.eyebrow}>
                Layanan 0{serviceIndex + 1} · {service.eyebrow}
              </p>

              <h1
                id="service-hero-title"
                className={`${styles.heroTitle}${service.name.length > 18 ? ` ${styles.heroTitleLong}` : ''}`}
              >
                {titleLead ? (
                  <>
                    {titleLead}{' '}
                    <span className={styles.heroTitleAccent}>{titleAccent}</span>
                  </>
                ) : (
                  service.name
                )}
              </h1>

              <p className={styles.heroSummary}>{service.summary}</p>

              <div className={styles.heroActions}>
                <a href={`#brief-${service.slug}`} className={styles.btnPrimary}>
                  Siapkan brief layanan
                </a>
                <a href={`#tentang-${service.slug}`} className={styles.btnSecondary}>
                  Bedah tentang layanan
                </a>
              </div>

              <dl className={styles.heroSpecs} aria-label="Ringkasan struktur layanan">
                <div className={styles.heroSpecItem}>
                  <dt>Cakupan</dt>
                  <dd>{service.scope.length} fokus utama</dd>
                </div>
                <div className={styles.heroSpecItem}>
                  <dt>Alur kerja</dt>
                  <dd>{service.timeline.length} tahap produksi</dd>
                </div>
                <div className={styles.heroSpecItem}>
                  <dt>Wilayah</dt>
                  <dd>Yogyakarta &amp; nasional</dd>
                </div>
              </dl>
            </div>

            <div className={styles.heroMonitor} aria-label={`Monitor interaktif ${service.name}`}>
              <div className={styles.monitorTopbar}>
                <span className={styles.monitorLabel}>Monitor Studio · {service.name}</span>
                <span className={styles.monitorTelemetry} aria-live="polite">
                  {activeAspectLabel} · {activeLightingLabel}
                  {showGrid ? ' · Grid 3x3' : ''}
                  {showSafeArea ? ' · Batas Aman' : ''}
                </span>
              </div>

              <div className={styles.monitorViewport}>
                <div
                  className={styles.monitorFrame}
                  data-ratio={aspectMode}
                  data-look={lightingMode}
                  style={monitorFrameStyle}
                  onPointerMove={handleMonitorPointerMove}
                >
                  {!heroFailed ? (
                    <img
                      className={styles.monitorImage}
                      src={heroSrc}
                      alt={service.imageAlt}
                      width={1400}
                      height={1050}
                      fetchPriority="high"
                      onError={() => {
                        if (heroSrc !== FALLBACK_STAGE_IMAGE) {
                          setHeroSrc(FALLBACK_STAGE_IMAGE)
                        } else {
                          setHeroFailed(true)
                        }
                      }}
                    />
                  ) : (
                    <div className={styles.mediaStateOverlay} role="status">
                      <div>
                        <p>Foto pratinjau tidak dapat dimuat saat ini.</p>
                        <button
                          type="button"
                          className={styles.mediaRetryButton}
                          onClick={() => {
                            setHeroFailed(false)
                            setHeroSrc(service.image || FALLBACK_STAGE_IMAGE)
                          }}
                        >
                          Muat ulang pratinjau
                        </button>
                      </div>
                    </div>
                  )}

                  <div className={styles.monitorKeyLight} aria-hidden="true" />
                  {showGrid && <div className={styles.thirdsGrid} aria-hidden="true" />}
                  {showSafeArea && (
                    <div className={styles.safeZoneOverlay} aria-hidden="true">
                      <span className={styles.safeZoneTag}>Batas aman konten</span>
                    </div>
                  )}
                  <div className={styles.reticleCorners} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>

              <div className={styles.monitorConsole}>
                <div className={styles.consoleRow}>
                  <div className={styles.consoleGroup} role="group" aria-label="Pilih rasio bingkai">
                    <span className={styles.consoleLabel}>Rasio</span>
                    {ASPECT_OPTIONS.map(option => (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={aspectMode === option.id}
                        className={`${styles.consoleBtn}${aspectMode === option.id ? ` ${styles.consoleBtnActive}` : ''}`}
                        onClick={() => setAspectMode(option.id)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  <div className={styles.consoleGroup} role="group" aria-label="Panduan bingkai">
                    <span className={styles.consoleLabel}>Panduan</span>
                    <button
                      type="button"
                      aria-pressed={showGrid}
                      className={`${styles.consoleBtn}${showGrid ? ` ${styles.consoleBtnActive}` : ''}`}
                      onClick={() => setShowGrid(current => !current)}
                    >
                      Grid 3x3
                    </button>
                    <button
                      type="button"
                      aria-pressed={showSafeArea}
                      className={`${styles.consoleBtn}${showSafeArea ? ` ${styles.consoleBtnActive}` : ''}`}
                      onClick={() => setShowSafeArea(current => !current)}
                    >
                      Batas Aman
                    </button>
                  </div>
                </div>

                <div className={styles.consoleRow}>
                  <div className={styles.consoleGroup} role="group" aria-label="Pilih pendekatan cahaya">
                    <span className={styles.consoleLabel}>Cahaya</span>
                    {LIGHTING_OPTIONS.map(option => (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={lightingMode === option.id}
                        className={`${styles.consoleBtn}${lightingMode === option.id ? ` ${styles.consoleBtnActive}` : ''}`}
                        onClick={() => setLightingMode(option.id)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  <div className={styles.consoleGroup} role="group" aria-label="Pilih arah sumber cahaya">
                    <span className={styles.consoleLabel}>Arah</span>
                    {(Object.keys(LIGHT_ANGLE_COORDS) as LightAngle[]).map(angle => {
                      const isAngleActive =
                        (lightingMode === 'softbox' || lightingMode === 'drama') && lightAngle === angle
                      return (
                        <button
                          key={angle}
                          type="button"
                          aria-pressed={isAngleActive}
                          className={`${styles.consoleBtn}${isAngleActive ? ` ${styles.consoleBtnActive}` : ''}`}
                          onClick={() => handleLightAngleSelect(angle)}
                        >
                          {LIGHT_ANGLE_COORDS[angle].label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className={styles.aboutSection}
        id={`tentang-${service.slug}`}
        aria-labelledby="about-service-title"
      >
        <div className={styles.aboutContainer} data-scroll-reveal="off">
          <div className={styles.aboutHeader}>
            <div>
              <p className={styles.aboutTag}>Tentang layanan</p>
              <h2 className={styles.aboutTitle} id="about-service-title">
                {service.detailTitle}
              </h2>
            </div>

            <div className={styles.aboutIntroCol}>
              <p className={styles.aboutDesc}>{service.description}</p>
              <div className={styles.briefSyncBar}>
                <span className={styles.briefSyncCount} aria-live="polite">
                  {selectedBriefCount} dari {briefOptions.length} cakupan masuk ke brief Anda
                </span>
                <a className={styles.briefSyncJump} href={`#brief-${service.slug}`}>
                  Buka ringkasan brief
                </a>
              </div>
            </div>
          </div>

          {service.scope.length === 0 ? (
            <div className={styles.emptyScopeBox}>
              <h3>Belum ada poin cakupan yang ditambahkan</h3>
              <p>
                Daftar ruang lingkup untuk layanan ini belum tersedia. Anda tetap dapat mendiskusikan kebutuhan
                produksi secara langsung bersama tim North Production.
              </p>
              <a className={styles.briefSyncJump} href={`#brief-${service.slug}`}>
                Diskusikan kebutuhan proyek
              </a>
            </div>
          ) : (
            <div className={styles.aboutWorkbench}>
              <div className={styles.aboutRail}>
                <div className={styles.railHeader}>
                  <div className={styles.railHeadingGroup}>
                    <h3 className={styles.railHeading}>Ruang lingkup</h3>
                    <span className={styles.railCounter} aria-live="polite">
                      0{scopeIndex + 1} / 0{service.scope.length}
                    </span>
                  </div>
                  <div className={styles.railNavButtons}>
                    <button
                      type="button"
                      className={styles.railArrowBtn}
                      aria-label="Cakupan sebelumnya"
                      onClick={() =>
                        handleScopeSelect((scopeIndex + service.scope.length - 1) % service.scope.length)
                      }
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className={styles.railArrowBtn}
                      aria-label="Cakupan berikutnya"
                      onClick={() => handleScopeSelect((scopeIndex + 1) % service.scope.length)}
                    >
                      →
                    </button>
                  </div>
                </div>

                <ul className={styles.scopeList} aria-label={`Daftar cakupan ${service.name}`}>
                  {service.scope.map((item, index) => {
                    const isSelected = scopeIndex === index
                    const isPinned = Boolean(briefSelections[index])
                    const recommendedMode = defaultInspectorModeForIndex(index)
                    const recommendedLabel =
                      recommendedMode === 'channel'
                        ? 'Simulasi kanal'
                        : recommendedMode === 'detail'
                          ? 'Inspeksi detail'
                          : 'Suasana warna'

                    return (
                      <li
                        key={`${item}-${index}`}
                        className={`${styles.scopeCard}${isSelected ? ` ${styles.scopeCardActive}` : ''}`}
                      >
                        <button
                          type="button"
                          className={styles.scopeSelectBtn}
                          aria-pressed={isSelected}
                          onClick={() => handleScopeSelect(index)}
                        >
                          <span className={styles.scopeNum}>0{index + 1}</span>
                          <span className={styles.scopeTextWrap}>
                            <strong className={styles.scopeTitle}>{item}</strong>
                            <span className={styles.scopeHint}>{service.eyebrow}</span>
                          </span>
                        </button>

                        <div className={styles.scopeCardFooter}>
                          <span className={styles.scopeLensLabel}>Mode: {recommendedLabel}</span>
                          <button
                            type="button"
                            aria-pressed={isPinned}
                            className={`${styles.scopePinBtn}${isPinned ? ` ${styles.scopePinBtnActive}` : ''}`}
                            onClick={() => toggleBriefIndex(index)}
                          >
                            <span aria-hidden="true">{isPinned ? '✓' : '+'}</span>
                            <span>{isPinned ? 'Masuk brief' : 'Tambah ke brief'}</span>
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ul>

                <p className={styles.railNote}>
                  Pilih cakupan untuk mencoba simulasi kanal, pembesaran detail, dan suasana warna, lalu tandai item
                  yang ingin dimasukkan ke brief WhatsApp.
                </p>
              </div>

              <div className={styles.aboutStage}>
                <div className={styles.stageModeTabs} role="tablist" aria-label="Mode inspeksi visual">
                  {INSPECTOR_MODES.map((mode, idx) => {
                    const isSelected = inspectorMode === mode.id
                    return (
                      <button
                        key={mode.id}
                        ref={element => {
                          tabButtonRefs.current[idx] = element
                        }}
                        id={`inspector-tab-${service.slug}-${mode.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        aria-controls={panelId}
                        tabIndex={isSelected ? 0 : -1}
                        className={`${styles.stageModeBtn}${isSelected ? ` ${styles.stageModeBtnActive}` : ''}`}
                        onClick={() => setInspectorMode(mode.id)}
                        onKeyDown={event => handleInspectorTabKeyDown(event, idx)}
                      >
                        {mode.label}
                      </button>
                    )
                  })}
                </div>

                <div
                  id={panelId}
                  role="tabpanel"
                  aria-labelledby={activeTabId}
                  className={styles.stageCanvas}
                  aria-live="polite"
                >
                  {inspectorMode === 'channel' && (
                    <>
                      <div className={styles.subControlsRow}>
                        <div className={styles.subControlsGroup} role="group" aria-label="Pilih simulasi kanal">
                          {CHANNEL_FORMATS.map(format => (
                            <button
                              key={format.id}
                              type="button"
                              aria-pressed={channelFormat === format.id}
                              className={`${styles.subControlBtn}${
                                channelFormat === format.id ? ` ${styles.subControlBtnActive}` : ''
                              }`}
                              onClick={() => setChannelFormat(format.id)}
                            >
                              {format.label}
                            </button>
                          ))}
                        </div>
                        <span className={styles.stageCoordinateBadge}>Cakupan 0{scopeIndex + 1}</span>
                      </div>

                      {channelFormat === 'catalog' && (
                        <div className={styles.channelCatalogGrid}>
                          {[
                            { label: 'Tampak penuh', note: '1:1 Utama', thumbClass: styles.channelTileThumbWide },
                            { label: 'Fokus subjek', note: '1:1 Crop tengah', thumbClass: styles.channelTileThumbCenter },
                            { label: 'Potongan detail', note: '1:1 Tekstur', thumbClass: styles.channelTileThumbDetail },
                          ].map((tile, idx) => (
                            <button
                              key={tile.label}
                              type="button"
                              aria-pressed={selectedCatalogTile === idx}
                              className={`${styles.channelTile}${
                                selectedCatalogTile === idx ? ` ${styles.channelTileSelected}` : ''
                              }`}
                              onClick={() => setSelectedCatalogTile(idx)}
                            >
                              <div className={`${styles.channelTileThumb} ${tile.thumbClass}`}>
                                <img
                                  src={activeFrameSrc}
                                  alt={rawActiveFrame.alt}
                                  width={600}
                                  height={600}
                                  loading="lazy"
                                  onError={() => markFrameFailed(rawActiveFrame.src)}
                                />
                              </div>
                              <div className={styles.channelTileMeta}>
                                <strong>{tile.label}</strong>
                                <span>{tile.note}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {channelFormat === 'social' && (
                        <div className={styles.channelSocialFrame}>
                          <div className={styles.socialPostPreview}>
                            <img
                              src={activeFrameSrc}
                              alt={rawActiveFrame.alt}
                              width={600}
                              height={750}
                              loading="lazy"
                              onError={() => markFrameFailed(rawActiveFrame.src)}
                            />
                            <div className={styles.socialPostSafeMargin} aria-hidden="true" />
                          </div>
                          <div className={styles.channelInfoBlock}>
                            <h4>Pratinjau feed vertikal 4:5</h4>
                            <p>
                              Menjaga subjek utama tetap berada di dalam garis aman agar teks atau tombol antarmuka
                              media sosial tidak menutupi detail visual.
                            </p>
                          </div>
                        </div>
                      )}

                      {channelFormat === 'banner' && (
                        <div className={styles.channelBannerFrame}>
                          <img
                            src={activeFrameSrc}
                            alt={rawActiveFrame.alt}
                            width={1200}
                            height={675}
                            loading="lazy"
                            onError={() => markFrameFailed(rawActiveFrame.src)}
                          />
                          <div className={styles.channelBannerScrim}>
                            <span>Pratinjau banner web 16:9</span>
                            <strong>{activeScopeTitle}</strong>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {inspectorMode === 'detail' && (
                    <>
                      <div className={styles.subControlsRow}>
                        <div className={styles.subControlsGroup} role="group" aria-label="Pilih pembesaran dan titik fokus">
                          <button
                            type="button"
                            aria-pressed={zoomActive}
                            className={`${styles.subControlBtn}${zoomActive ? ` ${styles.subControlBtnActive}` : ''}`}
                            onClick={() => setZoomActive(current => !current)}
                          >
                            {zoomActive ? 'Zoom 1.85x Aktif' : 'Aktifkan Zoom 1.85x'}
                          </button>
                          {DETAIL_FOCUS_PRESETS.map(preset => (
                            <button
                              key={preset.id}
                              type="button"
                              aria-pressed={zoomFocus.x === preset.x && zoomFocus.y === preset.y}
                              className={`${styles.subControlBtn}${
                                zoomFocus.x === preset.x && zoomFocus.y === preset.y ? ` ${styles.subControlBtnActive}` : ''
                              }`}
                              onClick={() => {
                                setZoomActive(true)
                                setZoomFocus({ x: preset.x, y: preset.y })
                              }}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                        <span className={styles.stageCoordinateBadge}>
                          Fokus: {zoomFocus.x}% · {zoomFocus.y}%
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-pressed={zoomActive}
                        aria-label={
                          zoomActive
                            ? `Perkecil pratinjau ${rawActiveFrame.alt} ke 1x`
                            : `Perbesar pratinjau ${rawActiveFrame.alt} ke 1.85x`
                        }
                        className={`${styles.detailStage}${zoomActive ? ` ${styles.detailStageZoomed}` : ''}`}
                        onPointerMove={handleDetailPointerMove}
                        onClick={() => setZoomActive(current => !current)}
                      >
                        <img
                          src={activeFrameSrc}
                          alt={rawActiveFrame.alt}
                          width={1200}
                          height={800}
                          loading="lazy"
                          onError={() => markFrameFailed(rawActiveFrame.src)}
                          style={{
                            transformOrigin: `${zoomFocus.x}% ${zoomFocus.y}%`,
                            transform: zoomActive ? 'scale(1.85)' : 'scale(1)',
                          }}
                        />
                        <span
                          className={styles.detailTargetMarker}
                          style={{ left: `${zoomFocus.x}%`, top: `${zoomFocus.y}%` }}
                          aria-hidden="true"
                        />
                      </button>
                    </>
                  )}

                  {inspectorMode === 'tone' && (
                    <div className={styles.toneStageWrap}>
                      <div className={styles.subControlsRow}>
                        <div className={styles.subControlsGroup} role="group" aria-label="Pilih suasana warna">
                          {TONE_PRESETS.map(preset => (
                            <button
                              key={preset.id}
                              type="button"
                              aria-pressed={activeTone === preset.id}
                              className={`${styles.subControlBtn}${
                                activeTone === preset.id ? ` ${styles.subControlBtnActive}` : ''
                              }`}
                              onClick={() => setActiveTone(preset.id)}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>

                        <div className={styles.subControlsGroup} role="group" aria-label="Pilih posisi pemisah warna">
                          {SPLIT_PRESETS.map(pos => (
                            <button
                              key={pos}
                              type="button"
                              aria-pressed={toneSplit === pos}
                              className={`${styles.subControlBtn}${
                                toneSplit === pos ? ` ${styles.subControlBtnActive}` : ''
                              }`}
                              onClick={() => setToneSplit(pos)}
                            >
                              {pos}%
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className={styles.toneStage}>
                        <img
                          src={activeFrameSrc}
                          alt={rawActiveFrame.alt}
                          width={1200}
                          height={800}
                          loading="lazy"
                          onError={() => markFrameFailed(rawActiveFrame.src)}
                        />
                        <img
                          src={activeFrameSrc}
                          alt=""
                          aria-hidden="true"
                          width={1200}
                          height={800}
                          loading="lazy"
                          onError={() => markFrameFailed(rawActiveFrame.src)}
                          style={{
                            filter: activeToneSpec.filter,
                            clipPath: `inset(0 0 0 ${toneSplit}%)`,
                          }}
                        />
                        <span className={styles.toneDivider} style={{ left: `${toneSplit}%` }} aria-hidden="true" />
                        <span className={styles.tonePillLeft}>Asli</span>
                        <span className={styles.tonePillRight}>{activeToneSpec.label}</span>
                      </div>

                      <label className={styles.toneSliderLabel} htmlFor={`tone-split-${service.slug}`}>
                        Geser untuk membandingkan tampilan asli (kiri) dan simulasi {activeToneSpec.label.toLowerCase()} (kanan)
                        <input
                          id={`tone-split-${service.slug}`}
                          type="range"
                          min={0}
                          max={100}
                          value={toneSplit}
                          onChange={event => setToneSplit(Number(event.target.value))}
                        />
                      </label>
                    </div>
                  )}
                </div>

                {serviceFrames.length > 1 && (
                  <div className={styles.contactSheetRow}>
                    <div className={styles.contactSheetHeading}>
                      <span>Lembar Kontak Referensi</span>
                      <span>
                        Frame 0{(frameIndex % serviceFrames.length) + 1} dari 0{serviceFrames.length}
                      </span>
                    </div>
                    <div className={styles.contactSheetStrip} role="group" aria-label="Pilih foto referensi cakupan">
                      {serviceFrames.map((frame, idx) => {
                        const thumbSrc = failedFrameUrls.includes(frame.src) ? FALLBACK_STAGE_IMAGE : frame.src
                        return (
                          <button
                            key={`${frame.src}-${idx}`}
                            type="button"
                            aria-label={`Lihat referensi ${idx + 1}: ${frame.caption}`}
                            aria-pressed={frameIndex % serviceFrames.length === idx}
                            className={`${styles.contactThumbBtn}${
                              frameIndex % serviceFrames.length === idx ? ` ${styles.contactThumbBtnActive}` : ''
                            }`}
                            onClick={() => setFrameIndex(idx)}
                          >
                            <img
                              src={thumbSrc}
                              alt=""
                              width={320}
                              height={200}
                              loading="lazy"
                              onError={() => markFrameFailed(frame.src)}
                            />
                            <span className={styles.contactThumbIndex}>0{idx + 1}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className={styles.stageFooter}>
                  <div className={styles.stageFooterCopy}>
                    <strong>{activeScopeTitle}</strong>
                    <span>
                      {linkedTimelineStep ? `Tahap terkait: ${linkedTimelineStep.title} · ` : ''}
                      {rawActiveFrame.caption}
                    </span>
                  </div>
                  <div className={styles.stageFooterActions}>
                    <button
                      type="button"
                      aria-pressed={Boolean(briefSelections[scopeIndex])}
                      className={`${styles.stagePinBtn}${
                        briefSelections[scopeIndex] ? ` ${styles.stagePinBtnActive}` : ''
                      }`}
                      onClick={() => toggleBriefIndex(scopeIndex)}
                    >
                      {briefSelections[scopeIndex] ? '✓ Masuk brief' : '+ Masukkan ke brief'}
                    </button>
                    <a className={styles.stageGoBrief} href={`#brief-${service.slug}`}>
                      Lanjut ke form brief
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className={styles.flowSection} id={`alur-${service.slug}`} aria-labelledby="service-flow-title">
        <div className={styles.flowContainer} data-scroll-reveal="off">
          <div className={styles.flowHeader}>
            <div>
              <p className={styles.eyebrow}>Alur produksi</p>
              <h2 className={styles.flowTitle} id="service-flow-title">
                Tahap kerja untuk {service.name}.
              </h2>
            </div>

            <p className={styles.flowDesc}>
              Klik setiap simpul alur untuk melihat urutan pengerjaan dari brief hingga serah terima.
            </p>
          </div>

          {timelineLength === 0 ? (
            <div className={styles.flowEmptyBox}>
              Tahapan alur produksi untuk layanan ini belum ditambahkan di CMS.
            </div>
          ) : (
            <div className={styles.flowChartWrap}>
              <div
                className={styles.flowDiagram}
                style={flowDiagramStyle}
                role="group"
                aria-label={`Flowchart tahap produksi ${service.name}`}
                onPointerLeave={() => setHoveredStepIndex(null)}
              >
                <div className={styles.flowHoverTrack} aria-hidden="true">
                  <span className={styles.flowSpineFill} />
                </div>

                {service.timeline.map((step, index) => {
                  const isActive = displayStepIndex === index
                  const isReached = index <= displayStepIndex
                  const nodeStateLabel =
                    hoveredStepIndex === index
                      ? 'Pratinjau tahap'
                      : isActive
                        ? 'Sedang ditinjau'
                        : isReached
                          ? 'Terlewati'
                          : 'Tahap berikut'

                  return (
                    <div
                      className={styles.flowNodeSlot}
                      key={`${step.title}-${index}`}
                      onPointerEnter={() => setHoveredStepIndex(index)}
                    >
                      <span
                        className={`${styles.flowSpineDot}${isReached ? ` ${styles.flowSpineDotReached}` : ''}${
                          isActive ? ` ${styles.flowSpineDotActive}` : ''
                        }`}
                        aria-hidden="true"
                      />

                      <button
                        type="button"
                        aria-pressed={safeStepIndex === index}
                        className={`${styles.flowNodeBtn}${isReached && !isActive ? ` ${styles.flowNodeReached}` : ''}${
                          isActive ? ` ${styles.flowNodeActive}` : ''
                        }`}
                        onFocus={() => setHoveredStepIndex(index)}
                        onBlur={() => setHoveredStepIndex(null)}
                        onClick={() => setStepIndex(index)}
                      >
                        <div className={styles.flowNodeTop}>
                          <span className={styles.flowNodeNum}>0{index + 1}</span>
                          <span className={styles.flowNodeState}>{nodeStateLabel}</span>
                        </div>
                        <strong className={styles.flowNodeTitle}>{step.title}</strong>
                      </button>
                    </div>
                  )
                })}
              </div>

              <article className={styles.flowDetailCard} aria-live="polite">
                <div className={styles.flowDetailMain}>
                  <p className={styles.flowDetailMeta}>
                    Tahap 0{displayStepIndex + 1} dari 0{timelineLength} · {service.name}
                  </p>
                  <h3>{service.timeline[displayStepIndex].title}</h3>
                  <p>{service.timeline[displayStepIndex].description}</p>
                </div>

                <div className={styles.flowDetailSide}>
                  <div className={styles.flowProgressHeader}>
                    <span>Progres alur produksi</span>
                    <span>
                      Tahap 0{displayStepIndex + 1} / 0{timelineLength}
                    </span>
                  </div>
                  <div className={styles.flowProgressTrack} aria-hidden="true">
                    <span
                      className={styles.flowProgressFill}
                      style={{ width: `${((displayStepIndex + 1) / timelineLength) * 100}%` }}
                    />
                  </div>
                  <div className={styles.flowStepButtons}>
                    <button
                      type="button"
                      className={styles.flowStepNavBtn}
                      aria-label="Tahap sebelumnya"
                      onClick={() => setStepIndex(index => (index + timelineLength - 1) % timelineLength)}
                    >
                      ← Sebelumnya
                    </button>
                    <button
                      type="button"
                      className={`${styles.flowStepNavBtn} ${styles.flowStepNavPrimary}`}
                      aria-label="Tahap berikutnya"
                      onClick={() => setStepIndex(index => (index + 1) % timelineLength)}
                    >
                      Berikutnya →
                    </button>
                  </div>
                </div>
              </article>
            </div>
          )}
        </div>
      </section>

      <section
        ref={briefSectionRef}
        className={styles.briefSection}
        id={`brief-${service.slug}`}
        aria-labelledby="service-brief-title"
      >
        <motion.div
          className={styles.briefBackdropAura}
          style={reduceMotion ? undefined : { y: briefBackdropY }}
          aria-hidden="true"
        />

        <div className={styles.briefContainer} data-scroll-reveal="off">
          <motion.div
            className={styles.briefIntro}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className={styles.briefEyebrow}>North Production · Yogyakarta</p>
            <h2 className={styles.briefTitle} id="service-brief-title">
              {service.ctaTitle}
            </h2>
            <p className={styles.briefDesc}>Ceritakan kebutuhan, jadwal, dan tujuan visual Anda kepada tim kami.</p>

            <div className={styles.briefSnapshotCard}>
              <div className={styles.briefSnapshotThumb}>
                <img
                  src={activeFrameSrc}
                  alt=""
                  width={168}
                  height={126}
                  loading="lazy"
                  onError={() => markFrameFailed(rawActiveFrame.src)}
                />
              </div>
              <div className={styles.briefSnapshotCopy}>
                <span className={styles.briefSnapshotTag}>Konteks pilihan · {service.name}</span>
                <strong>
                  {briefOptions.length > 0
                    ? selectedBriefCount > 0
                      ? `${selectedBriefCount} dari ${briefOptions.length} cakupan masuk brief`
                      : 'Belum ada cakupan dipilih'
                    : 'Siap menyusun kebutuhan proyek'}
                </strong>
                <span>
                  {linkedTimelineStep
                    ? `Tahap aktif: ${service.timeline[safeStepIndex]?.title ?? linkedTimelineStep.title}`
                    : rawActiveFrame.caption}
                </span>
              </div>
            </div>

            {pricePath && (
              <Link className={styles.briefPriceLink} href={pricePath}>
                Lihat ruang lingkup harga
              </Link>
            )}
          </motion.div>

          <motion.div
            className={styles.briefPanel}
            style={briefPanelStyle}
            onPointerMove={handleBriefPointerMove}
            initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.briefPanelSpotlight} aria-hidden="true" />

            <div className={styles.briefPanelContent}>
              <div className={styles.briefPanelHeader}>
                <div>
                  <span className={styles.briefPanelKicker}>Lembar Brief Produksi</span>
                  <h3>Pilih kebutuhan Anda</h3>
                </div>

                {briefOptions.length > 0 && (
                  <div className={styles.briefCountPill} aria-live="polite">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={selectedBriefCount}
                        initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: 6 }}
                        transition={{ duration: reduceMotion ? 0 : 0.18 }}
                      >
                        {selectedBriefCount}/{briefOptions.length} dipilih
                      </motion.span>
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {briefOptions.length > 0 ? (
                <div className={styles.briefScopeList} role="group" aria-label={`Kebutuhan proyek ${service.name}`}>
                  {briefOptions.map((option, index) => {
                    const isSelected = Boolean(briefSelections[index])
                    return (
                      <motion.button
                        key={option}
                        type="button"
                        aria-pressed={isSelected}
                        className={`${styles.briefScopeBtn}${isSelected ? ` ${styles.briefScopeBtnSelected}` : ''}`}
                        onClick={() => toggleBriefIndex(index)}
                        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.35,
                          delay: reduceMotion ? 0 : 0.1 + index * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                      >
                        <span className={styles.briefScopeMain}>
                          <span className={styles.briefScopeIndex}>0{index + 1}</span>
                          <span className={styles.briefScopeLabel}>{option}</span>
                        </span>

                        <span className={styles.briefScopeState}>
                          <motion.span
                            key={isSelected ? 'selected' : 'idle'}
                            className={styles.briefScopeStateIcon}
                            initial={reduceMotion ? false : { scale: 0.72, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: reduceMotion ? 0 : 0.18 }}
                            aria-hidden="true"
                          >
                            {isSelected ? '✓' : '+'}
                          </motion.span>
                          <span>{isSelected ? 'Masuk brief' : 'Pilih'}</span>
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              ) : (
                <p className={styles.briefEmptyScopeNote}>
                  Tuliskan kebutuhan produksi Anda di kolom catatan di bawah ini sebelum mengirim pesan.
                </p>
              )}

              <div className={styles.briefNoteGroup}>
                <label className={styles.briefNoteLabel} htmlFor={`brief-note-${service.slug}`}>
                  Catatan jadwal atau jumlah kebutuhan (opsional)
                </label>
                <input
                  id={`brief-note-${service.slug}`}
                  type="text"
                  maxLength={140}
                  value={briefNote}
                  onChange={event => setBriefNote(event.target.value)}
                  placeholder="Contoh: 15 produk, rencana pemotretan bulan depan"
                  className={styles.briefNoteInput}
                />
              </div>

              <div className={styles.briefDispatchBox}>
                <div className={styles.briefDispatchBar}>
                  <span className={styles.briefDispatchTitle}>Draf pesan WhatsApp</span>
                  <button type="button" className={styles.briefCopyBtn} onClick={handleCopyBrief}>
                    {briefCopyStatus === 'copied'
                      ? '✓ Tersalin'
                      : briefCopyStatus === 'error'
                        ? 'Salin manual'
                        : 'Salin draf'}
                  </button>
                </div>

                <div className={styles.briefPreviewViewport} aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={briefMessage}
                      className={styles.briefPreviewMessage}
                      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: reduceMotion ? 0 : 0.18 }}
                    >
                      {briefMessage}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <a className={styles.briefSubmitBtn} href={briefUrl.toString()} target="_blank" rel="noreferrer">
                Kirim brief via WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
