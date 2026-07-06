import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { CampaignPayButton } from '@/components/dashboard/CampaignPayButton'
import { CampaignToggleButton } from '@/components/dashboard/CampaignToggleButton'
import { CampaignCancelButton } from '@/components/dashboard/CampaignCancelButton'
import { CampaignEditCard } from '@/components/dashboard/CampaignEditCard'
import { formatCents, formatCompactNumber, formatPercent } from '@/lib/money'
import { CAMPAIGN_TYPE_LABELS, PLATFORM_LABELS } from '@/lib/platforms'
import { conversionPostbackUrl } from '@/lib/conversions'
import { Eye, MousePointerClick, Wallet, Percent, Target } from 'lucide-react'

const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Brouillon — budget non réservé',
  PENDING_REVIEW: 'En cours de modération',
  ACTIVE: 'Active',
  PAUSED: 'En pause',
  COMPLETED: 'Terminée',
  REJECTED: 'Rejetée',
  CANCELLED: 'Annulée — budget non dépensé remboursé',
}

const CANCELLABLE = ['DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED']

export default async function CampaignDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser()
  const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
  if (!campaign || campaign.advertiserId !== user.id) notFound()

  const [impressions, clicks, joinedPlacements, conversions] = await Promise.all([
    prisma.impression.count({ where: { campaignId: campaign.id } }),
    prisma.click.count({ where: { campaignId: campaign.id } }),
    prisma.campaignPlacement.count({ where: { campaignId: campaign.id } }),
    prisma.conversion.count({ where: { campaignId: campaign.id } }),
  ])

  const ctr = impressions > 0 ? clicks / impressions : 0
  const postbackUrl = conversionPostbackUrl(campaign.id)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-heading-title text-2xl">{campaign.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {CAMPAIGN_TYPE_LABELS[campaign.type]} · {STATUS_LABEL[campaign.status]}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {campaign.status === 'DRAFT' && <CampaignPayButton campaignId={campaign.id} />}
          {(campaign.status === 'ACTIVE' || campaign.status === 'PAUSED') && (
            <CampaignToggleButton campaignId={campaign.id} status={campaign.status as 'ACTIVE' | 'PAUSED'} />
          )}
          {CANCELLABLE.includes(campaign.status) && <CampaignCancelButton campaignId={campaign.id} />}
          {campaign.status === 'REJECTED' && campaign.rejectionReason && (
            <span className="badge badge-danger">Refusée : {campaign.rejectionReason}</span>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Impressions" value={formatCompactNumber(impressions)} icon={Eye} />
        <StatCard label="Clics" value={formatCompactNumber(clicks)} icon={MousePointerClick} />
        <StatCard label="CTR" value={formatPercent(ctr, 2)} icon={Percent} />
        <StatCard label="Conversions" value={formatCompactNumber(conversions)} icon={Target} />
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

      {['DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED'].includes(campaign.status) && (
        <CampaignEditCard
          campaign={{
            id: campaign.id,
            name: campaign.name,
            headline: campaign.headline,
            body: campaign.body,
            ctaText: campaign.ctaText,
            targetUrl: campaign.targetUrl,
            frequencyCapPerUser: campaign.frequencyCapPerUser,
          }}
        />
      )}

      <div className="card p-6">
        <span className="section-title">Suivi des conversions (postback S2S)</span>
        <p className="mt-2 text-sm text-muted">
          Appelle cette URL depuis ton serveur à chaque conversion (achat, inscription…) après un clic WeeAds.
          Remplace <code>{'{ID_COMMANDE}'}</code> par ton identifiant unique (déduplication automatique) et{' '}
          <code>{'{MONTANT_EUROS}'}</code> par la valeur de la conversion (optionnel).
        </p>
        <pre className="mt-3 overflow-x-auto rounded-control border border-[var(--border)] bg-[var(--control-hover)] p-4 text-xs leading-relaxed">
          <code>{postbackUrl}</code>
        </pre>
      </div>
    </div>
  )
}
