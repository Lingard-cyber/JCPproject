'use client'

import { useState } from 'react'
import Link from './SiteLink'
import type { WorkSample } from '../contoh-foto-video/samples'

type PortfolioApproachProps = {
  sample: WorkSample
}

export default function PortfolioApproach({ sample }: PortfolioApproachProps) {
  const [openIndex, setOpenIndex] = useState(sample.details.length > 1 ? 1 : 0)
  const [ratio, setRatio] = useState<'portrait' | 'square'>('portrait')

  return (
    <section className="portfolio-approach-section" id="pendekatan-visual">
      <div className="portfolio-approach-intro">
        <p className="np-section-tag">Pendekatan visual</p>
        <h2>Setiap karya mengikuti tujuan dan karakter brand.</h2>
        <p>{sample.context}</p>
        <Link href="/layanan/foto-produk" className="service-text-link">Lihat alur layanan produksi <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="portfolio-detail-list">
        <p className="np-section-tag">Elemen yang dapat disesuaikan</p>
        {sample.details.map((detail, index) => {
          const isOpen = openIndex === index
          const panelId = `portfolio-detail-panel-${index}`
          const showRatioPreview = sample.slug === 'portrait-editorial' && index === 1

          return (
            <article className={`portfolio-detail-card${isOpen ? ' is-open' : ''}`} key={detail.title}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span>0{index + 1}</span>
                <strong>{detail.title}</strong>
                <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="portfolio-detail-panel" id={panelId}>
                  <p>{detail.description}</p>
                  <ul>{detail.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
                  {showRatioPreview && (
                    <div className="portfolio-ratio-preview">
                      <div className={`portfolio-ratio-image${ratio === 'square' ? ' is-square' : ''}`}>
                        <img src={sample.src} alt="Pratinjau crop foto portrait" width={736} height={920} loading="lazy" />
                      </div>
                      <div className="portfolio-ratio-controls" role="group" aria-label="Pilih rasio potongan foto">
                        <span>Pratinjau rasio</span>
                        <button type="button" aria-pressed={ratio === 'portrait'} onClick={() => setRatio('portrait')}>4:5</button>
                        <button type="button" aria-pressed={ratio === 'square'} onClick={() => setRatio('square')}>1:1</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
