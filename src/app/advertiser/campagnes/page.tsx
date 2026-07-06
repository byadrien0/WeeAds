import Link from 'next/link'
import { Megaphone, Plus } from 'lucide-react'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { formatCents } from '@/lib/money'
import { CAMPAIGN_TYPE_LABELS } from '@/lib/platforms'

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'badge',
  PENDING_REVIEW: 'badge-warning',
  ACTIVE: 'badge-success',
  PAUSED: 'badge-warning',
  COMPLETED: 'badge',
  REJECTED: 'badge-danger',
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Brouillon — à payer',
  PENDING_REVIEW: 'En modération',
  ACTIVE: 'Active',
  PAUSED: 'En pause',
  COMPLETED: 'Terminée',
  REJECTED: 'Rejetée',
}

export default async function CampaignsPage() {
  const user = await requireUser()
  const campaigns = await prisma.campaign.findMany({ where: { advertiserId: user.id }, orderBy: { createdAt: 'desc' } })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-heading-title text-2xl">Mes campagnes</h1>
          <p className="mt-1 text-sm text-muted">Toutes tes campagnes publicitaires.</p>
        </div>
        <Link href="/advertiser/campagnes/nouvelle" className="btn btn-primary">
          <Plus size={15} /> Nouvelle campagne
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="Aucune campagne"
          description="Crée ta première campagne pour toucher l'audience gaming d'WeeAds."
          actionHref="/advertiser/campagnes/nouvelle"
          actionLabel="Créer une campagne"
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs text-subtle">
                <th className="p-4 font-medium">Nom</th>
                <th className="p-4 font-medium">Format</th>
                <th className="p-4 font-medium">Statut</th>
                <th className="p-4 font-medium">Budget</th>
                <th className="p-4 font-medium">Dépensé</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--card-hover)]">
                  <td className="p-4">
                    <Link href={`/advertiser/campagnes/${c.id}`} className="font-medium hover:text-[var(--brand)]">
                      {c.name}
                    </Link>
                  </td>
                  <td className="p-4 text-muted">{CAMPAIGN_TYPE_LABELS[c.type]}</td>
                  <td className="p-4">
                    <span className={`badge ${STATUS_BADGE[c.status]}`}>{STATUS_LABEL[c.status]}</span>
                  </td>
                  <td className="p-4 text-muted">{formatCents(c.budgetCents)}</td>
                  <td className="p-4 text-muted">{formatCents(c.spentCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
