'use client'

import { useEffect, useRef } from 'react'

const STATS = [
  { value: '100%', label: 'Natural Source', sub: 'Corn-derived raw material' },
  { value: '0%', label: 'Petroleum', sub: 'No fossil-fuel derivatives' },
  { value: '80%', label: 'Less CO₂', sub: 'Versus traditional packaging' },
  { value: '180d', label: 'Biodegradable', sub: 'Full compost cycle' },
]

const PROCESS = [
  { step: '01', title: 'Harvest', desc: 'Corn is sourced from certified sustainable farms with zero deforestation impact.' },
  { step: '02', title: 'Extract', desc: 'Starch is separated and refined using low-energy aqueous processes.' },
  { step: '03', title: 'Transform', desc: 'Biomaterial is engineered into high-performance flexible packaging films.' },
  { step: '04', title: 'Deploy', desc: 'Products are shipped carbon-neutral to partners across 40+ countries.' },
]

export default function BelowFold() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    )

    const els = sectionRef.current?.querySelectorAll('[data-reveal]') ?? []
    els.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return (
    <main
      ref={sectionRef}
      className="relative bg-[#020408] text-white overflow-hidden"
    >
      {/* ── Stats ─────────────────────────────────────────── */}
      <section className="relative px-5 sm:px-8 lg:px-20 py-16 sm:py-24 lg:py-32 border-t border-white/5">
        {/* Decorative glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] sm:w-[600px] h-[200px] sm:h-[300px] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(158,240,26,0.04) 0%, transparent 70%)',
          }}
        />

        <div
          data-reveal
          className="reveal-up mb-10 sm:mb-16 max-w-lg"
        >
          <span className="text-[0.7rem] tracking-[0.25em] uppercase text-corn-300 font-semibold">
            By The Numbers
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
            Impact That<br />Speaks Clearly
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/5">
          {STATS.map((s) => (
            <div
              key={s.label}
              data-reveal
              className="reveal-up bg-[#020408] p-5 sm:p-8 lg:p-10 group hover:bg-[#050C10] transition-colors duration-500"
            >
              <div
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-2 sm:mb-3 transition-colors duration-300"
                style={{ color: 'var(--c-accent)' }}
              >
                {s.value}
              </div>
              <div className="text-white text-sm sm:text-base font-semibold mb-1 sm:mb-1.5">{s.label}</div>
              <div className="text-white/35 text-xs sm:text-sm leading-snug">{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Process ───────────────────────────────────────── */}
      <section className="px-5 sm:px-8 lg:px-20 py-14 sm:py-20 lg:py-28 border-t border-white/5">
        <div className="flex flex-col lg:flex-row gap-12 sm:gap-16 lg:gap-32">
          <div data-reveal className="reveal-up lg:w-2/5 flex-shrink-0">
            <span className="text-[0.7rem] tracking-[0.25em] uppercase text-corn-300 font-semibold">
              How It Works
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
              From Field<br />To Future
            </h2>
            <p className="mt-4 sm:mt-6 text-white/45 text-sm sm:text-base leading-relaxed max-w-sm">
              Every step of our process is engineered for maximum environmental responsibility
              and material performance.
            </p>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {PROCESS.map((p, i) => (
              <div
                key={p.step}
                data-reveal
                className="reveal-up group"
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="flex items-start gap-4">
                  <span
                    className="text-[0.68rem] font-bold tracking-[0.15em] mt-1.5 flex-shrink-0"
                    style={{ color: 'var(--c-accent)' }}
                  >
                    {p.step}
                  </span>
                  <div>
                    <div className="text-white font-semibold text-sm sm:text-base mb-1.5 sm:mb-2 group-hover:text-corn-300 transition-colors duration-300">
                      {p.title}
                    </div>
                    <p className="text-white/40 text-xs sm:text-sm leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ───────────────────────────────────── */}
      <section className="relative px-5 sm:px-8 lg:px-20 py-16 sm:py-24 lg:py-32 border-t border-white/5 text-center overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(158,240,26,0.05) 0%, transparent 70%)',
          }}
        />
        <div data-reveal className="reveal-up relative z-10 max-w-3xl mx-auto">
          <span className="text-[0.7rem] tracking-[0.25em] uppercase text-corn-300 font-semibold">
            Ready To Transition
          </span>
          <h2 className="mt-4 text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight leading-[0.95] mb-6 sm:mb-8">
            The Future Is<br />Corn-Powered
          </h2>
          <p className="text-white/40 text-sm sm:text-base leading-relaxed max-w-lg mx-auto mb-8 sm:mb-12">
            Join hundreds of brands switching to renewable, biodegradable packaging
            without compromising on performance.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
            <button className="cta-btn text-sm sm:text-base px-8 sm:px-10 py-3.5 sm:py-4 w-full sm:w-auto justify-center">
              Start Your Transition
              <svg width="15" height="15" viewBox="0 0 14 14" fill="none" className="ml-1 flex-shrink-0">
                <path d="M1 7H13M7 1L13 7L7 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="nav-btn text-sm px-8 py-3 w-full sm:w-auto">
              Request a Sample
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-white/5 px-5 sm:px-8 lg:px-20 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-5 sm:gap-6">
          <div className="flex items-center gap-3">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--c-accent)' }}
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                <path d="M7 1C7 1 3 3.5 3 7C3 9.5 4.5 11.5 7 13C9.5 11.5 11 9.5 11 7C11 3.5 7 1 7 1Z" fill="#0a0a0a" />
                <circle cx="7" cy="7" r="1.5" fill="#0a0a0a" />
              </svg>
            </div>
            <span className="text-white font-bold text-sm tracking-[0.1em] uppercase">
              Cornova
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
            {['Privacy', 'Terms', 'Contact', 'Careers'].map((link) => (
              <button key={link} className="text-white/30 text-sm hover:text-white/70 transition-colors duration-300">
                {link}
              </button>
            ))}
          </div>

          <div className="text-white/20 text-xs">
            © {new Date().getFullYear()} Cornova. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Reveal styles live in globals.css */}
    </main>
  )
}
