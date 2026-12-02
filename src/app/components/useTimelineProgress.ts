'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

type TimelineProgressStyle = CSSProperties & {
  '--timeline-progress': number
}

export function useTimelineProgress(itemCount: number, initialIndex: number) {
  const listRef = useRef<HTMLDivElement>(null)
  const [scrollIndex, setScrollIndex] = useState(initialIndex)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)
  const activeIndex = hoverIndex ?? scrollIndex
  const safeCount = Math.max(0, itemCount)
  const boundedIndex = safeCount > 0
    ? Math.min(Math.max(activeIndex, 0), safeCount - 1)
    : 0
  const style: TimelineProgressStyle = {
    '--timeline-progress': safeCount > 0 ? (boundedIndex + 1) / safeCount : 0,
  }

  useEffect(() => {
    const list = listRef.current
    if (!list || itemCount === 0) return

    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-timeline-index]'))
    if (items.length === 0) return

    let frame = 0
    const updateActiveIndex = () => {
      const viewportCenter = window.innerHeight / 2
      let nextIndex = 0
      let closestDistance = Number.POSITIVE_INFINITY

      items.forEach((item, index) => {
        const marker = item.querySelector<HTMLElement>('[data-timeline-marker]') ?? item
        const bounds = marker.getBoundingClientRect()
        const distance = Math.abs(bounds.top + bounds.height / 2 - viewportCenter)
        if (distance < closestDistance) {
          closestDistance = distance
          nextIndex = index
        }
      })

      setScrollIndex(current => current === nextIndex ? current : nextIndex)
    }
    const handleScroll = () => {
      setHoverIndex(null)
      if (frame !== 0) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        updateActiveIndex()
      })
    }

    updateActiveIndex()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [itemCount])

  return {
    activeIndex,
    listRef,
    setActiveIndex: setScrollIndex,
    setHoverIndex,
    style,
  }
}
