import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { WithdrawalActions } from '@/components/admin/WithdrawalActions'
import { formatCents } from '@/lib/money'
import { Banknote } from 'lucide-react'

export default async function AdminWithdrawalsPage() {
  const withdrawals = await prisma.withdrawal.findMany({
    where: { status: { in: ['PENDING', 'APPROVED'] } },
    orderBy: { requestedAt: 'asc' },
    include: { user: { select: { name: true, email: true } } },
  })

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Retraits</h1>

      {withdrawals.length === 0 ? (
        <EmptyState icon={Banknote} title="Aucun retrait en attente" description="Toutes les demandes ont été traitées." />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs text-subtle">
                <th className="p-4 font-medium">Utilisateur</th>
                <th className="p-4 font-medium">Montant</th>
                <th className="p-4 font-medium">Méthode</th>
                <th className="p-4 font-medium">Destination</th>
                <th className="p-4 font-medium">Statut</th>
                <th className="p-4 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {withdrawals.map((w) => (
                <tr key={w.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-4">{w.user.name}</td>
                  <td className="p-4 font-medium">{formatCents(w.amountCents)}</td>
                  <td className="p-4 text-muted">{w.method}</td>
                  <td className="p-4 text-muted">···{w.destinationHint}</td>
                  <td className="p-4"><span className="badge badge-warning">{w.status}</span></td>
                  <td className="p-4"><WithdrawalActions withdrawalId={w.id} status={w.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
