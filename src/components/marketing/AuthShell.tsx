import Link from 'next/link'
import { Zap, Check, ArrowLeft } from 'lucide-react'

/**
 * Écran d'authentification en deux colonnes : panneau de marque (vert profond,
 * arguments) + zone de formulaire. Remplace l'ancienne carte isolée « plate ».
 */
export function AuthShell({
  eyebrow,
  title,
  bullets,
  children,
}: {
  eyebrow: string
  title: React.ReactNode
  bullets: string[]
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panneau de marque */}
      <div className="relative hidden overflow-hidden bg-deep p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="blob blob-mint blob-float -right-16 -top-16 h-64 w-64 opacity-20" />
        <div className="blob blob-lilac blob-float-slow -bottom-20 right-10 h-52 w-52 opacity-25" />

        <Link href="/" className="relative flex items-center gap-2 font-display text-lg font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-mint">
            <Zap className="text-deep" size={18} />
          </span>
          WeeAds
        </Link>

        <div className="relative max-w-md">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--mint)]">{eyebrow}</span>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight">{title}</h2>
          <ul className="mt-8 space-y-4">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint">
                  <Check size={12} className="text-deep" strokeWidth={3} />
                </span>
                <span className="text-[15px] leading-relaxed text-[rgba(242,250,246,0.82)]">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-sm text-[rgba(242,250,246,0.55)]">
          Rejoins les créateurs qui monétisent déjà leurs serveurs, sites et communautés avec WeeAds.
        </div>
      </div>

      {/* Zone de formulaire */}
      <div className="relative flex flex-col">
        <div className="flex items-center justify-between p-5 sm:p-6">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-[var(--text)]">
            <ArrowLeft size={15} /> Retour au site
          </Link>
          <Link href="/" className="flex items-center gap-2 font-display text-base font-bold lg:hidden">
            <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-deep">
              <Zap className="text-mint" size={15} />
            </span>
            WeeAds
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12 sm:px-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  )
}
