import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { formatCents, formatCompactNumber } from '@/lib/money'
import { Users, Megaphone, Eye, Banknote } from 'lucide-react'

export default async function AdminOverviewPage() {
  const [usersCount, campaignsPending, impressions, withdrawalsPending] = await Promise.all([
    prisma.user.count(),
    prisma.campaign.count({ where: { status: 'PENDING_REVIEW' } }),
    prisma.impression.count(),
    prisma.withdrawal.aggregate({ where: { status: 'PENDING' }, _sum: { amountCents: true } }),
  ])

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Vue d'ensemble admin</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Utilisateurs" value={String(usersCount)} icon={Users} />
        <StatCard label="Campagnes à modérer" value={String(campaignsPending)} icon={Megaphone} />
        <StatCard label="Impressions totales" value={formatCompactNumber(impressions)} icon={Eye} />
        <StatCard label="Retraits en attente" value={formatCents(withdrawalsPending._sum.amountCents ?? 0)} icon={Banknote} />
      </div>
    </div>
  )
}
