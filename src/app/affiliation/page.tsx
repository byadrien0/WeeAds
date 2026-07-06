import Link from 'next/link'
import { ArrowRight, Users, Coins, TrendingUp, ShieldCheck } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

export const metadata = { title: "Programme d'affiliation" }

const steps = [
  {
    title: 'Récupère ton lien',
    desc: 'Ton lien de parrainage unique est disponible dans ton tableau de bord dès la création de ton compte.',
  },
  {
    title: 'Invite des créateurs et des annonceurs',
    desc: 'Partage ton lien sur ton Discord, ton site, tes réseaux — chaque inscription via ton lien est rattachée à toi.',
  },
  {
    title: 'Touche 5% à vie',
    desc: "5% des gains de chaque éditeur parrainé et 5% des dépenses de chaque annonceur parrainé, crédités sur ton portefeuille.",
  },
]

const points = [
  {
    icon: Coins,
    title: 'Financé par notre marge',
    desc: 'La commission est prélevée sur la marge WeeAds, jamais sur les gains de ton filleul. Il ne perd rien, tu gagnes.',
  },
  {
    icon: TrendingUp,
    title: 'Cumulable avec ton boost',
    desc: 'Chaque éditeur actif que tu parraines augmente aussi ton score de boost — double effet sur tes revenus.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent et vérifiable',
    desc: 'Chaque commission apparaît ligne par ligne dans ton portefeuille, avec le filleul et la période concernés.',
  },
]

export default function AffiliationPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="relative overflow-hidden border-b border-[var(--border)] py-20">
          <div className="blob blob-lilac blob-float right-[4%] top-[40px] hidden h-[150px] w-[150px] lg:block" />
          <div className="shell">
            <span className="eyebrow">
              <Users size={13} /> Programme d&apos;affiliation
            </span>
            <h1 className="page-heading-title mt-5 max-w-2xl">
              Invite. Ils gagnent. <span className="highlight-mint">Tu gagnes aussi.</span>
            </h1>
            <p className="mt-4 max-w-xl text-muted">
              Parraine des éditeurs et des annonceurs : tu touches 5% de leur activité, à vie, sans jamais
              rien leur retirer.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/inscription" className="btn btn-primary">
                Obtenir mon lien de parrainage <ArrowRight size={15} />
              </Link>
              <Link href="/legal/affiliation" className="btn btn-ghost">
                Lire la charte d&apos;affiliation
              </Link>
            </div>
          </div>
        </section>

        <section className="shell py-20">
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="card card-hover p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-deep font-display text-lg font-bold text-mint">
                  {i + 1}
                </div>
                <div className="section-title mt-5">{s.title}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--border)] bg-[var(--bg-elevated)] py-20">
          <div className="shell grid gap-4 sm:grid-cols-3">
            {points.map((p) => (
              <div key={p.title} className="card p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-control bg-mint-soft">
                  <p.icon size={18} className="text-deep" />
                </div>
                <div className="section-title mt-4">{p.title}</div>
                <p className="mt-2 text-sm text-muted">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="shell py-20">
          <div className="block-deep relative overflow-hidden px-8 py-14 text-center sm:px-12">
            <div className="blob blob-mint blob-float left-[-60px] top-[-60px] h-[170px] w-[170px] opacity-25" />
            <h2 className="page-heading-title relative text-white">
              Ton réseau vaut <span className="highlight-mint">5% à vie</span>
            </h2>
            <p className="text-muted relative mx-auto mt-4 max-w-lg">
              Crée ton compte, récupère ton lien et commence à parrainer dès aujourd&apos;hui.
            </p>
            <div className="relative mt-8">
              <Link href="/inscription" className="btn btn-mint px-7">
                Créer mon compte <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
