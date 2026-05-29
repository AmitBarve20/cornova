'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function Navigation() {
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    gsap.fromTo(
      navRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: 0.4 }
    )
  }, [])

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 lg:px-14 py-6 opacity-0"
      style={{
        background:
          'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 100%)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center"
          style={{ background: 'var(--c-accent)' }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1C7 1 3 3.5 3 7C3 9.5 4.5 11.5 7 13C9.5 11.5 11 9.5 11 7C11 3.5 7 1 7 1Z" fill="#0a0a0a" />
            <circle cx="7" cy="7" r="1.5" fill="#0a0a0a" />
          </svg>
        </div>
        <span className="text-white font-bold text-[0.95rem] tracking-[0.12em] uppercase">
          Cornova
        </span>
      </div>

      {/* Center links — desktop */}
      <div className="hidden lg:flex items-center gap-8">
        {['Story', 'Products', 'Sustainability', 'About'].map((link) => (
          <button
            key={link}
            className="text-white/50 text-sm font-medium hover:text-white transition-colors duration-300 tracking-wide"
          >
            {link}
          </button>
        ))}
      </div>

      {/* CTA */}
      <button className="nav-btn">Get Started</button>
    </nav>
  )
}
