import { Wallet, ReceiptText } from 'lucide-react'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { TopupForm } from '@/components/advertiser/TopupForm'
import { formatCents } from '@/lib/money'

const PURCHASE_STATUS: Record<string, { label: string; badge: string }> = {
  PENDING: { label: 'En attente', badge: 'badge badge-warning' },
  PAID: { label: 'Payé', badge: 'badge badge-success' },
  FAILED: { label: 'Échoué', badge: 'badge badge-danger' },
  REFUNDED: { label: 'Remboursé', badge: 'badge badge-info' },
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: { requis?: string; paiement?: string }
}) {
  const user = await requireUser()

  const [wallet, deposits, campaignEntries] = await Promise.all([
    prisma.wallet.findUnique({ where: { userId: user.id } }),
    prisma.purchase.findMany({
      where: { advertiserId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.ledgerEntry.findMany({
      where: {
        wallet: { userId: user.id },
        type: { in: ['CAMPAIGN_SPEND', 'CAMPAIGN_REFUND'] },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { campaign: { select: { name: true } } },
    }),
  ])

  const requiredCents = searchParams.requis ? parseInt(searchParams.requis, 10) || undefined : undefined
  const totalDeposited = deposits.filter((d) => d.status === 'PAID').reduce((s, d) => s + d.amountCents, 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-heading-title text-2xl">Facturation & crédit</h1>
        <p className="mt-1 text-sm text-muted">
          Ton crédit publicitaire finance tes campagnes : il est réservé à la soumission et remboursé si la
          campagne est refusée.
        </p>
      </div>

      {searchParams.paiement === 'succes' && (
        <div className="rounded-control border border-[var(--success-border)] bg-[var(--success-bg)] p-4 text-sm text-[var(--success-ink)]">
          Paiement confirmé — ton crédit sera visible d&apos;ici quelques secondes (le temps que Stripe nous notifie).
        </div>
      )}
      {searchParams.paiement === 'annule' && (
        <div className="rounded-control border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-sm text-[var(--warning-ink)]">
          Paiement annulé — aucun montant n&apos;a été débité.
        </div>
      )}
      {requiredCents && (
        <div className="rounded-control border border-[var(--info-border)] bg-[var(--info-bg)] p-4 text-sm text-[var(--info-ink)]">
          Il te manque {formatCents(requiredCents)} pour soumettre ta campagne — le montant est prérempli ci-dessous.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Crédit disponible" value={formatCents(wallet?.balanceCents ?? 0)} icon={Wallet} />
        <StatCard label="Total déposé" value={formatCents(totalDeposited)} icon={ReceiptText} />
      </div>

      <div className="card p-6">
        <span className="section-title">Ajouter du crédit</span>
        <div className="mt-4">
          <TopupForm suggestedCents={requiredCents} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <span className="section-title">Dépôts</span>
          {deposits.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Aucun dépôt pour le moment.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
              {deposits.map((d) => {
                const s = PURCHASE_STATUS[d.status] ?? { label: d.status, badge: 'badge' }
                return (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <div className="font-medium">{formatCents(d.amountCents)}</div>
                      <div className="text-xs text-subtle">{new Date(d.createdAt).toLocaleString('fr-FR')}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {d.status === 'PAID' && (
                        <a href={`/advertiser/facturation/facture/${d.id}`} className="text-xs font-semibold text-[var(--mint-strong)] hover:underline">
                          Facture
                        </a>
                      )}
                      <span className={s.badge}>{s.label}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <span className="section-title">Mouvements campagnes</span>
          {campaignEntries.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Aucun mouvement pour le moment.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border)] text-sm">
              {campaignEntries.map((e) => (
                <li key={e.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-medium">{e.campaign?.name ?? e.reason}</div>
                    <div className="text-xs text-subtle">{new Date(e.createdAt).toLocaleString('fr-FR')}</div>
                  </div>
                  <span className={e.amountCents < 0 ? 'text-[var(--danger-ink)]' : 'text-[var(--success-ink)]'}>
                    {e.amountCents > 0 ? '+' : ''}
                    {formatCents(e.amountCents)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
