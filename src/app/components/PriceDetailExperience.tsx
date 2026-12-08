'use client'

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import Link from './SiteLink'
import ServicePageBackdrop from './ServicePageBackdrop'
import type { PriceCategory } from '../harga/packages'
import { whatsappLink } from '../contact'
import styles from './PriceDetailExperience.module.css'

type PriceDetailExperienceProps = {
  category: PriceCategory
  categoryIndex: number
  allCategories: PriceCategory[]
  whatsappNumber?: string
}

const OPTIONS_BY_TAG: Record<string, string[]> = {
  'Waktu produksi': ['Rangkaian ringkas', 'Beberapa sesi', 'Jadwal panjang'],
  Personel: ['Fotografer atau videografer', 'Foto dan video', 'Multi-kamera'],
  Lokasi: ['Satu lokasi', 'Beberapa area', 'Perlu perjalanan'],
  'Hasil akhir': ['Dokumentasi foto', 'Highlight video', 'Foto dan video highlight'],
  'Volume produk': ['Satu lini produk', 'Beberapa SKU', 'Katalog lengkap'],
  Konsep: ['Satu setup', 'Setup studio bergaya', 'Lifestyle dan kampanye'],
  'Tim & properti': ['Produk saja', 'Styling sederhana', 'Talent dan properti'],
  'Pra-produksi': ['Riset dasar', 'Naskah dan wawancara', 'Konsep visual lengkap'],
  Produksi: ['Satu lokasi', 'Beberapa lokasi', 'Produksi multi-hari'],
  Deliverables: ['Video utama', 'Video utama dan versi pendek', 'Versi lengkap lintas kanal'],
  Tambahan: ['Foto pendukung', 'Versi bahasa', 'Paket aset lengkap'],
}

const DEFAULT_OPTIONS = ['Cakupan dasar', 'Cakupan lengkap', 'Produksi khusus']
const TIER_SCOPE_LABELS = ['Cakupan inti', 'Cakupan lengkap', 'Produksi khusus']

function splitHeadingAccent(title: string) {
  const trimmed = title.trim()
  const spaceIndex = trimmed.lastIndexOf(' ')
  if (spaceIndex <= 0) {
    return { lead: '', accent: trimmed }
  }
  return {
    lead: trimmed.slice(0, spaceIndex),
    accent: trimmed.slice(spaceIndex + 1),
  }
}

export default function PriceDetailExperience({
  category,
  categoryIndex,
  allCategories,
  whatsappNumber,
}: PriceDetailExperienceProps) {
  const [openIndex, setOpenIndex] = useState(0)
  const [selected, setSelected] = useState<(number | null)[]>(() => category.factors.map(() => null))
  const [activePackage, setActivePackage] = useState<number | null>(null)
  const [projectNote, setProjectNote] = useState('')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [heroSpot, setHeroSpot] = useState<{ x: number; y: number }>({ x: 80, y: 20 })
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
    setOpenIndex(0)
    setSelected(category.factors.map(() => null))
    setActivePackage(null)
    setProjectNote('')
    setCopyStatus('idle')
  }, [category.slug, category.factors.length])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const factorsCount = category.factors.length
  const packagesCount = category.packages.length
  const safeOpenIndex = factorsCount > 0 ? Math.min(openIndex, factorsCount - 1) : 0
  const activeFactor = factorsCount > 0 ? category.factors[safeOpenIndex] : null
  const activeOptions = activeFactor
    ? (OPTIONS_BY_TAG[activeFactor.tag] ?? DEFAULT_OPTIONS)
    : DEFAULT_OPTIONS

  const recommendedIndex = selected.some(value => value !== null)
    ? selected.includes(2)
      ? 2
      : selected.includes(1)
        ? 1
        : 0
    : packagesCount > 1
      ? 1
      : 0

  const activePackageIndex =
    packagesCount > 0 ? Math.min(activePackage ?? recommendedIndex, packagesCount - 1) : 0
  const activePackageItem = packagesCount > 0 ? category.packages[activePackageIndex] : null
  const selectedCount = selected.filter(value => value !== null).length

  const cleanNote = projectNote.trim().replace(/\.+$/, '')
  const messageLines = [`Halo North Production, saya ingin meminta penawaran untuk ${category.name}.`]
  category.factors.forEach((factor, index) => {
    const optionIndex = selected[index]
    if (optionIndex !== null && optionIndex !== undefined) {
      const options = OPTIONS_BY_TAG[factor.tag] ?? DEFAULT_OPTIONS
      const optionLabel = options[optionIndex]
      if (optionLabel) {
        messageLines.push(`${factor.tag}: ${optionLabel}`)
      }
    }
  })
  if (activePackageItem) {
    messageLines.push(`Paket acuan: ${activePackageItem.name} (${activePackageItem.tier})`)
  }
  if (cleanNote) {
    messageLines.push(`Catatan: ${cleanNote}`)
  }

  const quoteMessage = messageLines.join('\n')
  const quoteUrl = new URL(whatsappLink(undefined, whatsappNumber))
  quoteUrl.searchParams.set('text', quoteMessage)

  const { lead: titleLead, accent: titleAccent } = splitHeadingAccent(category.name)

  const resetSelections = () => {
    setOpenIndex(0)
    setSelected(category.factors.map(() => null))
    setActivePackage(null)
    setProjectNote('')
  }

  const handleSpotMove =
    (setter: (spot: { x: number; y: number }) => void) => (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== 'mouse' || reduceMotion) return
      const bounds = event.currentTarget.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      const x = Math.min(96, Math.max(4, Math.round(((event.clientX - bounds.left) / bounds.width) * 100)))
      const y = Math.min(96, Math.max(4, Math.round(((event.clientY - bounds.top) / bounds.height) * 100)))
      setter({ x, y })
    }

  const handleCopyQuote = async () => {
    const scheduleReset = () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2400)
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(quoteMessage)
        setCopyStatus('copied')
        scheduleReset()
        return
      }
    } catch {
      // Fallback below if Clipboard API is blocked.
    }

    try {
      const textarea = document.createElement('textarea')
      textarea.value = quoteMessage
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      const copied = document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopyStatus(copied ? 'copied' : 'error')
      scheduleReset()
    } catch {
      setCopyStatus('error')
      scheduleReset()
    }
  }

  const heroPanelStyle = {
    '--spot-x': `${heroSpot.x}%`,
    '--spot-y': `${heroSpot.y}%`,
  } as CSSProperties

  const briefPanelStyle = {
    '--spot-x': `${briefSpot.x}%`,
    '--spot-y': `${briefSpot.y}%`,
  } as CSSProperties

  return (
    <>
      <section className={styles.heroSection} id="hero-harga" aria-labelledby="price-hero-title">
        <div className={styles.backdropLayer} aria-hidden="true">
          <ServicePageBackdrop className={styles.backdropCanvas} />
          <div className={styles.backdropScrim} />
        </div>

        <div className={styles.heroContainer} data-scroll-reveal="off">
          <div className={styles.heroTopBar}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <a href="#katalog-harga">Daftar Harga</a>
              <span aria-hidden="true">/</span>
              <span className={styles.breadcrumbCurrent} aria-current="page">
                {category.name}
              </span>
            </nav>

            {allCategories.length > 1 && (
              <nav className={styles.categorySwitcher} aria-label="Pilih kategori harga foto dan video">
                {allCategories.map((item, idx) => {
                  const isCurrent = item.slug === category.slug
                  return (
                    <Link
                      key={item.slug}
                      href={`/harga/${item.slug}`}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`${styles.switcherLink}${isCurrent ? ` ${styles.switcherLinkActive}` : ''}`}
                    >
                      <span>0{idx + 1}</span>
                      <span>{item.name.replace(/^Harga\s+/i, '')}</span>
                    </Link>
                  )
                })}
              </nav>
            )}
          </div>

          <div className={styles.heroGrid}>
            <motion.div
              className={styles.heroEditorial}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className={styles.eyebrow}>
                Daftar Harga · 0{categoryIndex + 1} · {category.eyebrow}
              </p>

              <h1 id="price-hero-title" className={styles.heroTitle}>
                {titleLead ? (
                  <>
                    {titleLead} <span className={styles.heroTitleAccent}>{titleAccent}</span>
                  </>
                ) : (
                  category.name
                )}
              </h1>

              <p className={styles.heroSummary}>{category.summary}</p>

              <div className={styles.heroActions}>
                <a href="#paket-estimasi" className={styles.btnPrimary}>
                  Lihat pilihan paket
                </a>
                <a href="#faktor-estimasi" className={styles.btnSecondary}>
                  Susun estimasi biaya
                </a>
              </div>

              {category.facts.length > 0 && (
                <dl className={styles.heroSpecs} aria-label="Ringkasan struktur produksi">
                  {category.facts.map(fact => (
                    <div className={styles.heroSpecItem} key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </motion.div>

            <motion.div
              className={styles.heroRatePanel}
              style={heroPanelStyle}
              onPointerMove={handleSpotMove(setHeroSpot)}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.panelSpotlight} aria-hidden="true" />
              <div className={styles.heroRateContent}>
                <div className={styles.heroRateHeader}>
                  <div>
                    <span className={styles.panelKicker}>Struktur Penawaran</span>
                    <h2>Cakupan yang tersedia</h2>
                  </div>
                  <span className={styles.tierCountBadge}>{packagesCount} Tier</span>
                </div>

                {packagesCount > 0 ? (
                  <div className={styles.heroTierList} role="group" aria-label={`Pilih tier acuan ${category.name}`}>
                    {category.packages.map((pkg, idx) => {
                      const isActive = idx === activePackageIndex
                      return (
                        <button
                          key={pkg.tier}
                          type="button"
                          aria-pressed={isActive}
                          className={`${styles.heroTierBtn}${isActive ? ` ${styles.heroTierBtnActive}` : ''}`}
                          onClick={() => setActivePackage(idx)}
                        >
                          <div className={styles.heroTierTop}>
                            <span className={styles.heroTierCode}>{pkg.tier}</span>
                            {pkg.badge && <span className={styles.heroTierBadge}>{pkg.badge}</span>}
                          </div>
                          <strong>{pkg.name}</strong>
                          <p>{pkg.description}</p>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <p className={styles.emptyDarkBox}>
                    Daftar paket untuk kategori ini belum ditambahkan di CMS.
                  </p>
                )}

                <div className={styles.heroRateFooter}>
                  <span>Penawaran mengikuti {factorsCount} faktor produksi</span>
                  <a href="#diskusi">Buka ringkasan brief</a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className={styles.packagesSection} id="paket-estimasi" aria-labelledby="price-packages-title">
        <div className={styles.packagesContainer} data-scroll-reveal="off">
          <motion.div
            className={styles.packagesHeader}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <p className={styles.lightEyebrow}>Paket acuan estimasi</p>
              <h2 className={styles.packagesTitle} id="price-packages-title">
                Rancangan format untuk {category.name.replace(/^Harga\s+/i, '')}.
              </h2>
            </div>

            <div className={styles.packagesHeaderSide}>
              <p className={styles.packagesDesc}>{category.description}</p>
              {activePackageItem && (
                <div className={styles.activePackagePill} aria-live="polite">
                  <span>Paket acuan dipilih:</span>
                  <strong>
                    {activePackageItem.name} ({activePackageItem.tier})
                  </strong>
                </div>
              )}
            </div>
          </motion.div>

          {packagesCount === 0 ? (
            <div className={styles.emptyLightBox}>
              <h3>Belum ada paket harga yang ditambahkan</h3>
              <p>Silakan lanjutkan ke bagian diskusi untuk membahas kebutuhan produksi secara langsung.</p>
            </div>
          ) : (
            <div className={styles.packageGrid}>
              {category.packages.map((item, index) => {
                const isSelected = index === activePackageIndex
                const tierScope = TIER_SCOPE_LABELS[index] ?? 'Cakupan fleksibel'

                return (
                  <motion.article
                    key={item.tier}
                    className={`${styles.packageCard}${isSelected ? ` ${styles.packageCardSelected}` : ''}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.45,
                      delay: reduceMotion ? 0 : index * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <div className={styles.packageCardTop}>
                      <span className={styles.packageTierLabel}>{item.tier}</span>
                      <span className={styles.packageScopeLabel}>{tierScope}</span>
                    </div>

                    {item.badge && <span className={styles.packageBadge}>{item.badge}</span>}

                    <h3>{item.name}</h3>
                    <p className={styles.packageDesc}>{item.description}</p>

                    <ul className={styles.packageFeatureList}>
                      {item.features.map(feature => (
                        <li key={feature}>
                          <span className={styles.packageCheck} aria-hidden="true">
                            ✓
                          </span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      aria-pressed={isSelected}
                      className={`${styles.packageActionBtn}${isSelected ? ` ${styles.packageActionBtnSelected}` : ''}`}
                      onClick={() => setActivePackage(index)}
                    >
                      <span>{isSelected ? '✓ Dipilih sebagai acuan' : item.action}</span>
                    </button>
                  </motion.article>
                )
              })}
            </div>
          )}

          {allCategories.length > 0 && (
            <div className={styles.catalogBand} id="katalog-harga" aria-labelledby="all-price-catalog-title">
              <div className={styles.catalogHeader}>
                <div>
                  <p className={styles.lightEyebrow}>Katalog layanan foto &amp; video</p>
                  <h3 id="all-price-catalog-title">Pilihan kategori harga yang tersedia</h3>
                </div>
                <p className={styles.catalogSubtitle}>
                  Buka kategori lain untuk melihat rancangan paket dan faktor estimasi sesuai jenis produksi Anda.
                </p>
              </div>

              <div className={styles.catalogGrid}>
                {allCategories.map((item, idx) => {
                  const isCurrent = item.slug === category.slug
                  return (
                    <Link
                      key={item.slug}
                      href={`/harga/${item.slug}`}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`${styles.catalogCard}${isCurrent ? ` ${styles.catalogCardActive}` : ''}`}
                    >
                      <div className={styles.catalogCardTop}>
                        <span className={styles.catalogNum}>0{idx + 1}</span>
                        <span className={styles.catalogStatus}>
                          {isCurrent ? 'Sedang dibuka' : `${item.packages.length} tier tersedia`}
                        </span>
                      </div>
                      <strong>{item.name}</strong>
                      <span className={styles.catalogEyebrow}>{item.eyebrow}</span>
                      <p>{item.summary}</p>
                      <span className={styles.catalogLinkLabel}>
                        {isCurrent ? 'Anda berada di halaman ini' : 'Lihat daftar paket'}
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className={styles.factorsSection} id="faktor-estimasi" aria-labelledby="price-factors-title">
        <div className={styles.factorsContainer} data-scroll-reveal="off">
          <div className={styles.factorsHeader}>
            <div>
              <p className={styles.eyebrow}>Simulasi kebutuhan biaya</p>
              <h2 className={styles.factorsTitle} id="price-factors-title">
                Penawaran disusun sesuai kebutuhan produksi.
              </h2>
            </div>

            <div className={styles.factorsProgressCard}>
              <div className={styles.factorsProgressRow}>
                <span>Faktor yang dibahas</span>
                <span role="status" aria-live="polite">
                  {selectedCount} dari {factorsCount} faktor dipilih
                </span>
              </div>
              <div className={styles.factorsProgressTrack} aria-hidden="true">
                <span
                  className={styles.factorsProgressFill}
                  style={{
                    width: `${factorsCount > 0 ? (selectedCount / factorsCount) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {factorsCount === 0 || !activeFactor ? (
            <div className={styles.emptyDarkBox}>
              Faktor penentu biaya untuk kategori ini belum ditambahkan di CMS.
            </div>
          ) : (
            <div className={styles.estimatorWorkbench}>
              <ol className={styles.factorStepList} aria-label="Faktor penentu estimasi">
                {category.factors.map((factor, index) => {
                  const options = OPTIONS_BY_TAG[factor.tag] ?? DEFAULT_OPTIONS
                  const chosenIdx = selected[index]
                  const chosenText = chosenIdx !== null && chosenIdx !== undefined ? options[chosenIdx] : null
                  const isOpen = safeOpenIndex === index

                  return (
                    <li key={factor.title}>
                      <button
                        type="button"
                        aria-current={isOpen ? 'step' : undefined}
                        className={`${styles.factorStepBtn}${isOpen ? ` ${styles.factorStepBtnOpen}` : ''}${
                          chosenText ? ` ${styles.factorStepBtnDone}` : ''
                        }`}
                        onClick={() => setOpenIndex(index)}
                      >
                        <span className={styles.factorStepNum}>0{index + 1}</span>
                        <span className={styles.factorStepCopy}>
                          <strong>{factor.title}</strong>
                          <span>{chosenText ? `Dipilih: ${chosenText}` : `${factor.tag} · Belum dipilih`}</span>
                        </span>
                        <span className={styles.factorStepCheck} aria-hidden="true">
                          {chosenText ? '✓' : '·'}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>

              <article className={styles.factorStageCard} aria-labelledby="price-estimator-active-title">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeFactor.title}
                    className={styles.factorStageBody}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  >
                    <div className={styles.factorStageHeading}>
                      <span className={styles.panelKicker}>
                        {activeFactor.tag} · Faktor 0{safeOpenIndex + 1} dari 0{factorsCount}
                      </span>
                      <h3 id="price-estimator-active-title">{activeFactor.title}</h3>
                      <p>{activeFactor.description}</p>
                    </div>

                    <div className={styles.factorOptionGroup} role="group" aria-label={`Pilihan ${activeFactor.title}`}>
                      {activeOptions.map((option, optionIndex) => {
                        const isChosen = selected[safeOpenIndex] === optionIndex
                        return (
                          <motion.button
                            key={option}
                            type="button"
                            aria-pressed={isChosen}
                            className={`${styles.factorOptionBtn}${isChosen ? ` ${styles.factorOptionBtnActive}` : ''}`}
                            onClick={() => {
                              setSelected(current =>
                                current.map((value, idx) => (idx === safeOpenIndex ? optionIndex : value)),
                              )
                              setActivePackage(null)
                            }}
                            whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                          >
                            <span className={styles.factorOptionMark} aria-hidden="true">
                              {isChosen ? '✓' : '+'}
                            </span>
                            <span>{option}</span>
                          </motion.button>
                        )
                      })}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className={styles.factorStageFooter}>
                  <button
                    type="button"
                    className={styles.factorNavBtn}
                    disabled={safeOpenIndex === 0}
                    onClick={() => setOpenIndex(current => Math.max(0, current - 1))}
                  >
                    ← Sebelumnya
                  </button>

                  {safeOpenIndex < factorsCount - 1 ? (
                    <button
                      type="button"
                      className={`${styles.factorNavBtn} ${styles.factorNavPrimary}`}
                      onClick={() => setOpenIndex(current => Math.min(factorsCount - 1, current + 1))}
                    >
                      Faktor berikutnya →
                    </button>
                  ) : (
                    <a href="#diskusi" className={`${styles.factorNavBtn} ${styles.factorNavPrimary}`}>
                      Lihat ringkasan brief
                    </a>
                  )}
                </div>
              </article>
            </div>
          )}
        </div>
      </section>

      <section
        ref={briefSectionRef}
        className={styles.discussionSection}
        id="diskusi"
        aria-labelledby="price-discussion-title"
      >
        <motion.div
          className={styles.briefBackdropAura}
          style={reduceMotion ? undefined : { y: briefBackdropY }}
          aria-hidden="true"
        />

        <div className={styles.discussionContainer} data-scroll-reveal="off">
          <motion.div
            className={styles.discussionIntro}
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className={styles.lightEyebrow}>North Production · Yogyakarta</p>
            <h2 className={styles.discussionTitle} id="price-discussion-title">
              Diskusikan kebutuhan produksi Anda.
            </h2>
            <p className={styles.discussionDesc}>
              Bagikan jenis proyek, jadwal, dan hasil akhir yang Anda butuhkan. Kami siap membantu merancang
              estimasinya.
            </p>

            <div className={styles.discussionSummaryCard}>
              <span className={styles.lightEyebrow}>Acuan aktif · {category.name}</span>
              <strong>
                {activePackageItem ? `${activePackageItem.name} (${activePackageItem.tier})` : category.name}
              </strong>
              <span>
                {selectedCount} dari {factorsCount} faktor penentu telah disesuaikan
              </span>
              <button type="button" className={styles.resetBtn} onClick={resetSelections}>
                Ulangi semua pilihan
              </button>
            </div>
          </motion.div>

          <motion.div
            className={styles.discussionPanel}
            style={briefPanelStyle}
            onPointerMove={handleSpotMove(setBriefSpot)}
            initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.panelSpotlight} aria-hidden="true" />
            <div className={styles.discussionPanelContent}>
              <div className={styles.discussionPanelHeader}>
                <div>
                  <span className={styles.panelKicker}>Ringkasan Penawaran</span>
                  <h3>Siap dikirim ke tim kami</h3>
                </div>
                <span className={styles.tierCountBadge}>
                  {selectedCount}/{factorsCount} faktor
                </span>
              </div>

              <div className={styles.briefNoteGroup}>
                <label className={styles.briefNoteLabel} htmlFor={`price-note-${category.slug}`}>
                  Catatan tanggal, lokasi, atau target hasil (opsional)
                </label>
                <input
                  id={`price-note-${category.slug}`}
                  type="text"
                  maxLength={140}
                  value={projectNote}
                  onChange={event => setProjectNote(event.target.value)}
                  placeholder="Contoh: acara tanggal 20 Mei di Yogyakarta"
                  className={styles.briefNoteInput}
                />
              </div>

              <div className={styles.dispatchBox}>
                <div className={styles.dispatchBar}>
                  <span className={styles.panelKicker}>Draf pesan WhatsApp</span>
                  <button type="button" className={styles.copyBtn} onClick={handleCopyQuote}>
                    {copyStatus === 'copied'
                      ? '✓ Tersalin'
                      : copyStatus === 'error'
                        ? 'Salin manual'
                        : 'Salin draf'}
                  </button>
                </div>

                <div className={styles.previewViewport} aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={quoteMessage}
                      className={styles.previewMessage}
                      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: reduceMotion ? 0 : 0.18 }}
                    >
                      {quoteMessage}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <a className={styles.submitBtn} href={quoteUrl.toString()} target="_blank" rel="noreferrer">
                Minta penawaran via WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
