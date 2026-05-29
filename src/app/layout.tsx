import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#020408',
}

export const metadata: Metadata = {
  title: 'CORNOVA — The Future of Sustainable Packaging',
  description:
    'Packaging reimagined through nature, innovation, and sustainability. From corn husk to global solution.',
  openGraph: {
    title: 'CORNOVA — The Future of Sustainable Packaging',
    description: 'A cinematic journey from corn field to sustainable packaging.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="font-sans antialiased grain">{children}</body>
    </html>
  )
}
