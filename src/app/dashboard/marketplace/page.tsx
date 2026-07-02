import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { JoinCampaignCard } from '@/components/dashboard/JoinCampaignCard'
import { Store } from 'lucide-react'

export default async function MarketplacePage() {
  const user = await requireUser()

  const [campaigns, placements] = await Promise.all([
    prisma.campaign.findMany({ where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.placement.findMany({ where: { userId: user.id, status: 'ACTIVE' } }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">Marketplace</h1>
        <p className="mt-1 text-sm text-muted">Rejoins les campagnes actives adaptées à tes placements.</p>
      </div>

      {campaigns.length === 0 ? (
        <EmptyState icon={Store} title="Aucune campagne active" description="Reviens plus tard, de nouvelles campagnes arrivent régulièrement." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => {
            const eligible = placements.filter((p) => c.targetPlatformTypes.includes(p.type))
            return <JoinCampaignCard key={c.id} campaign={c} eligiblePlacements={eligible} />
          })}
        </div>
      )}
    </div>
  )
}
