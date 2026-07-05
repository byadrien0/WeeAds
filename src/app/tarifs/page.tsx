import Link from 'next/link'
import { Check, ArrowRight } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'
import { PricingSimulator } from '@/components/marketing/PricingSimulator'

export const metadata = { title: 'Tarifs' }

export default function TarifsPage() {
  return (
    <>
      <SiteNav />
      <main className="py-20">
        <div className="shell">
          <div className="mx-auto max-w-xl text-center">
            <h1 className="page-heading-title">Simple et transparent</h1>
            <p className="mt-4 text-muted">
              Pas d'abonnement, pas de frais cachés. Tu payes uniquement ce que tu diffuses, tu gagnes uniquement
              ce que tu génères.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-4xl gap-6 lg:grid-cols-2">
            <div className="panel p-8">
              <div className="section-title text-[var(--brand)]">Annonceurs</div>
              <div className="mt-2 metric-value">CPM ou CPC</div>
              <p className="mt-2 text-sm text-muted">Tu définis ton budget total et, si tu veux, un plafond journalier.</p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  'Aucun engagement, aucun abonnement',
                  'Budget et enchère 100% modifiables',
                  'Remboursement du budget non consommé',
                  'Modération incluse sur chaque campagne',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <Check size={16} className="mt-0.5 shrink-0 text-[var(--brand)]" />
                    <span className="text-muted">{t}</span>
                  </li>
                ))}
              </ul>
              <Link href="/inscription?role=annonceur" className="btn btn-primary mt-8 w-full justify-center">
                Lancer une campagne <ArrowRight size={16} />
              </Link>
            </div>

            <div className="panel p-8">
              <div className="section-title text-[var(--brand)]">Éditeurs</div>
              <div className="mt-2 metric-value">0€ de frais</div>
              <p className="mt-2 text-sm text-muted">L'intégration, la clé API et le tableau de bord sont gratuits, à vie.</p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  'Rémunération au CPM ou au CPC selon la campagne',
                  "Boost de rémunération jusqu'à +50%",
                  'Retrait dès 10€ (Stripe, PayPal, virement, crypto)',
                  "Programme d'affiliation inclus",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <Check size={16} className="mt-0.5 shrink-0 text-[var(--brand)]" />
                    <span className="text-muted">{t}</span>
                  </li>
                ))}
              </ul>
              <Link href="/inscription?role=editeur" className="btn btn-secondary mt-8 w-full justify-center">
                Créer un placement <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-16 max-w-4xl">
            <div className="mb-6 text-center">
              <span className="eyebrow">Estime en direct</span>
              <h2 className="page-heading-title mt-4 text-3xl">Combien tu peux gagner ou toucher</h2>
            </div>
            <PricingSimulator />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
