import Link from 'next/link'

/** Sélecteur de période 7/30/90 jours (liens, préserve le chemin). */
export function PeriodSelector({ basePath, days }: { basePath: string; days: number }) {
  const options = [7, 30, 90]
  return (
    <div className="inline-flex rounded-control border border-[var(--border)] bg-[var(--card-hover)] p-1 text-sm">
      {options.map((d) => (
        <Link
          key={d}
          href={`${basePath}?days=${d}`}
          className={`rounded-[9px] px-3 py-1 font-semibold transition ${
            days === d ? 'bg-[var(--card)] text-[var(--deep)] shadow-sm' : 'text-muted hover:text-[var(--text)]'
          }`}
        >
          {d} j
        </Link>
      ))}
    </div>
  )
}

/** Valide un paramètre ?days= à 7/30/90 (défaut 30). */
export function parseDays(v: string | undefined): number {
  const n = parseInt(v || '30', 10)
  return [7, 30, 90].includes(n) ? n : 30
}
