import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { ModerateCampaignButtons } from '@/components/admin/ModerateCampaignButtons'
import { formatCents } from '@/lib/money'
import { CAMPAIGN_TYPE_LABELS } from '@/lib/platforms'
import { Megaphone } from 'lucide-react'

export default async function AdminCampaignsPage() {
  const campaigns = await prisma.campaign.findMany({
    where: { status: 'PENDING_REVIEW' },
    orderBy: { createdAt: 'asc' },
    include: { advertiser: { select: { name: true, email: true } } },
  })

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Modération des campagnes</h1>

      {campaigns.length === 0 ? (
        <EmptyState icon={Megaphone} title="Aucune campagne en attente" description="Toutes les campagnes ont été traitées." />
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => (
            <div key={c.id} className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="section-title">{c.name}</div>
                  <div className="mt-1 text-xs text-subtle">
                    {c.advertiser.name} ({c.advertiser.email}) · {CAMPAIGN_TYPE_LABELS[c.type]} · Budget {formatCents(c.budgetCents)}
                  </div>
                </div>
                <ModerateCampaignButtons campaignId={c.id} />
              </div>
              {c.headline && <p className="mt-3 text-sm font-medium">{c.headline}</p>}
              {c.body && <p className="mt-1 text-sm text-muted">{c.body}</p>}
              <p className="mt-1 text-xs text-subtle">→ {c.targetUrl}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
