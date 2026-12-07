'use client'

import { useRef, type ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './AdminIcons'
import { useDialogA11y } from './useDialogA11y'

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
  const drawerRef = useRef<HTMLElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  useDialogA11y({
    isOpen,
    containerRef: drawerRef,
    initialFocusRef: closeBtnRef,
    onClose,
  })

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
        ref={drawerRef}
        className="np-adm-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="np-adm-drawer-title"
      >
        <div className="np-adm-drawer-head">
          <div className="np-adm-drawer-title-group">
            <p className="np-admin-section-code">{codeLabel}</p>
            <h2 id="np-adm-drawer-title">{title}</h2>
          </div>
          <div className="np-admin-row-actions">
            {(onPrev || onNext) && (
              <div className="np-adm-drawer-pager" role="group" aria-label="Pindah antar item">
                <button
                  type="button"
                  className="np-admin-btn-icon"
                  disabled={!hasPrev}
                  aria-label="Item sebelumnya"
                  title="Item sebelumnya"
                  onClick={onPrev}
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  className="np-admin-btn-icon"
                  disabled={!hasNext}
                  aria-label="Item berikutnya"
                  title="Item berikutnya"
                  onClick={onNext}
                >
                  <ChevronRightIcon />
                </button>
              </div>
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
