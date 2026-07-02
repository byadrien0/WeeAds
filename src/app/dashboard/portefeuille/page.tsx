import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { WithdrawalForm } from '@/components/dashboard/WithdrawalForm'
import { formatCents } from '@/lib/money'
import { Wallet, Clock } from 'lucide-react'

const LEDGER_LABEL: Record<string, string> = {
  EARNING: 'Gain publicitaire',
  WITHDRAWAL: 'Retrait',
  ADJUSTMENT: 'Ajustement',
  BONUS: 'Bonus',
  REFERRAL_COMMISSION: "Commission d'affiliation",
  CAMPAIGN_SPEND: 'Dépense campagne',
  CAMPAIGN_REFUND: 'Remboursement campagne',
}

const WITHDRAWAL_STATUS_LABEL: Record<string, string> = {
  PENDING: 'En attente',
  APPROVED: 'Approuvé',
  PAID: 'Payé',
  REJECTED: 'Rejeté',
}

export default async function WalletPage() {
  const user = await requireUser()
  const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } })

  const [ledgerEntries, withdrawals] = await Promise.all([
    prisma.ledgerEntry.findMany({ where: { walletId: wallet?.id ?? '' }, orderBy: { createdAt: 'desc' }, take: 20 }),
    prisma.withdrawal.findMany({ where: { userId: user.id }, orderBy: { requestedAt: 'desc' }, take: 10 }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">Portefeuille</h1>
        <p className="mt-1 text-sm text-muted">Tes gains, tes retraits et ton historique.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Solde disponible" value={formatCents(wallet?.balanceCents ?? 0)} icon={Wallet} />
        <StatCard label="En attente de retrait" value={formatCents(wallet?.pendingCents ?? 0)} icon={Clock} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6">
          <span className="section-title">Historique</span>
          {ledgerEntries.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Aucun mouvement pour le moment.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border)]">
              {ledgerEntries.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <div>{LEDGER_LABEL[entry.type]}</div>
                    <div className="text-xs text-subtle">{entry.reason}</div>
                  </div>
                  <span className={entry.amountCents >= 0 ? 'text-[var(--success-ink)]' : 'text-[var(--danger-ink)]'}>
                    {entry.amountCents >= 0 ? '+' : ''}
                    {formatCents(entry.amountCents)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {withdrawals.length > 0 && (
            <>
              <span className="section-title mt-6 block">Demandes de retrait</span>
              <ul className="mt-3 divide-y divide-[var(--border)]">
                {withdrawals.map((w) => (
                  <li key={w.id} className="flex items-center justify-between py-3 text-sm">
                    <span>{formatCents(w.amountCents)} · {w.method}</span>
                    <span className="badge">{WITHDRAWAL_STATUS_LABEL[w.status]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="card p-6">
          <span className="section-title">Demander un retrait</span>
          <div className="mt-4">
            <WithdrawalForm maxCents={wallet?.balanceCents ?? 0} />
          </div>
        </div>
      </div>
    </div>
  )
}
