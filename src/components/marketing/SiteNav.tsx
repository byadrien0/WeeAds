'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { LayoutDashboard } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'

const links = [
  { href: '/editeurs', label: 'Éditeurs' },
  { href: '/annonceurs', label: 'Annonceurs' },
  { href: '/plateformes', label: 'Plateformes' },
  { href: '/tarifs', label: 'Tarifs' },
  { href: '/faq', label: 'FAQ' },
]

export function SiteNav() {
  const { status } = useSession()
  const authed = status === 'authenticated'

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
          <BrandLogo size={32} />
          WeeAds
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="btn btn-ghost px-3 py-2 text-[13.5px]">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {authed ? (
            // Connecté : plus de Connexion/Inscription, un seul accès au dashboard.
            <Link href="/dashboard" className="btn btn-primary">
              <LayoutDashboard size={15} /> Dashboard
            </Link>
          ) : (
            <>
              <Link href="/connexion" className="btn btn-ghost hidden sm:inline-flex">
                Connexion
              </Link>
              <Link href="/inscription" className="btn btn-primary">
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
