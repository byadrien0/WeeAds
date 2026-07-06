import Link from 'next/link'
import type { Metadata } from 'next'
import { Compass, ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Page introuvable',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="card flex max-w-md flex-col items-center gap-4 p-10">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-deep">
          <Compass size={26} className="text-mint" />
        </span>
        <div className="font-display text-2xl font-extrabold">Page introuvable</div>
        <p className="text-sm text-muted">
          Cette page n&apos;existe pas ou a été déplacée. Vérifie l&apos;adresse ou reviens à l&apos;accueil.
        </p>
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn btn-primary">
            <ArrowLeft size={15} /> Retour à l&apos;accueil
          </Link>
          <Link href="/faq" className="btn btn-secondary">
            Centre d&apos;aide
          </Link>
        </div>
      </div>
    </main>
  )
}
