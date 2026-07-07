import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ArrowLeft, Plug, Download, Clock, Gauge, Zap, CheckCircle2, ExternalLink, ShieldCheck, Ban, Link2 } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'
import { PlatformIcon } from '@/components/PlatformIcon'
import { INTEGRATIONS, getIntegration, INSTALL_LABELS } from '@/lib/integrations-catalog'
import { getAdPolicy, externalLinkLabel } from '@/lib/ad-policy'

const DIFFICULTY_TONE: Record<string, string> = {
  facile: 'badge-success',
  moyen: 'badge-warning',
  avancé: 'badge-info',
}

const EXTERNAL_LINK_TONE = {
  allowed: 'badge-success',
  restricted: 'badge-warning',
  forbidden: 'badge-danger',
} as const

export function generateStaticParams() {
  return INTEGRATIONS.map((i) => ({ slug: i.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const integration = getIntegration(params.slug)
  if (!integration) return { title: 'Intégration introuvable' }
  return { title: `${integration.name} — Installation`, description: integration.intro.slice(0, 160) }
}

export default function IntegrationPage({ params }: { params: { slug: string } }) {
  const integration = getIntegration(params.slug)
  if (!integration) notFound()

  const isLauncher = integration.slug === 'launchaura'
  const policy = getAdPolicy(integration.slug)

  return (
    <>
      <SiteNav />
      <main>
        <section className="relative overflow-hidden border-b border-[var(--border)] py-16">
          <div className="blob blob-soft-mint right-[-80px] top-[-40px] h-[260px] w-[260px]" />
          <div className="shell">
            <Link href="/plateformes" className="inline-flex items-center gap-1 text-sm text-muted hover:text-[var(--text)]">
              <ArrowLeft size={14} /> Toutes les plateformes
            </Link>
            <div className="mt-5 flex items-center gap-4">
              <PlatformIcon slug={integration.slug} lucide={integration.icon} tile={56} glyph={28} />
              <div>
                <h1 className="page-heading-title text-3xl">{integration.name}</h1>
                <p className="text-muted mt-1">{integration.tagline}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className={`badge ${DIFFICULTY_TONE[integration.difficulty] ?? 'badge-info'}`}>
                <Gauge size={12} /> {integration.difficulty}
              </span>
              <span className="badge badge-brand">
                {integration.install === 'turnkey' ? <Zap size={12} /> : <Plug size={12} />}{' '}
                {INSTALL_LABELS[integration.install]}
              </span>
              <span className="badge">
                <Clock size={12} /> {integration.minutes}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {integration.formats.map((f) => (
                <span key={f} className="badge badge-brand">{f}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="shell grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-[15px] leading-relaxed text-muted">{integration.intro}</p>

            <div className="mt-6 rounded-panel border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
              <div className="text-xs font-bold uppercase tracking-wide text-subtle">Ce dont tu as besoin</div>
              <ul className="mt-3 space-y-1.5">
                {integration.needs.map((n) => (
                  <li key={n} className="flex items-start gap-2 text-sm text-muted">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[var(--success-ink)]" />
                    {n}
                  </li>
                ))}
              </ul>
            </div>

            <h2 className="section-title mt-10 text-xl">Installation</h2>
            <ol className="mt-6 space-y-6">
              {integration.steps.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-deep font-display text-sm font-bold text-mint">
                    {i + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{step.title}</div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{step.detail}</p>
                    {step.code && (
                      <pre className="mt-3 overflow-x-auto rounded-control border border-[var(--border)] bg-[var(--control-hover)] p-4 text-xs leading-relaxed">
                        <code>{step.code}</code>
                      </pre>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <h2 className="section-title mt-12 flex items-center gap-2 text-xl">
              <ShieldCheck size={18} className="text-[var(--success-ink)]" /> Règlement publicitaire sur {integration.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{policy.summary}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`badge ${EXTERNAL_LINK_TONE[policy.externalLinks]}`}>
                {policy.externalLinks === 'forbidden' ? <Ban size={12} /> : <Link2 size={12} />}{' '}
                {externalLinkLabel(policy.externalLinks)}
              </span>
              <span className="badge">Public : {policy.audience}</span>
              {policy.reference && <span className="badge badge-brand">Réf. : {policy.reference}</span>}
            </div>

            <ul className="mt-4 space-y-2">
              {policy.rules.map((rule) => {
                const forbidden = /interdit/i.test(rule)
                return (
                  <li key={rule} className="flex items-start gap-2 text-sm text-muted">
                    {forbidden ? (
                      <Ban size={16} className="mt-0.5 shrink-0 text-[var(--danger-ink)]" />
                    ) : (
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[var(--success-ink)]" />
                    )}
                    {rule}
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 text-xs text-subtle">
              Système fermé : chaque campagne est modérée manuellement et n&apos;est diffusée sur {integration.name} que
              si elle respecte ce règlement. WeeAds contrôle la diffusion de bout en bout.
            </p>
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="panel p-6">
              <div className="section-title">Prêt à démarrer ?</div>
              {isLauncher ? (
                <p className="mt-2 text-sm text-muted">
                  Crée ton placement Launcher sur WeeAds, puis connecte-le depuis LaunchAura → Dashboard →
                  Monétisation. Aucune ligne de code.
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  Crée un compte, ajoute ton placement, récupère ta clé API et suis les étapes ci-contre.
                </p>
              )}
              {integration.actionUrl && integration.actionLabel && (
                <a
                  href={integration.actionUrl}
                  target={integration.actionUrl.startsWith('http') ? '_blank' : undefined}
                  rel={integration.actionUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="btn btn-primary mt-4 w-full justify-center"
                >
                  <Zap size={15} /> {integration.actionLabel}
                  {integration.actionUrl.startsWith('http') && <ExternalLink size={14} />}
                </a>
              )}
              {integration.downloadUrl && (
                <a
                  href={integration.downloadUrl}
                  download
                  className={`btn btn-mint w-full justify-center ${integration.actionUrl ? 'mt-2' : 'mt-4'}`}
                >
                  <Download size={15} /> {integration.downloadLabel ?? 'Télécharger'}
                </a>
              )}
              <Link
                href="/inscription?role=editeur"
                className={`btn ${integration.actionUrl ? 'btn-secondary' : 'btn-primary'} w-full justify-center ${
                  integration.downloadUrl || integration.actionUrl ? 'mt-2' : 'mt-4'
                }`}
              >
                Créer mon placement <ArrowRight size={15} />
              </Link>
              <Link href="/contact" className="btn btn-ghost mt-2 w-full justify-center">
                Besoin d&apos;aide pour installer ?
              </Link>
            </div>

            {isLauncher && (
              <div className="card mt-4 p-6">
                <div className="section-title">Comment ça s’affiche</div>
                <p className="mt-2 text-sm text-muted">
                  Au lancement, le joueur voit ta publicité en plein écran avec un compte à rebours
                  « Démarrage du launcher dans X s », puis le launcher s’ouvre normalement. Non intrusif, une
                  seule fois par lancement.
                </p>
              </div>
            )}
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
