export interface Chapter {
  id: number
  heading: string[]           // split lines for staggered animation
  description: string
  cta?: string
  progressStart: number
  progressEnd: number
  bgFrom: string              // outer radial color
  bgMid: string               // mid radial color
  bgGlow: string              // center glow color
  glowOpacity: number
  textDark: boolean           // dark text for light chapter
  accentColor: string
}

export const TOTAL_FRAMES = 192

export const getFramePath = (index: number): string =>
  `/sequence/frame_${String(index).padStart(3, '0')}_delay-0.041s.webp`

export const getFrameFromProgress = (progress: number): number =>
  Math.min(Math.floor(progress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1)

export const CHAPTERS: Chapter[] = [
  {
    id: 0,
    heading: ['The Future Starts', 'With Nature'],
    description:
      "Every breakthrough begins with something simple. Nature has already engineered one of the world's most versatile materials.",
    progressStart: 0,
    progressEnd: 0.2,
    bgFrom: '#010306',
    bgMid: '#030C1A',
    bgGlow: '#061428',
    glowOpacity: 0.9,
    textDark: false,
    accentColor: '#9EF01A',
  },
  {
    id: 1,
    heading: ['Growing Beyond', 'Plastic'],
    description:
      'As industries seek sustainable alternatives, renewable resources emerge as the foundation of tomorrow.',
    progressStart: 0.2,
    progressEnd: 0.42,
    bgFrom: '#010504',
    bgMid: '#031510',
    bgGlow: '#062818',
    glowOpacity: 0.85,
    textDark: false,
    accentColor: '#9EF01A',
  },
  {
    id: 2,
    heading: ['Engineered', 'By Nature'],
    description:
      'Strong, renewable, and adaptable. Corn offers a smarter approach to sustainable manufacturing.',
    progressStart: 0.42,
    progressEnd: 0.68,
    bgFrom: '#020502',
    bgMid: '#081806',
    bgGlow: '#0F2E0A',
    glowOpacity: 0.8,
    textDark: false,
    accentColor: '#9EF01A',
  },
  {
    id: 3,
    heading: ['From Harvest', 'To Innovation'],
    description:
      "Material science transforms nature's resources into next-generation sustainable solutions.",
    progressStart: 0.68,
    progressEnd: 0.88,
    bgFrom: '#010308',
    bgMid: '#040A1E',
    bgGlow: '#060E2C',
    glowOpacity: 0.9,
    textDark: false,
    accentColor: '#9EF01A',
  },
  {
    id: 4,
    heading: ['Welcome To The Corn Revolution'],
    description:
      'Packaging reimagined through nature, innovation, and sustainability.',
    cta: 'Explore Our Solutions',
    progressStart: 0.88,
    progressEnd: 1.0,
    bgFrom: '#E8F4E8',
    bgMid: '#F4FAF4',
    bgGlow: '#FAFFFA',
    glowOpacity: 1,
    textDark: true,
    accentColor: '#2D7A0A',
  },
]

export const getChapterIndex = (progress: number): number => {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (progress >= CHAPTERS[i].progressStart) return i
  }
  return 0
}
