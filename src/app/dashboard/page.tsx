import Link from 'next/link'
import { Gamepad2, Megaphone, MousePointerClick, Eye, ArrowRight } from 'lucide-react'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { OnboardingChecklist } from '@/components/dashboard/OnboardingChecklist'
import { formatCompactNumber } from '@/lib/money'

export default async function DashboardOverviewPage() {
  const user = await requireUser()

  const [placementsCount, campaignsCount, impressions, clicks, recentNotifications] = await Promise.all([
    prisma.placement.count({ where: { userId: user.id } }),
    prisma.campaign.count({ where: { advertiserId: user.id } }),
    prisma.impression.count({ where: { placement: { userId: user.id } } }),
    prisma.click.count({ where: { placement: { userId: user.id } } }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-heading-title text-2xl">Vue d'ensemble</h1>
        <p className="mt-1 text-sm text-muted">Ton activité annonceur et éditeur, en un coup d'œil.</p>
      </div>

      <OnboardingChecklist hasPlacement={placementsCount > 0} hasImpression={impressions > 0} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Placements actifs" value={String(placementsCount)} icon={Gamepad2} />
        <StatCard label="Campagnes créées" value={String(campaignsCount)} icon={Megaphone} />
        <StatCard label="Impressions reçues" value={formatCompactNumber(impressions)} icon={Eye} />
        <StatCard label="Clics reçus" value={formatCompactNumber(clicks)} icon={MousePointerClick} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <span className="section-title">Éditeur</span>
            <Link href="/dashboard/placements" className="text-xs text-[var(--brand)]">
              Voir tout <ArrowRight size={12} className="inline" />
            </Link>
          </div>
          <p className="mt-2 text-sm text-muted">
            Ajoute un placement (serveur, site, app ou Discord) pour commencer à diffuser des campagnes et
            générer des revenus.
          </p>
          <Link href="/dashboard/placements/nouveau" className="btn btn-secondary mt-4">
            Créer un placement
          </Link>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <span className="section-title">Annonceur</span>
            <Link href="/advertiser/campagnes" className="text-xs text-[var(--brand)]">
              Voir tout <ArrowRight size={12} className="inline" />
            </Link>
          </div>
          <p className="mt-2 text-sm text-muted">
            Lance une campagne texte, bannière, vidéo ou offre récompensée, ciblée par plateforme et pays.
          </p>
          <Link href="/advertiser/campagnes/nouvelle" className="btn btn-secondary mt-4">
            Créer une campagne
          </Link>
        </div>
      </div>

      <div className="card p-6">
        <span className="section-title">Notifications récentes</span>
        {recentNotifications.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Aucune notification pour le moment.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border)]">
            {recentNotifications.map((n) => (
              <li key={n.id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-muted">{n.message}</span>
                <span className="text-xs text-subtle">{new Date(n.createdAt).toLocaleDateString('fr-FR')}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
