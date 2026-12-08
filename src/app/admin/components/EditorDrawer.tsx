'use client'

import { useRef, type ReactNode } from 'react'
import { AlertIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './AdminIcons'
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
  onValidate?: () => boolean
  validationMessage?: string | null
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
  onValidate,
  validationMessage = null,
  children,
}: EditorDrawerProps) {
  const drawerRef = useRef<HTMLElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  function focusFirstInvalid() {
    window.requestAnimationFrame(() => {
      const invalidField = drawerRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"]',
      )
      invalidField?.focus()
    })
  }

  function handleAttemptClose() {
    if (onValidate && !onValidate()) {
      focusFirstInvalid()
      return
    }
    onClose()
  }

  function handleNavigate(navigate?: () => void) {
    if (!navigate) return
    if (onValidate && !onValidate()) {
      focusFirstInvalid()
      return
    }
    navigate()
  }

  useDialogA11y({
    isOpen,
    containerRef: drawerRef,
    initialFocusRef: closeBtnRef,
    onClose: handleAttemptClose,
  })

  if (!isOpen) return null

  return (
    <div
      className="np-adm-drawer-backdrop"
      role="presentation"
      onClick={event => {
        if (event.target === event.currentTarget) handleAttemptClose()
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
                  onClick={() => handleNavigate(onPrev)}
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  className="np-admin-btn-icon"
                  disabled={!hasNext}
                  aria-label="Item berikutnya"
                  title="Item berikutnya"
                  onClick={() => handleNavigate(onNext)}
                >
                  <ChevronRightIcon />
                </button>
              </div>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              className="np-admin-btn-secondary"
              onClick={handleAttemptClose}
            >
              <CloseIcon />
              <span>Selesai</span>
            </button>
          </div>
        </div>

        <div className="np-adm-drawer-body">
          {validationMessage && (
            <div className="np-admin-alert" role="alert">
              <AlertIcon />
              <span>{validationMessage}</span>
            </div>
          )}
          {children}
        </div>
      </aside>
    </div>
  )
}
