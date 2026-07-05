import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { WithdrawalForm } from '@/components/dashboard/WithdrawalForm'
import Link from 'next/link'
import { formatCents } from '@/lib/money'
import { Wallet, Clock, Download, Hourglass } from 'lucide-react'

const PAGE_SIZE = 25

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

export default async function WalletPage({ searchParams }: { searchParams: { page?: string } }) {
  const user = await requireUser()
  const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } })

  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1)

  const [ledgerEntries, ledgerTotal, withdrawals, heldAgg] = await Promise.all([
    prisma.ledgerEntry.findMany({
      where: { walletId: wallet?.id ?? '' },
      orderBy: { createdAt: 'desc' },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
    prisma.ledgerEntry.count({ where: { walletId: wallet?.id ?? '' } }),
    prisma.withdrawal.findMany({ where: { userId: user.id }, orderBy: { requestedAt: 'desc' }, take: 10 }),
    prisma.ledgerEntry.aggregate({ where: { walletId: wallet?.id ?? '', held: true }, _sum: { amountCents: true } }),
  ])

  const totalPages = Math.max(1, Math.ceil(ledgerTotal / PAGE_SIZE))
  const heldCents = heldAgg._sum.amountCents ?? 0
  const balance = wallet?.balanceCents ?? 0
  // Progression vers le seuil de retrait (10 €), motivationnel pour les débuts.
  const withdrawalPct = Math.min(100, Math.round((balance / 1000) * 100))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">Portefeuille</h1>
        <p className="mt-1 text-sm text-muted">Tes gains, tes retraits et ton historique.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Solde disponible" value={formatCents(balance)} icon={Wallet} />
        <StatCard label="En attente de retrait" value={formatCents(wallet?.pendingCents ?? 0)} icon={Clock} />
      </div>

      {heldCents > 0 && (
        <div className="flex items-start gap-3 rounded-control border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-sm text-[var(--warning-ink)]">
          <Hourglass size={16} className="mt-0.5 shrink-0" />
          <p>
            <strong>{formatCents(heldCents)}</strong> de gains sont en cours de vérification anti-fraude et
            seront ajoutés à ton solde automatiquement une fois validés (généralement sous 7 jours).
          </p>
        </div>
      )}

      {balance < 1000 && (
        <div className="card p-5">
          <div className="mb-1.5 flex justify-between text-xs text-muted">
            <span>Progression vers le retrait (10 € minimum)</span>
            <span className="font-semibold text-[var(--text)]">{formatCents(balance)} / 10 €</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--card-hover)]">
            <div className="h-full rounded-full bg-mint-strong" style={{ width: `${withdrawalPct}%` }} />
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <span className="section-title">Historique</span>
            <a href="/api/wallet/ledger/export" className="btn btn-ghost text-xs">
              <Download size={13} /> Export CSV
            </a>
          </div>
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

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <Link
                href={`/dashboard/portefeuille?page=${page - 1}`}
                className={`btn btn-ghost text-xs ${page <= 1 ? 'pointer-events-none opacity-40' : ''}`}
              >
                ← Précédent
              </Link>
              <span className="text-xs text-subtle">Page {page} / {totalPages}</span>
              <Link
                href={`/dashboard/portefeuille?page=${page + 1}`}
                className={`btn btn-ghost text-xs ${page >= totalPages ? 'pointer-events-none opacity-40' : ''}`}
              >
                Suivant →
              </Link>
            </div>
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
