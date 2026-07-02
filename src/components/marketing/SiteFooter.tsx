import Link from 'next/link'

const columns = [
  {
    title: 'Produit',
    links: [
      { href: '/annonceurs', label: 'Pour les annonceurs' },
      { href: '/editeurs', label: 'Pour les éditeurs' },
      { href: '/tarifs', label: 'Tarifs' },
      { href: '/developpeurs', label: 'API & développeurs' },
      { href: '/affiliation', label: "Programme d'affiliation" },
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
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] py-14">
      <div className="shell grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="font-display text-lg font-extrabold">Adnow</div>
          <p className="mt-3 max-w-sm text-sm text-muted">
            La régie publicitaire qui connecte annonceurs et créateurs de serveurs de jeux, sites, apps et
            communautés Discord — diffusion multi-format, paiements transparents, boost de rémunération.
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <div className="section-title mb-3 text-muted">{col.title}</div>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted transition hover:text-[var(--text)]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="shell mt-10 flex flex-col gap-2 border-t border-[var(--border)] pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} Adnow. Tous droits réservés.</span>
        <span>Fait pour les créateurs de communautés gaming.</span>
      </div>
    </footer>
  )
}
