import { requireStaff } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { FraudSignalResolveButton, HeldEntryActions } from '@/components/admin/FraudActions'
import { formatCents } from '@/lib/money'
import { ShieldAlert, Hourglass } from 'lucide-react'

const SEVERITY_BADGES: Record<string, string> = {
  LOW: 'badge',
  MEDIUM: 'badge badge-warning',
  HIGH: 'badge badge-danger',
}

export default async function AdminFraudPage() {
  await requireStaff()

  const [signals, heldEntries, heldTotal] = await Promise.all([
    prisma.fraudSignal.findMany({
      where: { resolvedAt: null },
      orderBy: [{ severity: 'desc' }, { createdAt: 'desc' }],
      take: 50,
    }),
    prisma.ledgerEntry.findMany({
      where: { held: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { wallet: { include: { user: { select: { email: true, name: true } } } } },
    }),
    prisma.ledgerEntry.aggregate({ where: { held: true }, _sum: { amountCents: true } }),
  ])

  const placementIds = Array.from(new Set(signals.map((s) => s.placementId)))
  const placements = await prisma.placement.findMany({
    where: { id: { in: placementIds } },
    select: { id: true, name: true, user: { select: { email: true } } },
  })
  const placementById = new Map(placements.map((p) => [p.id, p]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-heading-title text-2xl">Anti-fraude</h1>
        <p className="mt-1 text-sm text-muted">
          Signaux non résolus et gains en quarantaine. Un signal HIGH non résolu met les gains du placement en
          quarantaine 7 jours.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Signaux ouverts" value={String(signals.length)} icon={ShieldAlert} />
        <StatCard label="Gains en quarantaine" value={formatCents(heldTotal._sum.amountCents ?? 0)} icon={Hourglass} />
      </div>

      <div className="card p-6">
        <span className="section-title">Signaux ouverts</span>
        {signals.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Aucun signal en attente — le réseau est propre.</p>
        ) : (
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-subtle">
                <th className="pb-2">Placement</th>
                <th className="pb-2">Type</th>
                <th className="pb-2">Sévérité</th>
                <th className="pb-2">Détails</th>
                <th className="pb-2">Date</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {signals.map((s) => {
                const p = placementById.get(s.placementId)
                return (
                  <tr key={s.id}>
                    <td className="py-3">
                      <div className="font-medium">{p?.name ?? s.placementId}</div>
                      <div className="text-xs text-subtle">{p?.user.email}</div>
                    </td>
                    <td className="py-3"><code className="text-xs">{s.type}</code></td>
                    <td className="py-3">
                      <span className={SEVERITY_BADGES[s.severity] ?? 'badge'}>{s.severity}</span>
                    </td>
                    <td className="max-w-[220px] py-3 text-xs text-muted">
                      {s.meta ? JSON.stringify(s.meta) : '—'}
                    </td>
                    <td className="py-3 text-xs text-subtle">{new Date(s.createdAt).toLocaleString('fr-FR')}</td>
                    <td className="py-3 text-right">
                      <FraudSignalResolveButton signalId={s.id} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="card p-6">
        <span className="section-title">Gains en quarantaine</span>
        {heldEntries.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Aucun gain en quarantaine.</p>
        ) : (
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-subtle">
                <th className="pb-2">Éditeur</th>
                <th className="pb-2">Motif</th>
                <th className="pb-2 text-right">Montant</th>
                <th className="pb-2">Libération auto</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {heldEntries.map((e) => (
                <tr key={e.id}>
                  <td className="py-3">
                    <div className="font-medium">{e.wallet.user.name}</div>
                    <div className="text-xs text-subtle">{e.wallet.user.email}</div>
                  </td>
                  <td className="max-w-[220px] py-3 text-xs text-muted">{e.reason}</td>
                  <td className="py-3 text-right font-semibold">{formatCents(e.amountCents)}</td>
                  <td className="py-3 text-xs text-subtle">
                    {e.heldUntil ? new Date(e.heldUntil).toLocaleString('fr-FR') : '—'}
                  </td>
                  <td className="py-3">
                    <HeldEntryActions entryId={e.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
