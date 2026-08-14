import type { Metadata } from 'next'
import { Inter, JetBrains_Mono, Instrument_Serif } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'WASR Dashboard | Web Application Security Recommendations',
  description:
    'Interactive analytical dashboard visualizing comparative vulnerability metrics across CMS platforms (WordPress, Joomla) and front-end frameworks (Foundation), translating raw security data into actionable mitigation strategies.',
  keywords: ['WASR', 'web security', 'vulnerability assessment', 'VAPT', 'CMS security', 'WordPress', 'Joomla'],
  authors: [{ name: 'WASR Research Team' }],
  robots: 'noindex,nofollow',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`}>
      <body className="antialiased relative min-h-screen">
        {/* The original mesh gradient as a base */}
        <div className="fixed inset-0 -z-20 bg-mesh opacity-80" />
        
        <div className="relative z-0 min-h-screen">
          {children}
        </div>
      </body>
    </html>
  )
}

