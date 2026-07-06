import Link from 'next/link'
import { Zap } from 'lucide-react'

const links = [
  { href: '/editeurs', label: 'Éditeurs' },
  { href: '/annonceurs', label: 'Annonceurs' },
  { href: '/plateformes', label: 'Plateformes' },
  { href: '/tarifs', label: 'Tarifs' },
  { href: '/developpeurs', label: 'Développeurs' },
]

export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-deep">
            <Zap className="text-mint" size={17} />
          </span>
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
          <Link href="/connexion" className="btn btn-ghost hidden sm:inline-flex">
            Connexion
          </Link>
          <Link href="/inscription" className="btn btn-primary">
            Créer un compte
          </Link>
        </div>
      </div>
    </header>
  )
}
