'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import CanvasAnimation from './CanvasAnimation'
import ParticleCanvas from './ParticleCanvas'
import ChapterContent from './ChapterContent'
import ScrollProgressBar from './ScrollProgressBar'
import { CHAPTERS, getChapterIndex, type Chapter } from '@/config/chapters'

gsap.registerPlugin(ScrollTrigger)

// ── Color helpers ──────────────────────────────────────────
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ]
}

export default function HeroExperience() {
  const containerRef   = useRef<HTMLDivElement>(null)
  const bgRef          = useRef<HTMLDivElement>(null)
  const scrollHintRef  = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef(0)

  const [chapterIndex, setChapterIndex] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const currentChapterRef = useRef(0)

  // ── Smooth background interpolation (RAF, no React re-renders) ────
  const bgAnimRef    = useRef<number>()
  const targetBgRef  = useRef<Chapter>(CHAPTERS[0])
  const curBg = useRef({
    fromR: 1,  fromG: 3,  fromB: 6,
    midR:  3,  midG:  12, midB:  26,
    glowR: 6,  glowG: 20, glowB:  40,
  })

  const animateBg = useCallback(() => {
    const t  = targetBgRef.current
    const c  = curBg.current
    const sp = 0.035 // interpolation speed per frame

    const [fR, fG, fB] = hexToRgb(t.bgFrom)
    const [mR, mG, mB] = hexToRgb(t.bgMid)
    const [gR, gG, gB] = hexToRgb(t.bgGlow)

    c.fromR = lerp(c.fromR, fR, sp); c.fromG = lerp(c.fromG, fG, sp); c.fromB = lerp(c.fromB, fB, sp)
    c.midR  = lerp(c.midR,  mR, sp); c.midG  = lerp(c.midG,  mG, sp); c.midB  = lerp(c.midB,  mB, sp)
    c.glowR = lerp(c.glowR, gR, sp); c.glowG = lerp(c.glowG, gG, sp); c.glowB = lerp(c.glowB, gB, sp)

    if (bgRef.current) {
      const from = `rgb(${~~c.fromR},${~~c.fromG},${~~c.fromB})`
      const mid  = `rgb(${~~c.midR},${~~c.midG},${~~c.midB})`
      const glow = `rgb(${~~c.glowR},${~~c.glowG},${~~c.glowB})`
      bgRef.current.style.background =
        `radial-gradient(ellipse 85% 75% at 50% 42%, ${glow} 0%, ${mid} 45%, ${from} 100%)`
    }

    bgAnimRef.current = requestAnimationFrame(animateBg)
  }, [])

  // ── Lenis + ScrollTrigger ────────────────────────────────────────
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let lenis: any = null
    let st: ScrollTrigger | null = null
    let mounted = true

    const init = async () => {
      const { default: Lenis } = await import('@studio-freight/lenis')
      if (!mounted) return

      lenis = new Lenis({
        duration: 1.4,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
      })

      lenis.on('scroll', ScrollTrigger.update)

      const tick = (time: number) => lenis?.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      // Store tick reference for cleanup
      ;(lenis as any).__tick = tick

      st = ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate(self) {
          scrollProgressRef.current = self.progress

          const next = getChapterIndex(self.progress)
          if (next !== currentChapterRef.current) {
            currentChapterRef.current = next
            targetBgRef.current = CHAPTERS[next]
            setChapterIndex(next)

            if (next > 0 && scrollHintRef.current) {
              gsap.to(scrollHintRef.current, { opacity: 0, duration: 0.5, ease: 'power2.out' })
            }
          }
        },
      })
    }

    init()
    bgAnimRef.current = requestAnimationFrame(animateBg)

    return () => {
      mounted = false
      if ((lenis as any)?.__tick) gsap.ticker.remove((lenis as any).__tick)
      st?.kill()
      lenis?.destroy()
      if (bgAnimRef.current) cancelAnimationFrame(bgAnimRef.current)
    }
  }, [animateBg])

  const handleCanvasReady = useCallback(() => setIsReady(true), [])

  return (
    <section
      ref={containerRef}
      className="relative"
      style={{ height: '600vh' }}
      aria-label="Corn story experience"
    >
      {/* ── Sticky viewport ─────────────────────────────────── */}
      <div className="sticky top-0 h-screen overflow-hidden">

        {/* Loading veil */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-50 pointer-events-none flex flex-col items-center justify-center gap-5"
          style={{
            background: '#010306',
            opacity: isReady ? 0 : 1,
            transition: 'opacity 0.8s cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <span className="text-white/35 text-[0.65rem] tracking-[0.32em] uppercase font-medium">
            Loading experience
          </span>
          <div className="relative w-32 h-[1px] overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: 'var(--c-accent)',
                animation: 'loading-fill 2s cubic-bezier(0.4,0,0.2,1) forwards',
              }}
            />
          </div>
        </div>

        {/* Layer 0 — Animated background gradient */}
        <div
          ref={bgRef}
          aria-hidden="true"
          className="absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 75% at 50% 42%, #061428 0%, #030C1A 45%, #010306 100%)',
          }}
        />

        {/* Layer 1 — Atmospheric particles */}
        <ParticleCanvas />

        {/* Layer 2 — Corn image sequence canvas */}
        <CanvasAnimation scrollProgressRef={scrollProgressRef} onReady={handleCanvasReady} />

        {/* Layer 3 — Edge vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[3] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 95% 85% at 50% 50%, transparent 15%, rgba(0,0,0,0.5) 100%)',
          }}
        />

        {/* Layer 4 — Bottom content gradient */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 z-[4] pointer-events-none"
          style={{
            height: '52%',
            background:
              'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.3) 45%, transparent 100%)',
          }}
        />

        {/* Layer 5 — Chapter content */}
        <ChapterContent chapterIndex={chapterIndex} isReady={isReady} />

        {/* Layer 6 — Scroll progress & dots */}
        <ScrollProgressBar scrollProgressRef={scrollProgressRef} chapterIndex={chapterIndex} />

        {/* Scroll hint */}
        <div
          ref={scrollHintRef}
          aria-hidden="true"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none"
          style={{
            opacity: isReady ? 1 : 0,
            transition: 'opacity 1s cubic-bezier(0.4,0,0.2,1) 0.5s',
          }}
        >
          <span className="text-white/25 text-[0.62rem] tracking-[0.32em] uppercase font-medium">
            Scroll
          </span>
          <div className="relative w-[1px] h-12 overflow-hidden">
            <div className="scroll-line absolute inset-0 bg-gradient-to-b from-white/35 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  )
}
