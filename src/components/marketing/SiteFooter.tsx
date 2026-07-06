import Link from 'next/link'
import { Zap } from 'lucide-react'

const columns = [
  {
    title: 'Produit',
    links: [
      { href: '/editeurs', label: 'Pour les éditeurs' },
      { href: '/annonceurs', label: 'Pour les annonceurs' },
      { href: '/tarifs', label: 'Tarifs' },
      { href: '/developpeurs', label: 'API & développeurs' },
      { href: '/affiliation', label: "Programme d'affiliation" },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Légal',
    links: [
      { href: '/legal/cgu', label: "Conditions générales d'utilisation" },
      { href: '/legal/cgv', label: 'Conditions générales de vente' },
      { href: '/legal/confidentialite', label: 'Politique de confidentialité' },
      { href: '/legal/cookies', label: 'Politique de cookies' },
      { href: '/legal/mentions-legales', label: 'Mentions légales' },
      { href: '/legal/contenu-publicitaire', label: 'Politique de contenu publicitaire' },
      { href: '/transparence', label: 'Transparence publicitaire (DSA)' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="shell pb-6 pt-16">
      <div className="block-deep overflow-hidden px-8 pb-8 pt-12 sm:px-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-mint">
                <Zap className="text-deep" size={17} />
              </span>
              WeeAds
            </div>
            <p className="text-muted mt-4 max-w-sm text-sm leading-relaxed">
              La régie publicitaire qui connecte annonceurs et créateurs de serveurs de jeux, sites, apps et
              communautés Discord — diffusion multi-format, paiements transparents, boost de rémunération.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <div className="mb-4 text-xs font-bold uppercase tracking-[0.09em] text-[var(--mint)]">
                {col.title}
              </div>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-[rgba(242,250,246,0.64)] transition hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 select-none overflow-hidden" aria-hidden="true">
          <div className="font-display text-[clamp(64px,14vw,180px)] font-bold leading-[0.85] tracking-tight text-[rgba(43,228,160,0.14)]">
            WeeAds
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-[rgba(242,250,246,0.14)] pt-6 text-xs text-[rgba(242,250,246,0.5)] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} WeeAds. Tous droits réservés.</span>
          <span>Fait pour les créateurs de communautés gaming.</span>
        </div>
      </div>
    </footer>
  )
}
