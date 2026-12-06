'use client'

import { useState, type CSSProperties, type PointerEvent } from 'react'
import Link from './SiteLink'
import type { ProductionService } from '../layanan/services'
import { whatsappLink } from '../contact'

type ServiceDetailExperienceProps = {
  service: ProductionService
  serviceIndex: number
  whatsappNumber?: string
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
  { label: 'Ungu', color: '#5B3A78', highlight: '#B9AFC4' },
  { label: 'Putih', color: '#FFFFFF', highlight: '#F3EEE6' },
  { label: 'Mauve', color: '#B9AFC4', highlight: '#FFFFFF' },
]

const productBriefOptions = ['Katalog dan e-commerce', 'Detail dan variasi', 'Materi promosi']
const visualOptions = [
  { id: 'natural', label: 'Asli' },
  { id: 'monochrome', label: 'Monokrom' },
  { id: 'contrast', label: 'Kontras' },
] as const
const pricePathsByService: Record<string, string> = {
  'foto-produk': '/harga/foto-produk',
  'foto-video-event': '/harga/dokumentasi-event',
  'company-profile-visual-digital': '/harga/company-profile',
}

export default function ServiceDetailExperience({ service, serviceIndex, whatsappNumber }: ServiceDetailExperienceProps) {
  const isProductService = service.slug === 'foto-produk'
  const briefOptions = isProductService ? productBriefOptions : service.scope
  const titleBreak = service.name.lastIndexOf(' ')
  const titleLead = titleBreak < 0 ? '' : service.name.slice(0, titleBreak)
  const titleAccent = titleBreak < 0 ? service.name : service.name.slice(titleBreak + 1)
  const [lighting, setLighting] = useState<(typeof lightingOptions)[number]['id']>('soft')
  const [visualMode, setVisualMode] = useState<(typeof visualOptions)[number]['id']>('natural')
  const [compositionVisible, setCompositionVisible] = useState(false)
  const [scopeIndex, setScopeIndex] = useState(0)
  const [colorIndex, setColorIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [briefSelections, setBriefSelections] = useState<boolean[]>(() => briefOptions.map((_, index) => index === 0))
  const selectedColor = productColors[colorIndex]
  const selectedBrief = briefOptions.filter((_, index) => briefSelections[index])
  const briefMessage = `Halo North Production, saya ingin berdiskusi tentang ${service.name.toLowerCase()}${selectedBrief.length ? ` untuk ${selectedBrief.map(item => item.toLowerCase()).join(', ')}` : ''}.`
  const briefUrl = new URL(whatsappLink(undefined, whatsappNumber))
  briefUrl.searchParams.set('text', briefMessage)
  const pricePath = pricePathsByService[service.slug]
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
            <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/#layanan">Layanan</Link><span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
          </nav>
          <p className="np-section-tag">Layanan 0{serviceIndex + 1}</p>
          <h1 className={service.name.length > 20 ? 'is-long-title' : undefined}>
            {isProductService ? <>Foto<br /><span>Produk</span></> : <>{titleLead} <span>{titleAccent}</span></>}
          </h1>
          <p>{service.summary}</p>
          <div className="product-service-actions">
            <a href={`#brief-${service.slug}`} className="np-btn-primary">Diskusikan proyek</a>
            <a href={`#alur-${service.slug}`}>Lihat alur kerja</a>
          </div>
        </div>
        <div className="product-stage-wrap">
          {isProductService ? (
            <>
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
            </>
          ) : (
            <>
              <div className={`service-photo-stage is-${visualMode}`}>
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  width={1400}
                  height={1400}
                  fetchPriority="high"
                />
                {compositionVisible && <div className="product-composition-grid" aria-hidden="true" />}
                <div className="service-photo-stage-caption">
                  <span>{service.eyebrow}</span>
                  <span>Pratinjau visual</span>
                </div>
              </div>
              <div className="product-stage-controls">
                <span>Tampilan</span>
                <div role="group" aria-label={`Pilih tampilan pratinjau ${service.name}`}>
                  {visualOptions.map(option => (
                    <button
                      type="button"
                      aria-pressed={visualMode === option.id}
                      className={visualMode === option.id ? 'is-selected' : ''}
                      onClick={() => setVisualMode(option.id)}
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
            </>
          )}
        </div>
      </section>

      <section className="product-service-scope">
        <div className="product-scope-heading">
          <p className="np-section-tag">Tentang layanan</p>
          <h2>{service.detailTitle}</h2>
          <p>{service.description}</p>
        </div>
        <div className="product-scope-workspace">
          <div className="product-scope-options" role="group" aria-label={`Pilih ruang lingkup ${service.name}`}>
            <div className="product-scope-options-heading">
              <h3>Ruang lingkup</h3>
              <span aria-live="polite">Pilihan 0{scopeIndex + 1} dari 0{service.scope.length}</span>
            </div>
            {service.scope.map((item, index) => (
              <button
                type="button"
                aria-pressed={scopeIndex === index}
                className={scopeIndex === index ? 'is-selected' : ''}
                onClick={() => setScopeIndex(index)}
                key={item}
              >
                <span>0{index + 1}</span><strong>{item}</strong>
              </button>
            ))}
          </div>
          <div className={`product-scope-preview is-scope-${scopeIndex}`} aria-live="polite">
            {isProductService && scopeIndex === 0 && (
              <div className="product-catalog-illustration" role="img" aria-label="Ilustrasi tata letak katalog dengan beberapa produk contoh">
                {['botol', 'jar', 'kotak', 'tube', 'botol-kecil', 'box-kecil'].map(shape => (
                  <span className={`catalog-item ${shape}`} key={shape}><i /></span>
                ))}
                <span className="product-preview-note">Ilustrasi tata letak katalog</span>
              </div>
            )}
            {isProductService && scopeIndex === 1 && (
              <div className="product-detail-illustration" role="group" aria-label={`Ilustrasi detail produk contoh berwarna ${selectedColor.label.toLowerCase()}`}>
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
            {isProductService && scopeIndex === 2 && (
              <div className="product-promo-illustration" role="img" aria-label="Pratinjau placeholder materi promosi produk">
                <span className="promo-placeholder-title">[AREA JUDUL PROMO]</span>
                <span className="promo-placeholder-action">[AJAKAN BERTINDAK]</span>
                <span className="promo-placeholder-product" aria-hidden="true" />
                <span className="product-preview-note">Pratinjau layout, isi belum ditentukan</span>
              </div>
            )}
            {!isProductService && (
              <div className="service-scope-focus">
                <img src={service.image} alt={service.imageAlt} width={1400} height={1400} loading="lazy" />
                <div>
                  <span>Ruang lingkup 0{scopeIndex + 1}</span>
                  <strong>{service.scope[scopeIndex]}</strong>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="product-scope-note">Setiap proyek dibahas berdasarkan tujuan, lokasi, jadwal, dan hasil akhir yang Anda butuhkan.</p>
      </section>

      <section className="product-process-section" id={`alur-${service.slug}`}>
        <div className="product-process-heading">
          <p className="np-section-tag">Alur produksi</p>
          <h2>Tahap kerja untuk {service.name}.</h2>
          <p>Alur ini disesuaikan dengan kebutuhan layanan dan dibahas bersama sebelum produksi dimulai.</p>
        </div>
        <div className="product-process-workspace">
          <div className="product-process-steps" role="group" aria-label={`Pilih tahap produksi ${service.name}`}>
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

      <section className="product-brief-section" id={`brief-${service.slug}`}>
        <div className="product-brief-intro">
          <p className="np-section-tag">North Production · Yogyakarta</p>
          <h2>{service.ctaTitle}</h2>
          <p>Ceritakan kebutuhan, jadwal, dan tujuan visual Anda kepada tim kami.</p>
          {pricePath && <Link className="service-text-link" href={pricePath}>Lihat ruang lingkup harga</Link>}
        </div>
        <div className="product-brief-panel">
          <h3>Pilih kebutuhan Anda</h3>
          <div role="group" aria-label={`Kebutuhan proyek ${service.name}`}>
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
