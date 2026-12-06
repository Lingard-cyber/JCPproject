'use client'

import { useEffect, useRef, useState } from 'react'
import type { PriceCategory } from '../harga/packages'

type PriceEstimatorProps = {
  category: PriceCategory
  whatsAppBase: string
}

const optionsByTag: Record<string, string[]> = {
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

export default function PriceEstimator({ category, whatsAppBase }: PriceEstimatorProps) {
  const [openIndex, setOpenIndex] = useState(0)
  const [selected, setSelected] = useState<(number | null)[]>(category.factors.map(() => null))
  const [activePackage, setActivePackage] = useState<number | null>(null)
  const packageGridRef = useRef<HTMLDivElement>(null)
  const [scrollRevealReady, setScrollRevealReady] = useState(false)
  const [visibleScrollItems, setVisibleScrollItems] = useState<Set<string>>(() => new Set())
  const activeIndex = activePackage ?? (
    selected.some(value => value !== null)
      ? selected.findIndex(value => value === 2) >= 0 ? 2
      : selected.findIndex(value => value === 1) >= 0 ? 1
      : 0
      : 1
  )
  const selectedCount = selected.filter(value => value !== null).length
  const activeFactor = category.factors[openIndex] ?? category.factors[0]
  const activeOptions = optionsByTag[activeFactor.tag] ?? ['Cakupan dasar', 'Cakupan lengkap', 'Produksi khusus']
  const messageLines = [`Halo North Production, saya ingin meminta penawaran untuk ${category.name}.`]
  category.factors.forEach((factor, index) => {
    const optionIndex = selected[index]
    if (optionIndex !== null) {
      const options = optionsByTag[factor.tag] ?? ['Cakupan dasar', 'Cakupan lengkap', 'Produksi khusus']
      messageLines.push(`${factor.tag}: ${options[optionIndex]}`)
    }
  })
  messageLines.push(`Paket acuan: ${category.packages[activeIndex].name}`)
  const quoteLink = `${whatsAppBase}?text=${encodeURIComponent(messageLines.join('\n'))}`
  const resetSelections = () => {
    setOpenIndex(0)
    setSelected(category.factors.map(() => null))
    setActivePackage(null)
  }

  useEffect(() => {
    setOpenIndex(0)
    setSelected(category.factors.map(() => null))
    setActivePackage(null)
  }, [category.slug])

  useEffect(() => {
    const packageGrid = packageGridRef.current
    if (!packageGrid || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const items = [...packageGrid.querySelectorAll<HTMLElement>('[data-scroll-reveal]')]
    if (items.length === 0) return

    const observer = new IntersectionObserver(entries => {
      const visibleKeys = entries
        .filter(entry => entry.isIntersecting)
        .map(entry => (entry.target as HTMLElement).dataset.scrollReveal)
        .filter((key): key is string => key !== undefined)

      if (visibleKeys.length > 0) {
        setVisibleScrollItems(current => {
          const next = new Set(current)
          visibleKeys.forEach(key => next.add(key))
          return next
        })
      }

      entries.filter(entry => entry.isIntersecting).forEach(entry => observer.unobserve(entry.target))
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })

    items.forEach(item => observer.observe(item))
    setScrollRevealReady(true)
    return () => observer.disconnect()
  }, [category.slug, category.packages.length])

  return (
    <>
      <section className="price-factors-section" id="faktor-estimasi">
        <div className="price-factors-intro">
          <p className="np-section-tag">Ruang lingkup harga</p>
          <h2>Penawaran disusun sesuai kebutuhan produksi.</h2>
          <p>{category.description}</p>
        </div>
        <div className="price-estimator-workspace">
          <div className="price-estimator-progress">
            <div>
              <p className="np-section-tag">Faktor yang dibahas dalam estimasi</p>
              <span role="status" aria-live="polite">{selectedCount} dari {category.factors.length} faktor dipilih</span>
            </div>
            <progress aria-label="Progres pilihan faktor" value={selectedCount} max={category.factors.length} />
          </div>
          <div className="price-estimator-builder">
            <ol className="price-estimator-steps" aria-label="Langkah estimasi">
              {category.factors.map((factor, index) => {
                const options = optionsByTag[factor.tag] ?? ['Cakupan dasar', 'Cakupan lengkap', 'Produksi khusus']
                const selectedOption = selected[index]
                return (
                  <li key={factor.title}>
                    <button
                      type="button"
                      aria-current={openIndex === index ? 'step' : undefined}
                      onClick={() => setOpenIndex(index)}
                    >
                      <span className="price-estimator-step-number">0{index + 1}</span>
                      <span className="price-estimator-step-copy">
                        <strong>{factor.title}</strong>
                        <span>{selectedOption !== null ? `Dipilih: ${options[selectedOption]}` : 'Pilih cakupan'}</span>
                      </span>
                      <span className="price-estimator-step-state" aria-hidden="true">{selectedOption !== null ? '✓' : ''}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <article className="price-estimator-detail" aria-labelledby="price-estimator-active-title">
              <div className="price-estimator-detail-heading">
                <span className="price-factor-tag">{activeFactor.tag} · 0{openIndex + 1}</span>
                <h3 id="price-estimator-active-title">{activeFactor.title}</h3>
                <p>{activeFactor.description}</p>
              </div>
              <div className="price-factor-options">
                <div role="group" aria-label={`Pilihan ${activeFactor.title}`}>
                  {activeOptions.map((option, optionIndex) => <button
                    type="button"
                    aria-pressed={selected[openIndex] === optionIndex}
                    className={selected[openIndex] === optionIndex ? 'is-selected' : ''}
                    onClick={() => {
                      setSelected(current => current.map((value, currentIndex) => currentIndex === openIndex ? optionIndex : value))
                      setActivePackage(null)
                    }}
                    key={option}
                  >{option}</button>)}
                </div>
              </div>
              <div className="price-estimator-navigation">
                <button type="button" disabled={openIndex === 0} onClick={() => setOpenIndex(index => index - 1)}>
                  Sebelumnya
                </button>
                {openIndex < category.factors.length - 1
                  ? <button type="button" onClick={() => setOpenIndex(index => index + 1)}>Faktor berikutnya</button>
                  : <a href="#paket-estimasi">Lihat paket acuan</a>}
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="price-packages-section" id="paket-estimasi">
        <div className="price-packages-heading">
          <p className="np-section-tag">Paket acuan estimasi</p>
          <h2>Rancangan format liputan</h2>
          <p>Gunakan pilihan di bawah ini sebagai titik awal. Cakupan akhir dapat disesuaikan bersama tim kami.</p>
        </div>
        <div className={`price-package-grid${scrollRevealReady ? ' is-reveal-ready' : ''}`} ref={packageGridRef}>
          {category.packages.map((item, index) => <article
            className={`price-package-card${index === activeIndex ? ' is-featured' : ''}${visibleScrollItems.has(`package-${category.slug}-${index}`) ? ' is-scroll-visible' : ''}`}
            data-scroll-reveal={`package-${category.slug}-${index}`}
            key={item.tier}
          >
            <div className="price-package-top"><span>{item.tier}</span><span>{['Cakupan inti', 'Cakupan lengkap', 'Produksi khusus'][index]}</span></div>
            <div className="price-package-badge-row">
              {item.badge && <span className="price-package-badge">{item.badge}</span>}
            </div>
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <ul>{item.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
            <button type="button" className="price-package-action" aria-pressed={activeIndex === index} onClick={() => setActivePackage(index)}>
              {item.action}
            </button>
          </article>)}
        </div>
      </section>
      <section className="price-discussion" id="diskusi">
        <div className="price-discussion-frame">
          <div className="price-discussion-copy">
            <p className="np-section-tag">North Production · Yogyakarta</p>
            <h2>Diskusikan kebutuhan produksi Anda.</h2>
            <p>Bagikan jenis proyek, jadwal, dan hasil akhir yang Anda butuhkan. Kami siap membantu merancang estimasinya.</p>
          </div>
          <div className="price-discussion-panel">
            <div className="price-discussion-panel-heading">
              <strong>Ringkasan kebutuhan Anda</strong>
              <span>{selectedCount} dari {category.factors.length} faktor</span>
            </div>
            <p className="price-discussion-message" aria-live="polite">{messageLines.join('\n')}</p>
            <a href={quoteLink} target="_blank" rel="noreferrer">Hubungi kami sekarang</a>
            <button type="button" onClick={resetSelections}>Ulangi pilihan</button>
          </div>
        </div>
      </section>
    </>
  )
}
