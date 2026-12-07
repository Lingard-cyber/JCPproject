'use client'

import { useRef, type KeyboardEvent } from 'react'

export type AdminTabOption<T extends string> = {
  id: T
  label: string
  badge?: string | number
}

type AdminTabsProps<T extends string> = {
  idPrefix: string
  ariaLabel: string
  tabs: AdminTabOption<T>[]
  activeTab: T
  onChange: (nextTab: T) => void
}

export default function AdminTabs<T extends string>({
  idPrefix,
  ariaLabel,
  tabs,
  activeTab,
  onChange,
}: AdminTabsProps<T>) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1
    }

    if (nextIndex === null) return
    event.preventDefault()
    const targetTab = tabs[nextIndex]
    if (!targetTab) return
    onChange(targetTab.id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <div className="np-adm-tabs" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            ref={el => {
              tabRefs.current[index] = el
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            className={`np-adm-tab${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(tab.id)}
            onKeyDown={event => handleKeyDown(event, index)}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && <span className="np-adm-tab-badge">{tab.badge}</span>}
          </button>
        )
      })}
    </div>
  )
}
