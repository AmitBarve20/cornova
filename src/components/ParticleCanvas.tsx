'use client'

import { useEffect, useRef } from 'react'

// ── Types ──────────────────────────────────────────────────────────────
type ShapeType = 'silk' | 'pollen' | 'husk' | 'fiber'

interface Particle {
  x: number
  y: number
  baseVx: number           // natural horizontal drift (px/frame)
  baseVy: number           // natural vertical drift (px/frame, negative = up)
  displaceX: number        // spring velocity from mouse push
  displaceY: number
  size: number
  baseOpacity: number
  opacity: number
  rotation: number
  rotSpeed: number
  shape: ShapeType
  layer: 0 | 1 | 2
  wobble: number           // phase for sinusoidal horizontal drift
  wobbleSpeed: number
  wobbleAmp: number
  ar: number               // aspect ratio for elongated shapes
  ci: number               // PALETTE color index
}

// ── Config ─────────────────────────────────────────────────────────────
const DPR_CAP        = 1.5
const MOUSE_R        = 150
const MOUSE_R_SQ     = MOUSE_R * MOUSE_R
const MOUSE_FORCE    = 0.052    // per-frame velocity impulse at dist=0
const SPRING_DAMP    = 0.88     // displacement velocity decay per frame
const SCROLL_DAMP    = 0.91     // scroll velocity decay per frame
const SCROLL_MULT    = 0.0025   // wheel deltaY → velocity scale

// Per-layer: [bg=0, mid=1, fg=2]
const LAYER = [
  { minSz: 0.5, maxSz: 1.3, minOp: 0.040, maxOp: 0.085, minSp: 0.075, maxSp: 0.155, mForce: 0.28 },
  { minSz: 1.0, maxSz: 2.3, minOp: 0.065, maxOp: 0.130, minSp: 0.150, maxSp: 0.285, mForce: 0.65 },
  { minSz: 1.9, maxSz: 4.0, minOp: 0.095, maxOp: 0.200, minSp: 0.265, maxSp: 0.455, mForce: 1.00 },
] as const

// Nature-inspired organic colors  [r, g, b]
const PALETTE: readonly [number, number, number][] = [
  [255, 255, 255],   // pure white
  [245, 250, 240],   // warm white
  [255, 248, 220],   // corn cream
  [220, 245, 200],   // pollen green
  [240, 236, 210],   // warm straw
  [230, 240, 255],   // cool white
]

const SHAPES: ShapeType[] = ['silk', 'pollen', 'husk', 'fiber']

// ── Helpers ────────────────────────────────────────────────────────────
function rnd(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function makeParticle(w: number, h: number, layer: 0 | 1 | 2, yMode: 'fill' | 'bottom'): Particle {
  const cfg   = LAYER[layer]
  const speed = rnd(cfg.minSp, cfg.maxSp)
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)]

  return {
    x:           rnd(0, w),
    y:           yMode === 'bottom' ? rnd(h + 10, h + 80) : rnd(-40, h + 40),
    baseVx:      rnd(-0.11, 0.11),
    baseVy:      -speed,
    displaceX:   0,
    displaceY:   0,
    size:        rnd(cfg.minSz, cfg.maxSz),
    baseOpacity: rnd(cfg.minOp, cfg.maxOp),
    opacity:     rnd(cfg.minOp, cfg.maxOp),
    rotation:    rnd(0, Math.PI * 2),
    rotSpeed:    rnd(-0.014, 0.014),
    shape,
    layer,
    wobble:      rnd(0, Math.PI * 2),
    wobbleSpeed: rnd(0.006, 0.020),
    wobbleAmp:   rnd(0.15, 0.75),
    ar:          shape === 'silk'  ? rnd(3.5, 7.0)
               : shape === 'husk'  ? rnd(6.5, 13.0)
               : shape === 'fiber' ? rnd(4.0, 8.0)
               : 1,
    ci:          Math.floor(Math.random() * PALETTE.length),
  }
}

// ── Organic shape drawing ──────────────────────────────────────────────
function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  const [pr, pg, pb] = PALETTE[p.ci]
  const a   = Math.max(0, Math.min(1, p.opacity))
  const col = `rgba(${pr},${pg},${pb},${a.toFixed(3)})`

  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.rotate(p.rotation)

  switch (p.shape) {
    case 'silk': {
      // Thin elongated ellipse — corn silk fiber
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size * p.ar * 0.5, p.size * 0.22, 0, 0, Math.PI * 2)
      ctx.fillStyle = col
      ctx.fill()
      break
    }
    case 'pollen': {
      // Soft circle — corn pollen grain, foreground gets a bloom halo
      if (p.layer === 2) {
        ctx.shadowBlur  = p.size * 3
        ctx.shadowColor = `rgba(${pr},${pg},${pb},${(a * 0.5).toFixed(3)})`
      }
      ctx.beginPath()
      ctx.arc(0, 0, p.size, 0, Math.PI * 2)
      ctx.fillStyle = col
      ctx.fill()
      break
    }
    case 'husk': {
      // Very wide, ultra-thin ellipse — husk/bract fragment
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size * p.ar * 0.5, p.size * 0.13, 0, 0, Math.PI * 2)
      ctx.fillStyle = col
      ctx.fill()
      break
    }
    case 'fiber': {
      // Curved bezier stroke — organic plant fiber
      const hw = p.size * p.ar * 0.5
      ctx.beginPath()
      ctx.moveTo(-hw, 0)
      ctx.quadraticCurveTo(0, p.size * 0.60, hw, 0)
      ctx.lineWidth   = Math.max(0.25, p.size * 0.15)
      ctx.lineCap     = 'round'
      ctx.strokeStyle = col
      ctx.stroke()
      break
    }
  }

  ctx.restore()
}

// ── Component ──────────────────────────────────────────────────────────
export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const dpr   = Math.min(window.devicePixelRatio || 1, DPR_CAP)
    let cssW    = window.innerWidth
    let cssH    = window.innerHeight

    // Live state shared across closures
    const mouse     = { x: -9999, y: -9999 }
    let scrollVel   = 0

    // ── Resize ──────────────────────────────────────────────────────
    const resize = () => {
      cssW = window.innerWidth
      cssH = window.innerHeight
      canvas.width  = Math.round(cssW * dpr)
      canvas.height = Math.round(cssH * dpr)
      canvas.style.width  = `${cssW}px`
      canvas.style.height = `${cssH}px`
      ctx.scale(dpr, dpr)   // canvas.width= resets transform first
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    // ── Input tracking ───────────────────────────────────────────────
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    const onMouseLeave = () => { mouse.x = -9999; mouse.y = -9999 }
    const onWheel      = (e: WheelEvent) => { scrollVel += e.deltaY * SCROLL_MULT }

    // Touch: map first touch point to mouse position for particle interaction
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0]
      const rect = canvas.getBoundingClientRect()
      mouse.x = t.clientX - rect.left
      mouse.y = t.clientY - rect.top
    }
    const onTouchEnd = () => { mouse.x = -9999; mouse.y = -9999 }

    window.addEventListener('mousemove',  onMouseMove,  { passive: true })
    window.addEventListener('mouseleave', onMouseLeave, { passive: true })
    window.addEventListener('wheel',      onWheel,      { passive: true })
    window.addEventListener('touchmove',  onTouchMove,  { passive: true })
    window.addEventListener('touchend',   onTouchEnd,   { passive: true })

    // ── Particle pool ────────────────────────────────────────────────
    // Distribute: 11 bg / 13 mid / 8 fg = 32 total
    const layerCounts: [number, number, number] = [11, 13, 8]
    const particles: Particle[] = []
    for (let layer = 0; layer < 3; layer++) {
      for (let i = 0; i < layerCounts[layer]; i++) {
        particles.push(makeParticle(cssW, cssH, layer as 0 | 1 | 2, 'fill'))
      }
    }

    // ── Render loop ──────────────────────────────────────────────────
    let rafId: number

    const render = () => {
      ctx.clearRect(0, 0, cssW, cssH)

      scrollVel *= SCROLL_DAMP
      if (Math.abs(scrollVel) < 0.0004) scrollVel = 0

      for (const p of particles) {
        const mf = LAYER[p.layer].mForce

        // Spring-decay displacement velocity
        p.displaceX *= SPRING_DAMP
        p.displaceY *= SPRING_DAMP

        // ── Mouse repulsion ─────────────────────────────────────
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const d2 = dx * dx + dy * dy

        if (d2 < MOUSE_R_SQ && d2 > 1) {
          const dist     = Math.sqrt(d2)
          const t        = 1 - dist / MOUSE_R
          const smooth   = t * t * (3 - 2 * t)          // smoothstep for natural falloff
          const force    = smooth * MOUSE_FORCE * mf
          p.displaceX   += (dx / dist) * force
          p.displaceY   += (dy / dist) * force
          // Subtle opacity brightening nearest the cursor
          p.opacity      = p.baseOpacity * (1 + smooth * 0.18 * mf)
        } else {
          p.opacity += (p.baseOpacity - p.opacity) * 0.04
        }

        // ── Natural air-current wobble ──────────────────────────
        p.wobble += p.wobbleSpeed
        const wobbleX = Math.sin(p.wobble) * p.wobbleAmp

        // ── Integrate ──────────────────────────────────────────
        p.x        += p.baseVx + wobbleX + p.displaceX
        p.y        += p.baseVy            + p.displaceY + scrollVel * mf
        p.rotation += p.rotSpeed

        // ── Edge wrap / recycle ────────────────────────────────
        if (p.y < -p.size * 14) {
          Object.assign(p, makeParticle(cssW, cssH, p.layer, 'bottom'))
          continue  // skip draw on the frame we teleport
        }
        if (p.x < -70) p.x = cssW + 70
        if (p.x > cssW + 70) p.x = -70

        drawParticle(ctx, p)
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize',     resize)
      window.removeEventListener('mousemove',  onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('wheel',      onWheel)
      window.removeEventListener('touchmove',  onTouchMove)
      window.removeEventListener('touchend',   onTouchEnd)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position:      'absolute',
        inset:          0,
        zIndex:         3,
        pointerEvents: 'none',
      }}
    />
  )
}
