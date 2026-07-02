import Link from 'next/link'
import { ArrowRight, Target, BarChart3, ShieldCheck, Layers } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

export const metadata = { title: 'Pour les annonceurs' }

export default function AnnonceursPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="border-b border-[var(--border)] py-20">
          <div className="shell">
            <span className="badge badge-brand">
              <Target size={13} /> Pour les annonceurs
            </span>
            <h1 className="page-heading-title mt-4 max-w-2xl text-4xl">
              Touche l'audience gaming la plus engagée
            </h1>
            <p className="mt-4 max-w-xl text-muted">
              Lance une campagne texte, bannière, vidéo ou offre récompensée en quelques minutes, ciblée par
              plateforme, catégorie et pays — paiement au CPM ou au CPC, budget maîtrisé.
            </p>
            <Link href="/inscription?role=annonceur" className="btn btn-primary mt-8 h-12 px-6">
              Créer ma première campagne <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        <section className="py-20">
          <div className="shell grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Layers, title: '4 formats', desc: 'Texte, bannière, vidéo, offre récompensée — combinables dans une même campagne.' },
              { icon: Target, title: 'Ciblage précis', desc: 'Par type de plateforme, catégorie (Minecraft, FiveM, Discord…) et pays.' },
              { icon: BarChart3, title: 'Analytics en direct', desc: 'Impressions, clics, CTR et dépense en temps réel, par placement.' },
              { icon: ShieldCheck, title: 'Modération systématique', desc: 'Chaque campagne est vérifiée avant diffusion, conformément à notre politique de contenu.' },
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
