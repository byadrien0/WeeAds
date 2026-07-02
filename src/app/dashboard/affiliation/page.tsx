import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { CopyLinkField } from '@/components/dashboard/CopyLinkField'
import { formatCents } from '@/lib/money'
import { Users, Coins, Link2 } from 'lucide-react'

export default async function AffiliationPage() {
  const user = await requireUser()
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'

  const [referralsCount, commissions] = await Promise.all([
    prisma.user.count({ where: { referredById: user.id } }),
    prisma.affiliateCommission.findMany({
      where: { referrerId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { referredUser: { select: { name: true, email: true } } },
    }),
  ])

  const totalCommissionCents = commissions.reduce((sum, c) => sum + c.amountCents, 0)
  const referralLink = `${baseUrl}/inscription?ref=${user.referralCode}`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">Programme d'affiliation</h1>
        <p className="mt-1 text-sm text-muted">
          Invite d'autres créateurs et annonceurs, touche une commission sur leur activité pendant 12 mois — sans
          jamais réduire leurs propres gains.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Filleuls" value={String(referralsCount)} icon={Users} />
        <StatCard label="Commissions perçues" value={formatCents(totalCommissionCents)} icon={Coins} />
        <StatCard label="Code de parrainage" value={user.referralCode} icon={Link2} />
      </div>

      <div className="card p-6">
        <span className="section-title">Ton lien de parrainage</span>
        <div className="mt-3">
          <CopyLinkField value={referralLink} />
        </div>
      </div>

      <div className="card p-6">
        <span className="section-title">Commissions récentes</span>
        {commissions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Aucune commission pour le moment.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border)]">
            {commissions.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-muted">{c.referredUser.name || c.referredUser.email}</span>
                <span className="text-[var(--success-ink)]">+{formatCents(c.amountCents)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card p-6">
        <a href="/legal/affiliation" className="text-sm text-[var(--brand)] underline">
          Lire la charte complète du programme d'affiliation
        </a>
      </div>
    </div>
  )
}
