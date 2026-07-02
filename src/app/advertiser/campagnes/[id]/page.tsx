import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { CampaignPayButton } from '@/components/dashboard/CampaignPayButton'
import { CampaignToggleButton } from '@/components/dashboard/CampaignToggleButton'
import { formatCents, formatCompactNumber, formatPercent } from '@/lib/money'
import { CAMPAIGN_TYPE_LABELS, PLATFORM_LABELS } from '@/lib/platforms'
import { Eye, MousePointerClick, Wallet, Percent } from 'lucide-react'

const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Brouillon — en attente de paiement',
  PENDING_REVIEW: 'En cours de modération',
  ACTIVE: 'Active',
  PAUSED: 'En pause',
  COMPLETED: 'Terminée',
  REJECTED: 'Rejetée',
}

export default async function CampaignDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser()
  const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
  if (!campaign || campaign.advertiserId !== user.id) notFound()

  const [impressions, clicks, joinedPlacements] = await Promise.all([
    prisma.impression.count({ where: { campaignId: campaign.id } }),
    prisma.click.count({ where: { campaignId: campaign.id } }),
    prisma.campaignPlacement.count({ where: { campaignId: campaign.id } }),
  ])

  const ctr = impressions > 0 ? clicks / impressions : 0

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-heading-title text-2xl">{campaign.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {CAMPAIGN_TYPE_LABELS[campaign.type]} · {STATUS_LABEL[campaign.status]}
          </p>
        </div>
        {campaign.status === 'DRAFT' && <CampaignPayButton campaignId={campaign.id} />}
        {(campaign.status === 'ACTIVE' || campaign.status === 'PAUSED') && (
          <CampaignToggleButton campaignId={campaign.id} status={campaign.status as 'ACTIVE' | 'PAUSED'} />
        )}
        {campaign.status === 'REJECTED' && campaign.rejectionReason && (
          <span className="badge badge-danger">Refusée : {campaign.rejectionReason}</span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Impressions" value={formatCompactNumber(impressions)} icon={Eye} />
        <StatCard label="Clics" value={formatCompactNumber(clicks)} icon={MousePointerClick} />
        <StatCard label="CTR" value={formatPercent(ctr, 2)} icon={Percent} />
        <StatCard label="Dépensé / Budget" value={`${formatCents(campaign.spentCents)} / ${formatCents(campaign.budgetCents)}`} icon={Wallet} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <span className="section-title">Créatif</span>
          <div className="mt-3 space-y-1 text-sm">
            {campaign.headline && <p className="font-medium">{campaign.headline}</p>}
            {campaign.body && <p className="text-muted">{campaign.body}</p>}
            <p className="text-subtle">→ {campaign.targetUrl}</p>
          </div>
        </div>

        <div className="card p-6">
          <span className="section-title">Ciblage</span>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {campaign.targetPlatformTypes.map((t) => (
              <span key={t} className="badge">
                {PLATFORM_LABELS[t]}
              </span>
            ))}
            {campaign.targetCategories.map((c) => (
              <span key={c} className="badge badge-brand">
                {c}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{joinedPlacements} placement(s) ont rejoint cette campagne.</p>
        </div>
      </div>
    </div>
  )
}
