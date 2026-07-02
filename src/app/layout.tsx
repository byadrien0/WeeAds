import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { CookieBanner } from '@/components/CookieBanner'
import { SessionProviderWrapper } from '@/components/SessionProviderWrapper'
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
    default: 'Adnow — La régie publicitaire pour serveurs de jeux, apps et sites',
    template: '%s · Adnow',
  },
  description:
    "Adnow connecte annonceurs et créateurs (serveurs de jeux, sites, apps, communautés Discord) : diffusez des campagnes texte, bannière, vidéo ou offre en quelques minutes et monétisez votre audience de façon transparente et sécurisée.",
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans antialiased">
        <SessionProviderWrapper>
          {children}
          <CookieBanner />
        </SessionProviderWrapper>
      </body>
    </html>
  )
}
