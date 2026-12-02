'use client'

import { useEffect } from 'react'

const textElementSelector = 'h1,h2,h3,h4,h5,h6,p,li,button,a,strong,em,span,small,dt,dd,label'
const textBlockSelector = 'h1,h2,h3,h4,h5,h6,p,li'

export default function ScrollTextReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observedElements = new WeakSet<HTMLElement>()
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        revealObserver.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' })

    const observeText = (root: HTMLElement) => {
      const candidates = Array.from(root.querySelectorAll<HTMLElement>(textElementSelector))
      const excludedWrappers = new Set(candidates.filter(element =>
        (element.tagName === 'A' || element.tagName === 'BUTTON') &&
        element.querySelector(textBlockSelector),
      ))

      candidates.forEach(element => {
        if (
          observedElements.has(element) ||
          !element.textContent?.trim() ||
          element.closest('.np-nav, [aria-hidden="true"], [data-scroll-reveal]') ||
          excludedWrappers.has(element) ||
          hasAnimatedAncestor(element)
        ) return

        let ancestor = element.parentElement?.closest<HTMLElement>(textElementSelector) ?? null
        while (ancestor && excludedWrappers.has(ancestor)) {
          ancestor = ancestor.parentElement?.closest<HTMLElement>(textElementSelector) ?? null
        }
        if (ancestor) return

        observedElements.add(element)
        element.classList.add('np-reveal')
        revealObserver.observe(element)
      })
    }

    const hasAnimatedAncestor = (element: HTMLElement) => {
      let current: HTMLElement | null = element
      while (current && current !== document.body) {
        if (current.style.opacity !== '' || current.style.transform !== '') return true
        current = current.parentElement
      }
      return false
    }

    const pendingRoots = new Set<HTMLElement>()
    let scanFrame = 0
    const scheduleRoot = (root: HTMLElement) => {
      pendingRoots.add(root)
      if (scanFrame !== 0) return
      scanFrame = window.requestAnimationFrame(() => {
        scanFrame = 0
        pendingRoots.forEach(pendingRoot => {
          if (pendingRoot.isConnected) observeText(pendingRoot)
        })
        pendingRoots.clear()
      })
    }

    const findContentRoot = (element: HTMLElement) => {
      if (element.matches('main, footer')) return element
      return element.closest<HTMLElement>('main, footer') ?? element.querySelector<HTMLElement>('main, footer')
    }

    document.querySelectorAll<HTMLElement>('main, footer').forEach(scheduleRoot)
    const mutationObserver = new MutationObserver(records => {
      records.forEach(record => {
        record.addedNodes.forEach(node => {
          if (!(node instanceof HTMLElement)) return
          const root = findContentRoot(node)
          if (root) scheduleRoot(root)
        })
      })
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    return () => {
      if (scanFrame !== 0) window.cancelAnimationFrame(scanFrame)
      mutationObserver.disconnect()
      revealObserver.disconnect()
    }
  }, [])

  return null
}
