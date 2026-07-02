import Link from 'next/link'
import { ArrowRight, Gamepad2, Wallet, TrendingUp, Users } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

export const metadata = { title: 'Pour les éditeurs' }

const steps = [
  { title: 'Crée un placement', desc: 'Serveur de jeu, site, app ou Discord — chaque intégration a sa propre clé API.' },
  { title: 'Rejoins des campagnes', desc: "Parcours la marketplace ou active l'auto-fill pour toujours diffuser les campagnes les mieux payées." },
  { title: 'Touche tes gains', desc: 'Impressions et clics légitimes sont crédités sur ton portefeuille, boostés selon ta performance.' },
  { title: 'Retire quand tu veux', desc: 'Stripe Connect, PayPal, virement bancaire ou crypto — demande de retrait en un clic.' },
]

export default function EditeursPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="border-b border-[var(--border)] py-20">
          <div className="shell">
            <span className="badge badge-brand">
              <Gamepad2 size={13} /> Pour les éditeurs
            </span>
            <h1 className="page-heading-title mt-4 max-w-2xl text-4xl">
              Monétise ton serveur, ton site ou ta communauté
            </h1>
            <p className="mt-4 max-w-xl text-muted">
              Adnow rémunère chaque impression et chaque clic légitime, avec un système de boost qui augmente ton
              taux de rémunération selon ta performance et ta régularité.
            </p>
            <Link href="/inscription?role=editeur" className="btn btn-primary mt-8 h-12 px-6">
              Créer mon premier placement <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        <section className="py-20">
          <div className="shell grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="card p-6">
                <div className="section-title text-[var(--brand)]">0{i + 1}</div>
                <div className="section-title mt-2">{s.title}</div>
                <p className="mt-2 text-sm text-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--border)] py-20">
          <div className="shell grid gap-4 sm:grid-cols-3">
            {[
              { icon: Wallet, title: 'Paiement transparent', desc: 'CPM ou CPC selon la campagne, calcul en temps réel dans ton tableau de bord.' },
              { icon: TrendingUp, title: 'Boost de rémunération', desc: "Jusqu'à +50% de rémunération selon ton CTR, ton volume et ta régularité." },
              { icon: Users, title: "Programme d'affiliation", desc: "Invite d'autres créateurs et touche une commission sur leur activité." },
            ].map((f) => (
              <div key={f.title} className="card p-6">
                <f.icon size={20} className="text-[var(--brand)]" />
                <div className="section-title mt-3">{f.title}</div>
                <p className="mt-2 text-sm text-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
