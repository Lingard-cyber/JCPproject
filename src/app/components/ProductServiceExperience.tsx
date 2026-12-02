'use client'

import { useState, type CSSProperties, type PointerEvent } from 'react'
import Link from './SiteLink'
import EditorialRibbon from './EditorialRibbon'
import type { ProductionService } from '../layanan/services'
import { whatsappLink } from '../contact'

type ProductServiceExperienceProps = {
  service: ProductionService
  serviceIndex: number
}

type StageStyle = CSSProperties & {
  '--light-x': string
  '--light-y': string
  '--product-color': string
}

const lightingOptions = [
  { id: 'soft', label: 'Softbox' },
  { id: 'drama', label: 'Dramatis' },
  { id: 'brand', label: 'Warna brand' },
] as const

const productColors = [
  { label: 'Ungu', color: '#79518D', highlight: '#B9A0C6' },
  { label: 'Putih', color: '#D9D3DC', highlight: '#F3EDF5' },
  { label: 'Mauve', color: '#9B788F', highlight: '#D1B3C5' },
]

const briefOptions = ['Katalog dan e-commerce', 'Detail dan variasi', 'Materi promosi']

export default function ProductServiceExperience({ service, serviceIndex }: ProductServiceExperienceProps) {
  const [lighting, setLighting] = useState<(typeof lightingOptions)[number]['id']>('soft')
  const [compositionVisible, setCompositionVisible] = useState(false)
  const [scopeIndex, setScopeIndex] = useState(0)
  const [colorIndex, setColorIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [briefSelections, setBriefSelections] = useState([true, false, false])
  const selectedColor = productColors[colorIndex]
  const selectedBrief = briefOptions.filter((_, index) => briefSelections[index])
  const briefMessage = `Halo North Production, saya ingin berdiskusi tentang foto produk${selectedBrief.length ? ` untuk ${selectedBrief.map(item => item.toLowerCase()).join(', ')}` : ''}.`
  const briefUrl = new URL(whatsappLink())
  briefUrl.searchParams.set('text', briefMessage)
  const stageStyle: StageStyle = {
    '--light-x': '38%',
    '--light-y': '28%',
    '--product-color': selectedColor.color,
  }
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--light-x', `${Math.round(((event.clientX - bounds.left) / bounds.width) * 100)}%`)
    event.currentTarget.style.setProperty('--light-y', `${Math.round(((event.clientY - bounds.top) / bounds.height) * 100)}%`)
  }

  return (
    <>
      <section className="product-service-hero">
        <div className="product-service-copy">
          <nav className="service-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/layanan/foto-produk">Layanan</Link><span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
          </nav>
          <p className="np-section-tag">Layanan 0{serviceIndex + 1}</p>
          <h1>Foto<br /><span>Produk</span></h1>
          <p>{service.summary}</p>
          <div className="product-service-actions">
            <a href="#brief-foto-produk" className="np-btn-primary">Diskusikan proyek</a>
            <a href="#alur-foto-produk">Lihat alur kerja</a>
          </div>
        </div>
        <div className="product-stage-wrap">
          <div
            className={`product-stage is-${lighting}`}
            style={stageStyle}
            onPointerMove={handlePointerMove}
            aria-label="Pratinjau ilustratif tata cahaya untuk foto produk"
          >
            <div className="product-stage-light" aria-hidden="true" />
            <div className="product-stage-floor" aria-hidden="true" />
            <div className="product-stage-corners" aria-hidden="true">
              <span /><span /><span /><span />
            </div>
            <div className="product-stage-objects" role="img" aria-label="Ilustrasi produk contoh, bukan foto hasil proyek">
              <span className="product-box" aria-hidden="true" />
              <span className="product-bottle" aria-hidden="true"><span>CONTOH</span></span>
              <span className="product-jar" aria-hidden="true" />
            </div>
            {compositionVisible && <div className="product-composition-grid" aria-hidden="true" />}
            <div className="product-stage-caption">
              <span>Pratinjau tata cahaya</span>
              <span>Gerakkan kursor pada layar besar</span>
            </div>
            <p className="product-stage-disclaimer">Ilustrasi tata set, bukan foto produk klien.</p>
          </div>
          <div className="product-stage-controls">
            <span>Pencahayaan</span>
            <div role="group" aria-label="Pilih pendekatan pencahayaan">
              {lightingOptions.map(option => (
                <button
                  type="button"
                  aria-pressed={lighting === option.id}
                  className={lighting === option.id ? 'is-selected' : ''}
                  onClick={() => setLighting(option.id)}
                  key={option.id}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`product-grid-toggle${compositionVisible ? ' is-selected' : ''}`}
              aria-pressed={compositionVisible}
              onClick={() => setCompositionVisible(value => !value)}
            >
              {compositionVisible ? 'Sembunyikan garis' : 'Garis komposisi'}
            </button>
          </div>
        </div>
      </section>

      <EditorialRibbon items={service.scope} />
      <section className="product-service-scope">
        <div className="product-scope-heading">
          <p className="np-section-tag">Tentang layanan</p>
          <h2>{service.detailTitle}</h2>
          <p>{service.description}</p>
        </div>
        <div className="product-scope-workspace">
          <div className="product-scope-options" role="group" aria-label="Pilih kebutuhan foto produk">
            <h3>Ruang lingkup</h3>
            {service.scope.map((item, index) => (
              <button
                type="button"
                aria-pressed={scopeIndex === index}
                className={scopeIndex === index ? 'is-selected' : ''}
                onClick={() => setScopeIndex(index)}
                key={item}
              >
                <span>0{index + 1}</span><strong>{item}</strong><span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
          <div className={`product-scope-preview is-scope-${scopeIndex}`} aria-live="polite">
            {scopeIndex === 0 && (
              <div className="product-catalog-illustration" role="img" aria-label="Ilustrasi tata letak katalog dengan beberapa produk contoh">
                {['botol', 'jar', 'kotak', 'tube', 'botol-kecil', 'box-kecil'].map(shape => (
                  <span className={`catalog-item ${shape}`} key={shape}><i /></span>
                ))}
                <span className="product-preview-note">Ilustrasi tata letak katalog</span>
              </div>
            )}
            {scopeIndex === 1 && (
              <div className="product-detail-illustration" role="img" aria-label={`Ilustrasi detail produk contoh berwarna ${selectedColor.label.toLowerCase()}`}>
                <div className="product-detail-object"><span /></div>
                <div className="product-color-options" role="group" aria-label="Pilih warna ilustrasi">
                  {productColors.map((color, index) => (
                    <button
                      type="button"
                      aria-label={`Warna ${color.label}`}
                      aria-pressed={colorIndex === index}
                      className={colorIndex === index ? 'is-selected' : ''}
                      style={{ backgroundColor: color.color }}
                      onClick={() => setColorIndex(index)}
                      key={color.label}
                    />
                  ))}
                </div>
                <span className="product-preview-note">Warna hanya mengubah ilustrasi contoh</span>
              </div>
            )}
            {scopeIndex === 2 && (
              <div className="product-promo-illustration" role="img" aria-label="Pratinjau placeholder materi promosi produk">
                <span className="promo-placeholder-title">[AREA JUDUL PROMO]</span>
                <span className="promo-placeholder-action">[AJAKAN BERTINDAK]</span>
                <span className="promo-placeholder-product" aria-hidden="true" />
                <span className="product-preview-note">Pratinjau layout, isi belum ditentukan</span>
              </div>
            )}
          </div>
        </div>
        <p className="product-scope-note">Setiap proyek dibahas berdasarkan tujuan, lokasi, jadwal, dan hasil akhir yang Anda butuhkan.</p>
      </section>

      <section className="product-process-section" id="alur-foto-produk">
        <div className="product-process-heading">
          <p className="np-section-tag">Alur produksi</p>
          <h2>Tahap kerja untuk Foto Produk.</h2>
          <p>Alur ini disesuaikan dengan kebutuhan layanan dan dibahas bersama sebelum produksi dimulai.</p>
        </div>
        <div className="product-process-workspace">
          <div className="product-process-steps" role="group" aria-label="Pilih tahap produksi">
            {service.timeline.map((step, index) => (
              <button
                type="button"
                aria-pressed={stepIndex === index}
                className={stepIndex === index ? 'is-selected' : ''}
                onClick={() => setStepIndex(index)}
                key={step.title}
              >
                <span>0{index + 1}</span><strong>{step.title}</strong>
              </button>
            ))}
          </div>
          <article className="product-process-current" aria-live="polite">
            <p>Tahap 0{stepIndex + 1} dari 0{service.timeline.length}</p>
            <h3>{service.timeline[stepIndex].title}</h3>
            <p>{service.timeline[stepIndex].description}</p>
            <div className="product-process-controls">
              <span aria-hidden="true"><i style={{ width: `${((stepIndex + 1) / service.timeline.length) * 100}%` }} /></span>
              <button type="button" aria-label="Tahap sebelumnya" onClick={() => setStepIndex(index => (index + service.timeline.length - 1) % service.timeline.length)}>←</button>
              <button type="button" aria-label="Tahap berikutnya" onClick={() => setStepIndex(index => (index + 1) % service.timeline.length)}>→</button>
            </div>
          </article>
        </div>
      </section>

      <section className="product-brief-section" id="brief-foto-produk">
        <div className="product-brief-intro">
          <p className="np-section-tag">North Production · Yogyakarta</p>
          <h2>{service.ctaTitle}</h2>
          <p>Ceritakan kebutuhan, jadwal, dan tujuan visual Anda kepada tim kami.</p>
          <Link className="service-text-link" href="/harga/foto-produk">Lihat ruang lingkup harga</Link>
        </div>
        <div className="product-brief-panel">
          <h3>Pilih kebutuhan Anda</h3>
          <div role="group" aria-label="Kebutuhan proyek foto produk">
            {briefOptions.map((option, index) => (
              <button
                type="button"
                aria-pressed={briefSelections[index]}
                className={briefSelections[index] ? 'is-selected' : ''}
                onClick={() => setBriefSelections(current => current.map((value, currentIndex) => currentIndex === index ? !value : value))}
                key={option}
              >
                <span aria-hidden="true">{briefSelections[index] ? '✓' : '+'}</span>{option}
              </button>
            ))}
          </div>
          <p aria-live="polite">{briefMessage}</p>
          <a href={briefUrl.toString()} target="_blank" rel="noreferrer">Mulai diskusi</a>
        </div>
      </section>
    </>
  )
}
