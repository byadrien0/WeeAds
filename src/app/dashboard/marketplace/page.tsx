import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { MarketplaceBrowser, type MarketCampaign } from '@/components/dashboard/MarketplaceBrowser'
import { computePublisherEarningCents } from '@/lib/revenue'
import { Store } from 'lucide-react'

export default async function MarketplacePage() {
  const user = await requireUser()

  const [campaigns, placements] = await Promise.all([
    prisma.campaign.findMany({ where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.placement.findMany({
      where: { userId: user.id, status: 'ACTIVE' },
      include: { boostProfile: true },
    }),
  ])

  // Boost le plus favorable de l'éditeur pour estimer ses gains.
  const bestBoost = placements.reduce((m, p) => Math.max(m, p.boostProfile?.multiplier ?? 1), 1)
  const plainPlacements = placements.map((p) => ({ id: p.id, name: p.name, type: p.type }))

  const market: MarketCampaign[] = campaigns
    .filter((c) => c.spentCents < c.budgetCents)
    .map((c) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      bidModel: c.bidModel,
      bidAmountCents: c.bidAmountCents,
      headline: c.headline,
      body: c.body,
      targetCategories: c.targetCategories,
      targetPlatformTypes: c.targetPlatformTypes,
      // CPM : gain /1000 imp. = part éditeur de l'enchère /1000 ; CPC : par clic.
      estimatedEarningCents: computePublisherEarningCents(c.bidAmountCents, bestBoost),
    }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">Marketplace</h1>
        <p className="mt-1 text-sm text-muted">
          Rejoins les campagnes actives adaptées à tes placements. Le gain estimé tient compte de ton boost
          {bestBoost > 1 ? ` (×${bestBoost.toFixed(2)})` : ''}.
        </p>
      </div>

      {market.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Aucune campagne active"
          description="Reviens plus tard, de nouvelles campagnes arrivent régulièrement — ou active l'auto-fill sur tes placements pour les rejoindre automatiquement."
        />
      ) : (
        <MarketplaceBrowser campaigns={market} placements={plainPlacements} />
      )}
    </div>
  )
}
