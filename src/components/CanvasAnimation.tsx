'use client'

import { useEffect, useRef } from 'react'
import { TOTAL_FRAMES, getFramePath } from '@/config/chapters'

interface Props {
  scrollProgressRef: React.MutableRefObject<number>
  onReady?: () => void
}

const INITIAL_BATCH = 32 // load first ~1/6 of frames immediately
const DPR_CAP = 2

export default function CanvasAnimation({ scrollProgressRef, onReady }: Props) {
  const canvasRef     = useRef<HTMLCanvasElement>(null)
  const images        = useRef<(HTMLImageElement | null)[]>(Array(TOTAL_FRAMES).fill(null))
  const rafId         = useRef<number>()
  const lastFrame     = useRef(-1)
  const loadedCount   = useRef(0)
  const readyFired    = useRef(false)
  const onReadyRef    = useRef(onReady)

  // keep the callback ref fresh without triggering effect re-runs
  useEffect(() => { onReadyRef.current = onReady }, [onReady])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP)

    // ── Resize ─────────────────────────────────────────────────
    let cssW = window.innerWidth
    let cssH = window.innerHeight

    const applySize = () => {
      cssW = window.innerWidth
      cssH = window.innerHeight
      canvas.width  = cssW * dpr
      canvas.height = cssH * dpr
      canvas.style.width  = `${cssW}px`
      canvas.style.height = `${cssH}px`
      ctx.scale(dpr, dpr)
      lastFrame.current = -1 // force redraw after resize
    }

    applySize()
    window.addEventListener('resize', applySize, { passive: true })

    // ── Image preload ───────────────────────────────────────────
    const loadImage = (index: number) => {
      const img = new Image()
      img.onload = () => {
        images.current[index] = img
        loadedCount.current++
        if (!readyFired.current && loadedCount.current >= 10) {
          readyFired.current = true
          onReadyRef.current?.()
        }
      }
      img.src = getFramePath(index)
    }

    // First batch — urgent (covers entire first chapter)
    for (let i = 0; i < Math.min(INITIAL_BATCH, TOTAL_FRAMES); i++) loadImage(i)

    // Rest — deferred so initial frames paint first
    const defer = window.setTimeout(() => {
      for (let i = INITIAL_BATCH; i < TOTAL_FRAMES; i++) loadImage(i)
    }, 120)

    // ── Render loop ─────────────────────────────────────────────
    const render = () => {
      const progress = scrollProgressRef.current
      const target = Math.min(~~(progress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1)

      if (target !== lastFrame.current) {
        // Prefer exact frame; fall back to nearest loaded frame below
        let img = images.current[target]
        if (!img) {
          for (let i = target - 1; i >= 0; i--) {
            if (images.current[i]) { img = images.current[i]; break }
          }
        }

        if (img) {
          ctx.clearRect(0, 0, cssW, cssH)

          const nw = img.naturalWidth
          const nh = img.naturalHeight
          if (nw && nh) {
            // Cover mode: fill the viewport by whichever axis needs the larger scale,
            // then center the other axis. On portrait mobile this prevents the image
            // from becoming a thin letterboxed strip (landscape frames on tall screens).
            const scaleW = cssW / nw
            const scaleH = cssH / nh
            const scale  = Math.max(scaleW, scaleH)
            const dw = nw * scale
            const dh = nh * scale
            const dx = (cssW - dw) / 2
            const dy = (cssH - dh) / 2

            ctx.drawImage(img, dx, dy, dw, dh)
            lastFrame.current = target
          }
        }
      }

      rafId.current = requestAnimationFrame(render)
    }

    rafId.current = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', applySize)
      window.clearTimeout(defer)
      if (rafId.current) cancelAnimationFrame(rafId.current)
    }
  }, [scrollProgressRef]) // scrollProgressRef is stable (a ref object)

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 2,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  )
}
