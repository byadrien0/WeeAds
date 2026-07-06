'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Trace côté client — repris par la capture d'erreurs (Sentry, etc.) si branchée.
    console.error('[app-error]', error.digest ?? '', error)
  }, [error])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="card flex max-w-md flex-col items-center gap-4 p-10">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--danger-bg)]">
          <AlertTriangle size={26} className="text-[var(--danger-ink)]" />
        </span>
        <div className="font-display text-2xl font-extrabold">Une erreur est survenue</div>
        <p className="text-sm text-muted">
          Quelque chose s&apos;est mal passé de notre côté. Réessaie dans un instant — si le problème persiste,
          contacte le support.
        </p>
        {error.digest && <p className="text-xs text-subtle">Référence : {error.digest}</p>}
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          <button onClick={reset} className="btn btn-primary">
            <RotateCcw size={15} /> Réessayer
          </button>
          <Link href="/" className="btn btn-secondary">
            Accueil
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Contacter le support
          </Link>
        </div>
      </div>
    </main>
  )
}
