import { Scale } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'
import { CAMPAIGN_TYPE_LABELS, PLATFORM_LABELS } from '@/lib/platforms'

export const metadata = {
  title: 'Transparence publicitaire',
  description:
    'Registre public des publicités diffusées sur le réseau Adnow, conformément au règlement européen sur les services numériques (DSA).',
}

// Rendu dynamique (registre live) — pas de prerender au build, qui n'a pas
// forcément accès à la base.
export const dynamic = 'force-dynamic'

export default async function TransparencyPage() {
  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
  const campaigns = await prisma.campaign.findMany({
    where: {
      status: { in: ['ACTIVE', 'PAUSED', 'COMPLETED'] },
      updatedAt: { gte: since },
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      id: true,
      name: true,
      type: true,
      status: true,
      targetPlatformTypes: true,
      targetCountries: true,
      createdAt: true,
      advertiser: { select: { name: true } },
    },
  })

  return (
    <>
      <SiteNav />
      <main>
        <section className="relative overflow-hidden border-b border-[var(--border)] py-16">
          <div className="blob blob-soft-mint right-[-80px] top-[-40px] h-[240px] w-[240px]" />
          <div className="shell">
            <span className="eyebrow">
              <Scale size={13} /> Transparence
            </span>
            <h1 className="page-heading-title mt-5 max-w-3xl">
              Registre public des <span className="highlight-mint">publicités</span>
            </h1>
            <p className="mt-4 max-w-2xl text-muted">
              Conformément au règlement européen sur les services numériques (DSA), Adnow publie la liste des
              campagnes diffusées sur son réseau au cours des 90 derniers jours : annonceur, format, ciblage et
              période. Chaque campagne est modérée par un humain avant diffusion selon notre{' '}
              <a href="/legal/contenu-publicitaire" className="underline">politique de contenu publicitaire</a>.
            </p>
          </div>
        </section>

        <section className="shell py-14">
          <h2 className="section-title text-xl">Comment nous modérons</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              {
                title: 'Revue humaine systématique',
                desc: 'Aucune campagne n\'est diffusée sans validation manuelle : contenu, URL de destination et créas sont vérifiés avant mise en ligne.',
              },
              {
                title: 'Motifs notifiés',
                desc: 'Tout refus est accompagné d\'un motif précis communiqué à l\'annonceur, avec remboursement intégral du budget réservé.',
              },
              {
                title: 'Signalement ouvert',
                desc: 'Toute personne peut signaler une publicité inappropriée à abuse@adnow.online — traitement prioritaire sous 4 h ouvrées.',
              },
            ].map((c) => (
              <div key={c.title} className="card p-6">
                <div className="section-title">{c.title}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{c.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="shell pb-20">
          <h2 className="section-title text-xl">Campagnes des 90 derniers jours</h2>
          {campaigns.length === 0 ? (
            <p className="mt-5 text-sm text-muted">Aucune campagne diffusée sur la période.</p>
          ) : (
            <div className="card mt-5 overflow-x-auto p-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-subtle">
                    <th className="pb-2 pr-4">Campagne</th>
                    <th className="pb-2 pr-4">Annonceur</th>
                    <th className="pb-2 pr-4">Format</th>
                    <th className="pb-2 pr-4">Plateformes ciblées</th>
                    <th className="pb-2 pr-4">Pays</th>
                    <th className="pb-2">Depuis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {campaigns.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-medium">{c.name}</td>
                      <td className="py-3 pr-4 text-muted">{c.advertiser.name ?? 'Annonceur Adnow'}</td>
                      <td className="py-3 pr-4">{CAMPAIGN_TYPE_LABELS[c.type]}</td>
                      <td className="py-3 pr-4 text-muted">
                        {c.targetPlatformTypes.map((t) => PLATFORM_LABELS[t]).join(', ')}
                      </td>
                      <td className="py-3 pr-4 text-muted">
                        {c.targetCountries.length > 0 ? c.targetCountries.join(', ') : 'Tous'}
                      </td>
                      <td className="py-3 text-muted">{c.createdAt.toLocaleDateString('fr-FR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-4 text-xs text-subtle">
            Registre mis à jour toutes les heures. Point de contact DSA : legal@adnow.online.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
