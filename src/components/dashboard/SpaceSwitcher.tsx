import Link from 'next/link'

/**
 * Bascule entre l'espace éditeur (/dashboard) et l'espace annonceur (/advertiser).
 * Un même compte peut jouer les deux rôles.
 */
export function SpaceSwitcher({ current }: { current: 'publisher' | 'advertiser' }) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-1 rounded-control border border-[var(--border)] bg-[var(--card-hover)] p-1 text-center text-[12.5px] font-semibold">
      <Link
        href="/dashboard"
        className={`rounded-[9px] px-2 py-1.5 transition ${
          current === 'publisher' ? 'bg-[var(--card)] text-[var(--deep)] shadow-sm' : 'text-muted hover:text-[var(--text)]'
        }`}
      >
        Éditeur
      </Link>
      <Link
        href="/advertiser"
        className={`rounded-[9px] px-2 py-1.5 transition ${
          current === 'advertiser' ? 'bg-[var(--card)] text-[var(--deep)] shadow-sm' : 'text-muted hover:text-[var(--text)]'
        }`}
      >
        Annonceur
      </Link>
    </div>
  )
}
