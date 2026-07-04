import Link from 'next/link'
import { notFound } from 'next/navigation'
import * as Icons from 'lucide-react'
import { ArrowRight, ArrowLeft, Plug, Download } from 'lucide-react'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'
import { INTEGRATIONS, getIntegration } from '@/lib/integrations-catalog'

export function generateStaticParams() {
  return INTEGRATIONS.map((i) => ({ slug: i.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const integration = getIntegration(params.slug)
  if (!integration) return { title: 'Intégration introuvable' }
  return { title: `${integration.name} — Installation`, description: integration.intro.slice(0, 160) }
}

function IconFor({ name, className }: { name: string; className?: string }) {
  const Cmp = (Icons as unknown as Record<string, React.ComponentType<{ size?: number; className?: string }>>)[name] ?? Plug
  return <Cmp size={22} className={className} />
}

export default function IntegrationPage({ params }: { params: { slug: string } }) {
  const integration = getIntegration(params.slug)
  if (!integration) notFound()

  const isLauncher = integration.slug === 'launchaura'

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
              <div className="flex h-14 w-14 items-center justify-center rounded-panel bg-mint-soft">
                <IconFor name={integration.icon} className="text-deep" />
              </div>
              <div>
                <h1 className="page-heading-title text-3xl">{integration.name}</h1>
                <p className="text-muted mt-1">{integration.tagline}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {integration.formats.map((f) => (
                <span key={f} className="badge badge-brand">{f}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="shell grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-[15px] leading-relaxed text-muted">{integration.intro}</p>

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
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="panel p-6">
              <div className="section-title">Prêt à démarrer ?</div>
              {isLauncher ? (
                <p className="mt-2 text-sm text-muted">
                  Crée ton placement Launcher sur Adnow, puis connecte-le depuis LaunchAura → Dashboard →
                  Monétisation. Aucune ligne de code.
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  Crée un compte, ajoute ton placement, récupère ta clé API et suis les étapes ci-contre.
                </p>
              )}
              {integration.downloadUrl && (
                <a href={integration.downloadUrl} download className="btn btn-mint mt-4 w-full justify-center">
                  <Download size={15} /> {integration.downloadLabel ?? 'Télécharger'}
                </a>
              )}
              <Link
                href="/inscription?role=editeur"
                className={`btn btn-primary w-full justify-center ${integration.downloadUrl ? 'mt-2' : 'mt-4'}`}
              >
                Créer mon placement <ArrowRight size={15} />
              </Link>
              <Link href="/developpeurs" className="btn btn-ghost mt-2 w-full justify-center">
                Documentation développeurs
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
