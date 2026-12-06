'use client'

import { useState } from 'react'
import { whatsappLink } from '../contact'

const productionFormats = ['Foto', 'Video', 'Foto + video'] as const

type PortfolioProjectPickerProps = {
  sampleLabel: string
  whatsappNumber?: string
}

export default function PortfolioProjectPicker({ sampleLabel, whatsappNumber }: PortfolioProjectPickerProps) {
  const [selectedFormat, setSelectedFormat] = useState<(typeof productionFormats)[number]>('Foto + video')
  const message = `Halo, saya ingin berdiskusi tentang ${selectedFormat.toLowerCase()} untuk ${sampleLabel}.`

  return (
    <div className="portfolio-project-picker" id="portfolio-project-picker">
      <div className="portfolio-project-picker-heading">
        <p className="np-section-tag">Pilih format produksi</p>
        <h3>Apa yang ingin Anda produksi?</h3>
        <p>Pilihan ini akan disertakan dalam pesan saat Anda menghubungi tim kami.</p>
      </div>
      <div className="portfolio-project-format-options" role="group" aria-label="Pilih format produksi">
        {productionFormats.map((format, index) => {
          const isSelected = selectedFormat === format
          return (
            <button
              type="button"
              key={format}
              aria-pressed={isSelected}
              onClick={() => setSelectedFormat(format)}
            >
              <span className="portfolio-project-format-index" aria-hidden="true">0{index + 1}</span>
              <strong>{format}</strong>
              <span className="portfolio-project-format-state">{isSelected ? 'Dipilih' : 'Pilih'}</span>
            </button>
          )
        })}
      </div>
      <p className="portfolio-project-selection" aria-live="polite">
        Pesan Anda: <strong>{selectedFormat}</strong> · {sampleLabel}
      </p>
      <a className="np-btn-primary" href={whatsappLink(message, whatsappNumber)} target="_blank" rel="noreferrer">
        Lanjut ke WhatsApp
      </a>
    </div>
  )
}
