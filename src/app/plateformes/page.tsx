import Link from 'next/link'
import * as Icons from 'lucide-react'
import { ArrowRight, Plug, Zap, Clock } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'
import { INTEGRATIONS, INTEGRATION_CATEGORIES, INSTALL_LABELS, type Integration } from '@/lib/integrations-catalog'

export const metadata = {
  title: 'Plateformes & intégrations',
  description:
    'Toutes les plateformes supportées par WeeAds : Minecraft, FiveM, Discord, sites web, apps, Unity, et le launcher LaunchAura. Guides d’installation pas à pas.',
}

const STATUS_BADGE: Record<Integration['status'], { label: string; cls: string }> = {
  available: { label: 'Disponible', cls: 'badge badge-success' },
  beta: { label: 'Bêta', cls: 'badge badge-warning' },
  soon: { label: 'Bientôt', cls: 'badge' },
}

function IconFor({ name, className }: { name: string; className?: string }) {
  const Cmp = (Icons as unknown as Record<string, React.ComponentType<{ size?: number; className?: string }>>)[name] ?? Plug
  return <Cmp size={20} className={className} />
}

function Card({ integration }: { integration: Integration }) {
  const s = STATUS_BADGE[integration.status]
  return (
    <Link href={`/plateformes/${integration.slug}`} className="card card-hover flex flex-col p-6">
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-control bg-mint-soft">
          <IconFor name={integration.icon} className="text-deep" />
        </div>
        <span className={s.cls}>{s.label}</span>
      </div>
      <div className="section-title mt-4">{integration.name}</div>
      <p className="mt-1 text-sm text-muted">{integration.tagline}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className={`badge text-[11px] ${integration.install === 'turnkey' ? 'badge-success' : 'badge-brand'}`}>
          {integration.install === 'turnkey' && <Zap size={11} />} {INSTALL_LABELS[integration.install]}
        </span>
        {integration.minutes !== '—' && (
          <span className="badge text-[11px]">
            <Clock size={11} /> {integration.minutes}
          </span>
        )}
      </div>
      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-[var(--mint-text)]">
        Guide d’installation <ArrowRight size={14} />
      </span>
    </Link>
  )
}

export default function PlatformsPage() {
  const featured = INTEGRATIONS.filter((i) => i.featured)

  return (
    <>
      <SiteNav />
      <main>
        <section className="relative overflow-hidden border-b border-[var(--border)] py-20">
          <div className="blob blob-mint blob-float right-[4%] top-[40px] hidden h-[150px] w-[150px] lg:block" />
          <div className="shell">
            <span className="eyebrow">
              <Plug size={13} /> Intégrations
            </span>
            <h1 className="page-heading-title mt-5 max-w-3xl">
              Branché en <span className="highlight-mint">quelques minutes</span>, sans prise de tête
            </h1>
            <p className="mt-4 max-w-xl text-muted">
              La plupart des intégrations sont <strong>clé en main</strong> : on héberge tout, tu cliques et tu colles
              une clé. Aucun serveur à faire tourner, aucun code pour Discord, Telegram, Twitch ou ton site. Chaque
              plateforme indique sa difficulté et son temps d’installation.
            </p>
          </div>
        </section>

        <section className="shell py-16">
          <h2 className="section-title text-xl">À la une</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((i) => (
              <Card key={i.slug} integration={i} />
            ))}
          </div>
        </section>

        {INTEGRATION_CATEGORIES.map((cat) => {
          const items = INTEGRATIONS.filter((i) => i.category === cat && !i.featured)
          if (items.length === 0) return null
          return (
            <section key={cat} className="shell pb-12">
              <h2 className="section-title text-xl">{cat}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((i) => (
                  <Card key={i.slug} integration={i} />
                ))}
              </div>
            </section>
          )
        })}

        <section className="shell pb-20">
          <div className="block-deep flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="section-title text-white">Ta plateforme n’est pas listée ?</div>
              <p className="text-muted mt-1 text-sm">
                Notre API générique et nos webhooks signés couvrent tout le reste — TV connectée, kiosque, bot maison…
              </p>
            </div>
            <Link href="/developpeurs" className="btn btn-mint shrink-0">
              Voir l’API <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
