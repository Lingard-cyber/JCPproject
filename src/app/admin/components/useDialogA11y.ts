import { useEffect, useRef, type RefObject } from 'react'

const dialogStack: symbol[] = []
let previousBodyOverflow = ''

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

type UseDialogA11yOptions = {
  isOpen: boolean
  containerRef: RefObject<HTMLElement | null>
  initialFocusRef?: RefObject<HTMLElement | null>
  restoreFocusRef?: RefObject<HTMLElement | null>
  onClose: () => void
}

export function useDialogA11y({
  isOpen,
  containerRef,
  initialFocusRef,
  restoreFocusRef,
  onClose,
}: UseDialogA11yOptions) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!isOpen) return

    const dialogId = Symbol('dialog')
    const priorFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (dialogStack.length === 0) {
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    dialogStack.push(dialogId)

    const frame = window.requestAnimationFrame(() => {
      if (dialogStack[dialogStack.length - 1] !== dialogId) return
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus()
        return
      }
      const container = containerRef.current
      if (!container) return
      const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
      firstFocusable?.focus()
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (dialogStack[dialogStack.length - 1] !== dialogId) return

      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return
      const container = containerRef.current
      if (!container) return

      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(el => el.offsetParent !== null || el === document.activeElement)

      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (active === first || !container.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', handleKeyDown)

      const stackIdx = dialogStack.lastIndexOf(dialogId)
      if (stackIdx !== -1) {
        dialogStack.splice(stackIdx, 1)
      }
      if (dialogStack.length === 0) {
        document.body.style.overflow = previousBodyOverflow
      }

      const targetToRestore = restoreFocusRef?.current ?? priorFocused
      if (targetToRestore && targetToRestore.isConnected) {
        targetToRestore.focus()
      }
    }
  }, [isOpen, containerRef, initialFocusRef, restoreFocusRef])
}
