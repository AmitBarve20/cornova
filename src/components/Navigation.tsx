'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

const NAV_LINKS = ['Story', 'Products', 'Sustainability', 'About']

export default function Navigation() {
  const navRef = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    gsap.fromTo(
      navRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: 0.4 }
    )
  }, [])

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      <nav
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 sm:px-8 lg:px-14 py-5 sm:py-6 opacity-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 100%)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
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

        {/* Center links — desktop only */}
        <div className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <button
              key={link}
              className="text-white/50 text-sm font-medium hover:text-white transition-colors duration-300 tracking-wide"
            >
              {link}
            </button>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <button className="nav-btn hidden sm:inline-flex">Get Started</button>

          {/* Hamburger — mobile/tablet only */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden flex flex-col justify-center items-center w-9 h-9 gap-[5px] focus:outline-none"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span
              className="block w-5 h-[1.5px] bg-white origin-center transition-transform duration-300"
              style={{ transform: menuOpen ? 'rotate(45deg) translate(0, 6.5px)' : 'none' }}
            />
            <span
              className="block w-5 h-[1.5px] bg-white transition-opacity duration-300"
              style={{ opacity: menuOpen ? 0 : 1 }}
            />
            <span
              className="block w-5 h-[1.5px] bg-white origin-center transition-transform duration-300"
              style={{ transform: menuOpen ? 'rotate(-45deg) translate(0, -6.5px)' : 'none' }}
            />
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      <div
        className="fixed inset-0 z-40 lg:hidden flex flex-col pointer-events-none"
        style={{
          background: 'rgba(1,3,6,0.97)',
          backdropFilter: 'blur(16px)',
          opacity: menuOpen ? 1 : 0,
          transition: 'opacity 0.35s cubic-bezier(0.4,0,0.2,1)',
          pointerEvents: menuOpen ? 'auto' : 'none',
        }}
      >
        <div className="flex flex-col items-center justify-center flex-1 gap-7">
          {NAV_LINKS.map((link, i) => (
            <button
              key={link}
              onClick={() => setMenuOpen(false)}
              className="text-white text-2xl sm:text-3xl font-semibold tracking-wide hover:text-corn-300 transition-colors duration-300"
              style={{
                transform: menuOpen ? 'translateY(0)' : 'translateY(16px)',
                opacity: menuOpen ? 1 : 0,
                transition: `opacity 0.4s ease ${i * 60 + 80}ms, transform 0.4s ease ${i * 60 + 80}ms`,
              }}
            >
              {link}
            </button>
          ))}
          <button
            className="cta-btn mt-4 text-base px-10 py-4"
            onClick={() => setMenuOpen(false)}
            style={{
              transform: menuOpen ? 'translateY(0)' : 'translateY(16px)',
              opacity: menuOpen ? 1 : 0,
              transition: `opacity 0.4s ease 340ms, transform 0.4s ease 340ms`,
            }}
          >
            Get Started
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M1 7H13M7 1L13 7L7 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </>
  )
}
