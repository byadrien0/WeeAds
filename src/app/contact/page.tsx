import Link from 'next/link'
import { Mail, MessageCircle, Megaphone, ShieldAlert, ArrowRight } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

export const metadata = { title: 'Contact' }

const channels = [
  {
    icon: MessageCircle,
    title: 'Support éditeurs & annonceurs',
    desc: 'Question sur un placement, une campagne, un paiement ou une intégration.',
    action: { label: 'support@adnow.online', href: 'mailto:support@adnow.online' },
  },
  {
    icon: Megaphone,
    title: 'Demandes commerciales',
    desc: 'Campagne sur mesure, sponsoring, pack d’audience ou partenariat.',
    action: { label: 'partenariats@adnow.online', href: 'mailto:partenariats@adnow.online' },
  },
  {
    icon: ShieldAlert,
    title: 'Signalement & modération',
    desc: 'Publicité inappropriée, fraude suspectée ou abus — traité en priorité.',
    action: { label: 'abuse@adnow.online', href: 'mailto:abuse@adnow.online' },
  },
  {
    icon: Mail,
    title: 'Légal & confidentialité',
    desc: 'Exercice de tes droits RGPD, questions juridiques, autorités.',
    action: { label: 'legal@adnow.online', href: 'mailto:legal@adnow.online' },
  },
]

export default function ContactPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="relative overflow-hidden border-b border-[var(--border)] py-20">
          <div className="blob blob-soft-mint right-[-100px] top-[-60px] h-[280px] w-[280px]" />
          <div className="shell">
            <span className="eyebrow">
              <Mail size={13} /> Contact
            </span>
            <h1 className="page-heading-title mt-5 max-w-2xl">
              Une question ? <span className="highlight-mint">On répond vite.</span>
            </h1>
            <p className="mt-4 max-w-xl text-muted">
              Réponse sous 24h ouvrées pour le support, sous 4h pour les signalements de
              contenu publicitaire.
            </p>
          </div>
        </section>

        <section className="shell grid gap-4 py-20 sm:grid-cols-2">
          {channels.map((c) => (
            <div key={c.title} className="card card-hover p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-mint-soft">
                <c.icon size={18} className="text-deep" />
              </div>
              <div className="section-title mt-4">{c.title}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{c.desc}</p>
              <a href={c.action.href} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--mint-strong)] hover:underline">
                {c.action.label} <ArrowRight size={14} />
              </a>
            </div>
          ))}
        </section>

        <section className="shell pb-20">
          <div className="panel flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="section-title">Avant d&apos;écrire, jette un œil à la FAQ</div>
              <p className="mt-1 text-sm text-muted">
                Paiements, modération, intégrations, fiscalité : les réponses aux questions les plus fréquentes.
              </p>
            </div>
            <Link href="/faq" className="btn btn-primary shrink-0">
              Consulter la FAQ <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
