'use client'

import { useState } from 'react'

type EditorialRibbonProps = {
  items: string[]
}

export default function EditorialRibbon({ items }: EditorialRibbonProps) {
  const [isPaused, setIsPaused] = useState(false)

  const renderGroup = (isDuplicate = false) => (
    <div className="editorial-ribbon-group" aria-hidden={isDuplicate || undefined}>
      {items.map((item, index) => (
        <span
          key={item}
          onPointerEnter={() => setIsPaused(true)}
          onPointerLeave={() => setIsPaused(false)}
        >
          {item}
          {index < items.length - 1 && <span className="editorial-ribbon-divider" aria-hidden="true">/</span>}
        </span>
      ))}
    </div>
  )

  return (
    <section
      className="editorial-ribbon-frame"
      aria-label="Fokus produksi. Arahkan kursor ke kata atau fokuskan area ini untuk menjeda teks berjalan."
      tabIndex={0}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="editorial-ribbon">
        <div className="editorial-ribbon-viewport">
          <div className={`editorial-ribbon-track${isPaused ? ' is-paused' : ''}`}>
            {renderGroup()}
            {renderGroup(true)}
          </div>
        </div>
      </div>
    </section>
  )
}
