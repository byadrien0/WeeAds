import Link from 'next/link'
import { Megaphone, MousePointerClick, Eye, Wallet, ArrowRight, PlusCircle } from 'lucide-react'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { formatCents, formatCompactNumber, formatPercent } from '@/lib/money'

const STATUS_BADGES: Record<string, string> = {
  DRAFT: 'badge',
  PENDING_REVIEW: 'badge badge-warning',
  ACTIVE: 'badge badge-success',
  PAUSED: 'badge badge-info',
  COMPLETED: 'badge',
  REJECTED: 'badge badge-danger',
  CANCELLED: 'badge',
}

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon',
  PENDING_REVIEW: 'En modération',
  ACTIVE: 'Active',
  PAUSED: 'En pause',
  COMPLETED: 'Terminée',
  REJECTED: 'Refusée',
  CANCELLED: 'Annulée',
}

export default async function AdvertiserOverviewPage() {
  const user = await requireUser()

  const [wallet, campaigns, impressions, clicks] = await Promise.all([
    prisma.wallet.findUnique({ where: { userId: user.id } }),
    prisma.campaign.findMany({
      where: { advertiserId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 8,
    }),
    prisma.impression.count({ where: { campaign: { advertiserId: user.id }, suspectFraud: false } }),
    prisma.click.count({ where: { campaign: { advertiserId: user.id }, suspectFraud: false } }),
  ])

  const activeCount = campaigns.filter((c) => c.status === 'ACTIVE').length
  const totalSpent = campaigns.reduce((sum, c) => sum + c.spentCents, 0)
  const ctr = impressions > 0 ? clicks / impressions : 0

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-heading-title text-2xl">Espace annonceur</h1>
          <p className="mt-1 text-sm text-muted">Tes campagnes, ta dépense et tes performances.</p>
        </div>
        <Link href="/advertiser/campagnes/nouvelle" className="btn btn-primary">
          <PlusCircle size={15} /> Nouvelle campagne
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Crédit publicitaire" value={formatCents(wallet?.balanceCents ?? 0)} icon={Wallet} />
        <StatCard label="Campagnes actives" value={String(activeCount)} icon={Megaphone} hint={`${campaigns.length} au total`} />
        <StatCard label="Impressions servies" value={formatCompactNumber(impressions)} icon={Eye} hint={`${formatCents(totalSpent)} dépensés`} />
        <StatCard label="CTR global" value={formatPercent(ctr)} icon={MousePointerClick} hint={`${formatCompactNumber(clicks)} clics`} />
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between">
          <span className="section-title">Dernières campagnes</span>
          <Link href="/advertiser/campagnes" className="text-xs text-[var(--mint-strong)]">
            Voir tout <ArrowRight size={12} className="inline" />
          </Link>
        </div>

        {campaigns.length === 0 ? (
          <div className="mt-4 rounded-control border border-dashed border-[var(--border-hover)] p-8 text-center">
            <p className="text-sm text-muted">
              Aucune campagne pour l&apos;instant. Crédite ton portefeuille puis lance ta première campagne —
              elle sera diffusée après modération (sous 24h ouvrées).
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link href="/advertiser/facturation" className="btn btn-secondary">
                Créditer mon portefeuille
              </Link>
              <Link href="/advertiser/campagnes/nouvelle" className="btn btn-primary">
                Créer une campagne
              </Link>
            </div>
          </div>
        ) : (
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-subtle">
                <th className="pb-2">Campagne</th>
                <th className="pb-2">Statut</th>
                <th className="pb-2 text-right">Budget</th>
                <th className="pb-2 text-right">Dépensé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td className="py-3">
                    <Link href={`/advertiser/campagnes/${c.id}`} className="font-medium hover:text-[var(--mint-strong)]">
                      {c.name}
                    </Link>
                  </td>
                  <td className="py-3">
                    <span className={STATUS_BADGES[c.status] ?? 'badge'}>{STATUS_LABELS[c.status] ?? c.status}</span>
                  </td>
                  <td className="py-3 text-right">{formatCents(c.budgetCents)}</td>
                  <td className="py-3 text-right">{formatCents(c.spentCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
