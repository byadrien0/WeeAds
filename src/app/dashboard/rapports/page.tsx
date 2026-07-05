import { Download, Eye, MousePointerClick, Coins } from 'lucide-react'
import { requireUser } from '@/lib/session'
import { publisherDailySeries, toUtcDay } from '@/lib/stats'
import { StatCard } from '@/components/dashboard/StatCard'
import { ReportChart, type ReportPoint } from '@/components/dashboard/ReportChart'
import { PeriodSelector, parseDays } from '@/components/dashboard/PeriodSelector'
import { formatCents, formatCompactNumber, formatPercent } from '@/lib/money'

export default async function PublisherReportsPage({ searchParams }: { searchParams: { days?: string } }) {
  const user = await requireUser()
  const DAYS = parseDays(searchParams.days)
  const { placements, stats } = await publisherDailySeries(user.id, DAYS)

  const byDay = new Map<string, ReportPoint>()
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = toUtcDay(new Date(Date.now() - i * 24 * 60 * 60 * 1000))
    const key = d.toISOString().slice(0, 10)
    byDay.set(key, { date: key.slice(5), impressions: 0, clicks: 0, moneyCents: 0 })
  }
  const byPlacement = new Map<string, { impressions: number; clicks: number; earningsCents: number }>()

  for (const s of stats) {
    const key = s.date.toISOString().slice(0, 10)
    const point = byDay.get(key)
    if (point) {
      point.impressions += s.impressions
      point.clicks += s.clicks
      point.moneyCents += s.earningsCents
    }
    if (s.placementId) {
      const agg = byPlacement.get(s.placementId) ?? { impressions: 0, clicks: 0, earningsCents: 0 }
      agg.impressions += s.impressions
      agg.clicks += s.clicks
      agg.earningsCents += s.earningsCents
      byPlacement.set(s.placementId, agg)
    }
  }

  const totals = Array.from(byDay.values()).reduce(
    (acc, p) => ({
      impressions: acc.impressions + p.impressions,
      clicks: acc.clicks + p.clicks,
      earnings: acc.earnings + p.moneyCents,
    }),
    { impressions: 0, clicks: 0, earnings: 0 }
  )
  const nameById = new Map(placements.map((p) => [p.id, p.name]))

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-heading-title text-2xl">Rapports</h1>
          <p className="mt-1 text-sm text-muted">Tes performances éditeur sur les {DAYS} derniers jours.</p>
        </div>
        <div className="flex items-center gap-3">
          <PeriodSelector basePath="/dashboard/rapports" days={DAYS} />
          <a href={`/api/reports/export?scope=publisher&days=${DAYS}`} className="btn btn-secondary">
            <Download size={15} /> Exporter en CSV
          </a>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Impressions" value={formatCompactNumber(totals.impressions)} icon={Eye} />
        <StatCard
          label="Clics"
          value={formatCompactNumber(totals.clicks)}
          icon={MousePointerClick}
          hint={`CTR ${formatPercent(totals.impressions > 0 ? totals.clicks / totals.impressions : 0)}`}
        />
        <StatCard label="Gains estimés" value={formatCents(totals.earnings)} icon={Coins} />
      </div>

      <div className="card p-6">
        <span className="section-title">Évolution journalière</span>
        <p className="mb-4 mt-1 text-xs text-subtle">
          Agrégats recalculés toutes les heures — la journée en cours peut être partielle.
        </p>
        <ReportChart points={Array.from(byDay.values())} moneyLabel="Gains (€)" />
      </div>

      <div className="card p-6">
        <span className="section-title">Par placement</span>
        {byPlacement.size === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Aucune donnée sur la période. Les statistiques apparaissent dès que tes placements diffusent des
            campagnes.
          </p>
        ) : (
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-subtle">
                <th className="pb-2">Placement</th>
                <th className="pb-2 text-right">Impressions</th>
                <th className="pb-2 text-right">Clics</th>
                <th className="pb-2 text-right">CTR</th>
                <th className="pb-2 text-right">Gains</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {Array.from(byPlacement.entries())
                .sort((a, b) => b[1].earningsCents - a[1].earningsCents)
                .map(([placementId, agg]) => (
                  <tr key={placementId}>
                    <td className="py-3 font-medium">{nameById.get(placementId) ?? placementId}</td>
                    <td className="py-3 text-right">{agg.impressions.toLocaleString('fr-FR')}</td>
                    <td className="py-3 text-right">{agg.clicks.toLocaleString('fr-FR')}</td>
                    <td className="py-3 text-right">
                      {formatPercent(agg.impressions > 0 ? agg.clicks / agg.impressions : 0)}
                    </td>
                    <td className="py-3 text-right font-semibold">{formatCents(agg.earningsCents)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
