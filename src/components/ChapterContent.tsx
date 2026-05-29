'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { CHAPTERS } from '@/config/chapters'

interface Props {
  chapterIndex: number
  isReady: boolean
}

export default function ChapterContent({ chapterIndex, isReady }: Props) {
  // displayIndex is what's rendered; it lags behind chapterIndex by one animation cycle
  const [displayIndex, setDisplayIndex] = useState(0)
  // triggerEntrance increments every time we want to animate the new content in
  const [triggerEntrance, setTriggerEntrance] = useState(0)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const isAnimating = useRef(false)
  const hasMounted = useRef(false)

  // ── Initial entrance when canvas becomes ready ────────────
  useEffect(() => {
    if (!isReady || hasMounted.current || !wrapperRef.current) return
    hasMounted.current = true
    const els = wrapperRef.current.querySelectorAll('[data-animate]')
    gsap.fromTo(
      els,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.2 }
    )
  }, [isReady])

  // ── Chapter exit → swap content ───────────────────────────
  useEffect(() => {
    if (!hasMounted.current || chapterIndex === displayIndex || isAnimating.current) return
    isAnimating.current = true
    if (!wrapperRef.current) { isAnimating.current = false; return }

    const els = wrapperRef.current.querySelectorAll('[data-animate]')

    gsap.to(els, {
      opacity: 0,
      y: -16,
      duration: 0.25,
      ease: 'power2.in',
      stagger: 0.04,
      onComplete: () => {
        setDisplayIndex(chapterIndex)
        // setTriggerEntrance fires useLayoutEffect after React commits new DOM
        setTriggerEntrance((n) => n + 1)
      },
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterIndex])

  // ── Entrance animation after DOM swap ─────────────────────
  // useLayoutEffect runs synchronously after React commits — DOM is guaranteed fresh
  useLayoutEffect(() => {
    if (triggerEntrance === 0 || !wrapperRef.current) return
    const els = wrapperRef.current.querySelectorAll('[data-animate]')
    gsap.fromTo(
      els,
      { opacity: 0, y: 22 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.07,
        onComplete: () => { isAnimating.current = false },
      }
    )
  }, [triggerEntrance])

  const chapter = CHAPTERS[displayIndex]
  const isDark = chapter.textDark
  const isLast = displayIndex === CHAPTERS.length - 1

  return (
    <div
      className={[
        'absolute z-10 pointer-events-none',
        isLast
          ? 'inset-0 flex flex-col items-center justify-end pb-24 sm:pb-16 px-5 sm:px-10 lg:px-20'
          : 'bottom-24 sm:bottom-16 left-4 sm:left-10 lg:left-16 right-4 sm:right-auto max-w-[640px]',
      ].join(' ')}
    >
      <div
        ref={wrapperRef}
        className={[
          isLast ? 'text-center flex flex-col items-center gap-4 sm:gap-5 max-w-[580px] w-full' : 'flex flex-col gap-3 sm:gap-4',
        ].join(' ')}
      >
        {/* Chapter label */}
        <div
          data-animate
          className={['flex items-center gap-2', isLast ? 'justify-center' : ''].join(' ')}
          style={{ opacity: 0 }}
        >
          <span
            className="w-5 h-[1px] flex-shrink-0"
            style={{ background: chapter.accentColor }}
          />
          <span
            className="text-[0.66rem] font-semibold tracking-[0.22em] uppercase"
            style={{ color: chapter.accentColor }}
          >
            Chapter {String(displayIndex + 1).padStart(2, '0')}
          </span>
        </div>

        {/* Heading */}
        <h2
          data-animate
          className={[
            'chapter-heading',
            isDark ? 'text-white-900' : 'text-white',
          ].join(' ')}
          style={{ opacity: 0 }}
        >
          {chapter.heading.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </h2>

        {/* Description */}
        <p
          data-animate
          className={[
            'text-[0.88rem] sm:text-[1.02rem] leading-[1.7] sm:leading-[1.74] font-light max-w-[500px]',
            isDark ? 'text-white-600' : 'text-white/50',
          ].join(' ')}
          style={{ opacity: 0 }}
        >
          {chapter.description}
        </p>

        {/* CTA — final chapter only */}
        {chapter.cta && (
          <div
            data-animate
            className="pointer-events-auto mt-3"
            style={{ opacity: 0 }}
          >
            <button
              className="cta-btn"
              style={{
                background: chapter.accentColor,
                color: isDark ? '#fff' : '#0a0a0a',
              }}
            >
              {chapter.cta}
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M1 7H13M7 1L13 7L7 13"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
