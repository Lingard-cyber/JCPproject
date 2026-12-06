'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { CloseIcon } from './AdminIcons'

type EditorDrawerProps = {
  isOpen: boolean
  codeLabel: string
  title: string
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
  hasPrev?: boolean
  hasNext?: boolean
  children: ReactNode
}

export default function EditorDrawer({
  isOpen,
  codeLabel,
  title,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  children,
}: EditorDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    closeBtnRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="np-adm-drawer-backdrop"
      role="presentation"
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside
        className="np-adm-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="np-adm-drawer-title"
      >
        <div className="np-adm-drawer-head">
          <div>
            <p className="np-admin-section-code">{codeLabel}</p>
            <h2 id="np-adm-drawer-title">{title}</h2>
          </div>
          <div className="np-admin-row-actions">
            {(onPrev || onNext) && (
              <>
                <button
                  type="button"
                  className="np-admin-btn-icon"
                  disabled={!hasPrev}
                  aria-label="Item sebelumnya"
                  onClick={onPrev}
                >
                  Prev
                </button>
                <button
                  type="button"
                  className="np-admin-btn-icon"
                  disabled={!hasNext}
                  aria-label="Item berikutnya"
                  onClick={onNext}
                >
                  Next
                </button>
              </>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              className="np-admin-btn-secondary"
              onClick={onClose}
            >
              <CloseIcon />
              <span>Selesai</span>
            </button>
          </div>
        </div>

        <div className="np-adm-drawer-body">{children}</div>
      </aside>
    </div>
  )
}
