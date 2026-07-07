import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { CookieBanner } from '@/components/CookieBanner'
import { SessionProviderWrapper } from '@/components/SessionProviderWrapper'
import { ToastProvider } from '@/components/Toast'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'),
  title: {
    default: 'WeeAds — La régie publicitaire pour serveurs de jeux, apps et sites',
    template: '%s · WeeAds',
  },
  description:
    "WeeAds connecte annonceurs et créateurs (serveurs de jeux, sites, apps, communautés Discord) : diffusez des campagnes texte, bannière, vidéo ou offre en quelques minutes et monétisez votre audience de façon transparente et sécurisée.",
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'WeeAds',
    locale: 'fr_FR',
  },
  twitter: { card: 'summary_large_image' },
  appleWebApp: { capable: true, title: 'WeeAds', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  themeColor: '#06382c',
}

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'WeeAds',
  url: process.env.NEXT_PUBLIC_BASE_URL || 'https://adnow-production.up.railway.app',
  description:
    'Régie publicitaire pour serveurs de jeux, sites, applications et communautés Discord.',
  sameAs: [] as string[],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <SessionProviderWrapper>
          <ToastProvider>
            {children}
            <CookieBanner />
          </ToastProvider>
        </SessionProviderWrapper>
      </body>
    </html>
  )
}
