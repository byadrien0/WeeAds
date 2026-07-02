import { prisma } from '@/lib/prisma'
import { FeatureFlagToggle } from '@/components/admin/FeatureFlagToggle'

const DEFAULT_FLAGS = [
  { key: 'boost_engine', description: 'Recalcul automatique du boost de rémunération' },
  { key: 'affiliate_commissions', description: "Versement automatique des commissions d'affiliation" },
  { key: 'auto_fill_marketplace', description: 'Auto-fill des campagnes les mieux payées pour les placements' },
]

export default async function AdminFeatureFlagsPage() {
  const existing = await prisma.featureFlag.findMany()
  const byKey = new Map(existing.map((f) => [f.key, f]))

  const flags = DEFAULT_FLAGS.map((d) => byKey.get(d.key) || { key: d.key, description: d.description, enabled: true, rolloutPercent: 100, id: d.key })

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Feature flags</h1>

      <div className="card divide-y divide-[var(--border)]">
        {flags.map((f) => (
          <div key={f.key} className="flex items-center justify-between p-4">
            <div>
              <div className="text-sm font-medium">{f.key}</div>
              <div className="text-xs text-muted">{f.description}</div>
            </div>
            <FeatureFlagToggle flagKey={f.key} enabled={f.enabled} rolloutPercent={f.rolloutPercent} />
          </div>
        ))}
      </div>
    </div>
  )
}
