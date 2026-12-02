'use client'

import { useState } from 'react'
import Link from './SiteLink'
import { useTimelineProgress } from './useTimelineProgress'
import type { WorkSample } from '../contoh-foto-video/samples'

type PortfolioApproachProps = {
  sample: WorkSample
}

export default function PortfolioApproach({ sample }: PortfolioApproachProps) {
  const initialOpenIndex = sample.details.length > 1 ? 1 : 0
  const [openIndex, setOpenIndex] = useState(initialOpenIndex)
  const [ratio, setRatio] = useState<'portrait' | 'square'>('portrait')
  const timeline = useTimelineProgress(sample.details.length, initialOpenIndex)

  return (
    <section className="portfolio-approach-section" id="pendekatan-visual">
      <div className="portfolio-approach-intro">
        <p className="np-section-tag">Pendekatan visual</p>
        <h2>Setiap karya mengikuti tujuan dan karakter brand.</h2>
        <p>{sample.context}</p>
        <Link href="/layanan/foto-produk" className="service-text-link">Lihat alur layanan produksi</Link>
      </div>
      <div className="portfolio-detail-list" ref={timeline.listRef} style={timeline.style}>
        <p className="np-section-tag">Elemen yang dapat disesuaikan</p>
        {sample.details.map((detail, index) => {
          const isOpen = openIndex === index
          const panelId = `portfolio-detail-panel-${index}`
          const showRatioPreview = sample.slug === 'portrait-editorial' && index === 1

          return (
            <article
              className={`portfolio-detail-card${isOpen ? ' is-open' : ''}${timeline.activeIndex === index ? ' is-active' : ''}`}
              data-timeline-index={index}
              key={detail.title}
              onPointerEnter={() => timeline.setHoverIndex(index)}
              onPointerLeave={() => timeline.setHoverIndex(null)}
              onFocusCapture={() => timeline.setActiveIndex(index)}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => {
                  setOpenIndex(isOpen ? -1 : index)
                  timeline.setActiveIndex(index)
                }}
              >
                <span data-timeline-marker>0{index + 1}</span>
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
