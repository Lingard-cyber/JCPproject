'use client'

import { useState } from 'react'

type SampleViewerProps = {
  src: string
  alt: string
  label: string
}

const grades = [
  { label: 'Monokrom', filter: 'grayscale(1) contrast(1.12)' },
  { label: 'Hangat', filter: 'sepia(.35) saturate(1.2) contrast(1.04)' },
  { label: 'Dingin', filter: 'sepia(.2) hue-rotate(175deg) saturate(.92) contrast(1.07)' },
]

export default function SampleViewer({ src, alt, label }: SampleViewerProps) {
  const [grade, setGrade] = useState(0)
  const [split, setSplit] = useState(50)

  return (
    <div className="sample-viewer">
      <div className="service-detail-image sample-grade-image">
        <img src={src} alt={alt} width={736} height={920} fetchPriority="high" />
        <img
          className="sample-grade-overlay"
          src={src}
          alt=""
          aria-hidden="true"
          width={736}
          height={920}
          style={{ filter: grades[grade].filter, clipPath: `inset(0 0 0 ${split}%)` }}
        />
        <span className="sample-grade-divider" aria-hidden="true" style={{ left: `${split}%` }} />
        <span>{label}</span>
      </div>
      <label className="sample-grade-range">
        Geser untuk membandingkan foto asli (kiri) dan simulasi warna (kanan)
        <input
          type="range"
          min="0"
          max="100"
          value={split}
          aria-label="Geser posisi perbandingan foto asli dan simulasi warna"
          onChange={event => setSplit(Number(event.target.value))}
        />
      </label>
      <div className="sample-grade-controls" role="group" aria-label="Pilihan suasana warna">
        {grades.map((item, index) => (
          <button
            type="button"
            aria-pressed={grade === index}
            className={grade === index ? 'is-selected' : ''}
            onClick={() => setGrade(index)}
            key={item.label}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
