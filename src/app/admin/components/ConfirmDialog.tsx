'use client'

import { useRef } from 'react'
import { useDialogA11y } from './useDialogA11y'

type ConfirmDialogProps = {
  isOpen: boolean
  title: string
  message: string
  confirmLabel: string
  isDestructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  isDestructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  useDialogA11y({
    isOpen,
    containerRef: dialogRef,
    initialFocusRef: cancelRef,
    onClose: onCancel,
  })

  if (!isOpen) return null

  return (
    <div
      className="np-admin-backdrop"
      role="presentation"
      onClick={event => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        ref={dialogRef}
        className="np-admin-dialog is-compact"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
      >
        <div className="np-admin-dialog-head">
          <h2 id="confirm-dialog-title">{title}</h2>
        </div>
        <div className="np-admin-dialog-body">
          <p id="confirm-dialog-desc" className="np-admin-dialog-desc">
            {message}
          </p>
        </div>
        <div className="np-admin-dialog-foot">
          <button ref={cancelRef} type="button" className="np-admin-btn-secondary" onClick={onCancel}>
            Batal
          </button>
          <button
            type="button"
            className={isDestructive ? 'np-admin-btn-danger' : 'np-admin-btn-primary'}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
