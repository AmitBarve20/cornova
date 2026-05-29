'use client'

import { useEffect, useRef } from 'react'
import { CHAPTERS } from '@/config/chapters'

interface Props {
  scrollProgressRef: React.MutableRefObject<number>
  chapterIndex: number
}

export default function ScrollProgressBar({ scrollProgressRef, chapterIndex }: Props) {
  const barRef = useRef<HTMLDivElement>(null)
  const chapterDotsRef = useRef<(HTMLDivElement | null)[]>([])
  const rafId = useRef<number>()

  // RAF loop updates the bar directly — zero React re-renders
  useEffect(() => {
    const update = () => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${scrollProgressRef.current})`
      }
      rafId.current = requestAnimationFrame(update)
    }
    rafId.current = requestAnimationFrame(update)
    return () => { if (rafId.current) cancelAnimationFrame(rafId.current) }
  }, [scrollProgressRef])

  // Highlight active chapter dot
  useEffect(() => {
    chapterDotsRef.current.forEach((dot, i) => {
      if (!dot) return
      dot.style.opacity = i === chapterIndex ? '1' : '0.3'
      dot.style.transform = i === chapterIndex ? 'scale(1.5)' : 'scale(1)'
    })
  }, [chapterIndex])

  const isLight = CHAPTERS[chapterIndex]?.textDark

  return (
    <>
      {/* Top progress bar */}
      <div
        className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
        style={{ height: '2px', background: 'rgba(255,255,255,0.08)' }}
      >
        <div
          ref={barRef}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'var(--c-accent)',
            transformOrigin: 'left center',
            transform: 'scaleX(0)',
            transition: 'none',
          }}
        />
      </div>

      {/* Right-side chapter dots — hidden on small screens */}
      <div className="hidden sm:flex fixed right-7 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 pointer-events-none">
        {CHAPTERS.map((ch, i) => (
          <div
            key={ch.id}
            ref={(el) => { chapterDotsRef.current[i] = el }}
            style={{
              width: '4px',
              height: '4px',
              borderRadius: '9999px',
              background: isLight ? '#2D7A0A' : 'rgba(255,255,255,0.7)',
              opacity: i === 0 ? 1 : 0.3,
              transform: i === 0 ? 'scale(1.5)' : 'scale(1)',
              transition: 'opacity 0.4s ease, transform 0.4s ease',
            }}
          />
        ))}
      </div>
    </>
  )
}
