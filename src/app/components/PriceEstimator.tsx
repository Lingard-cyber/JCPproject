'use client'

import { useState } from 'react'
import EditorialRibbon from './EditorialRibbon'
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
  const activeIndex = activePackage ?? (
    selected.some(value => value !== null)
      ? selected.findIndex(value => value === 2) >= 0 ? 2
      : selected.findIndex(value => value === 1) >= 0 ? 1
      : 0
      : 1
  )
  const selectedCount = selected.filter(value => value !== null).length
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

  return (
    <>
      <EditorialRibbon items={category.factors.map(factor => factor.title)} />
      <section className="price-factors-section" id="faktor-estimasi">
        <div className="price-factors-intro">
          <p className="np-section-tag">Ruang lingkup harga</p>
          <h2>Penawaran disusun sesuai kebutuhan produksi.</h2>
          <p>{category.description}</p>
        </div>
        <div className="price-factor-list">
          <p className="np-section-tag">Faktor yang dibahas dalam estimasi</p>
          {category.factors.map((factor, index) => {
            const options = optionsByTag[factor.tag] ?? ['Cakupan dasar', 'Cakupan lengkap', 'Produksi khusus']
            const isOpen = openIndex === index
            return (
              <article className={`price-factor-card${isOpen ? ' is-open' : ''}`} key={factor.title}>
                <span className="factor-timeline-icon" aria-hidden="true"><span className="factor-timeline-mark">0{index + 1}</span></span>
                <div>
                  <button type="button" className="price-factor-toggle" aria-expanded={isOpen} onClick={() => setOpenIndex(isOpen ? -1 : index)}>
                    <span>
                      <span className="price-factor-tag">{factor.tag}</span>
                      <strong>{factor.title}</strong>
                      <span className="price-factor-current">{selected[index] === null ? 'Belum dipilih' : options[selected[index]]}</span>
                    </span>
                    <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <div className="price-factor-options">
                    <p>{factor.description}</p>
                    <div role="group" aria-label={`Pilihan ${factor.title}`}>
                      {options.map((option, optionIndex) => <button
                        type="button"
                        aria-pressed={selected[index] === optionIndex}
                        className={selected[index] === optionIndex ? 'is-selected' : ''}
                        onClick={() => {
                          setSelected(current => current.map((value, currentIndex) => currentIndex === index ? optionIndex : value))
                          setActivePackage(null)
                          setOpenIndex(index < category.factors.length - 1 ? index + 1 : index)
                        }}
                        key={option}
                      >{option}</button>)}
                    </div>
                  </div>}
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <section className="price-packages-section" id="paket-estimasi">
        <div className="price-packages-heading">
          <p className="np-section-tag">Paket acuan estimasi</p>
          <h2>Rancangan format liputan</h2>
          <p>Gunakan pilihan di bawah ini sebagai titik awal. Cakupan akhir dapat disesuaikan bersama tim kami.</p>
        </div>
        <div className="price-package-grid">
          {category.packages.map((item, index) => <article className={`price-package-card${index === activeIndex ? ' is-featured' : ''}`} key={item.tier}>
            <div className="price-package-top"><span>{item.tier}</span><span>{['Cakupan inti', 'Cakupan lengkap', 'Produksi khusus'][index]}</span></div>
            {item.badge && <span className="price-package-badge">{item.badge}</span>}
            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <ul>{item.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
            <button type="button" className="price-package-action" aria-pressed={activeIndex === index} onClick={() => setActivePackage(index)}>
              {item.action}<span aria-hidden="true">↗</span>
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
