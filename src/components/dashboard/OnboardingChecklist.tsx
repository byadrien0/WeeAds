import Link from 'next/link'
import { CheckCircle2, Circle, Rocket, ArrowRight } from 'lucide-react'

interface Step {
  done: boolean
  title: string
  description: string
  href: string
  cta: string
}

/**
 * Guide de démarrage éditeur — s'affiche tant que le parcours « placement →
 * plugin → premier gain » n'est pas terminé, puis disparaît. Donne un objectif
 * clair et un « aha moment » (voir sa première impression) au lieu de laisser le
 * nouvel utilisateur deviner quoi faire.
 */
export function OnboardingChecklist({
  hasPlacement,
  hasImpression,
}: {
  hasPlacement: boolean
  hasImpression: boolean
}) {
  if (hasPlacement && hasImpression) return null

  const steps: Step[] = [
    {
      done: hasPlacement,
      title: 'Crée ton premier placement',
      description: 'Serveur de jeu, site, app ou Discord — déclare ton espace et récupère ta clé API.',
      href: '/dashboard/placements/nouveau',
      cta: 'Créer un placement',
    },
    {
      done: hasImpression,
      title: 'Branche le plugin et reçois ta première impression',
      description: 'Installe le plugin/SDK, colle ta clé, et teste en direct depuis la page du placement.',
      href: '/dashboard/placements',
      cta: 'Voir mes placements',
    },
  ]

  const completed = steps.filter((s) => s.done).length
  const nextStep = steps.find((s) => !s.done)

  return (
    <div className="card border-[var(--brand)]/30 p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-deep">
          <Rocket size={17} className="text-mint" />
        </span>
        <div>
          <div className="section-title">Démarrage rapide</div>
          <p className="text-xs text-subtle">
            {completed} / {steps.length} étapes — encore {steps.length - completed} pour ton premier gain.
          </p>
        </div>
      </div>

      <ol className="mt-4 space-y-3">
        {steps.map((step) => (
          <li key={step.title} className="flex items-start gap-3">
            {step.done ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[var(--success-ink)]" />
            ) : (
              <Circle size={20} className="mt-0.5 shrink-0 text-subtle" />
            )}
            <div className="flex-1">
              <div className={`text-sm font-semibold ${step.done ? 'text-subtle line-through' : ''}`}>
                {step.title}
              </div>
              {!step.done && <p className="mt-0.5 text-sm text-muted">{step.description}</p>}
            </div>
          </li>
        ))}
      </ol>

      {nextStep && (
        <Link href={nextStep.href} className="btn btn-primary mt-4">
          {nextStep.cta} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  )
}
