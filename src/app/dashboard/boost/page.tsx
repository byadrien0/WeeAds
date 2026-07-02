import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { TrendingUp } from 'lucide-react'

const TIER_LABEL: Record<string, string> = {
  bronze: 'Bronze',
  silver: 'Argent',
  gold: 'Or',
  platinum: 'Platine',
  diamond: 'Diamant',
}

function Bar({ label, value }: { label: string; value: number }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--control)]">
        <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default async function BoostPage() {
  const user = await requireUser()
  const placements = await prisma.placement.findMany({
    where: { userId: user.id },
    include: { boostProfile: true },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">Boost de rémunération</h1>
        <p className="mt-1 text-sm text-muted">
          Ton multiplicateur est recalculé chaque jour selon ta performance, ta régularité, ton volume et tes
          parrainages actifs.
        </p>
      </div>

      {placements.length === 0 ? (
        <EmptyState icon={TrendingUp} title="Aucun placement" description="Crée un placement pour commencer à générer un score de boost." actionHref="/dashboard/placements/nouveau" actionLabel="Créer un placement" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {placements.map((p) => {
            const b = p.boostProfile
            return (
              <div key={p.id} className="panel p-6">
                <div className="flex items-center justify-between">
                  <span className="section-title">{p.name}</span>
                  <span className="badge badge-brand">×{(b?.multiplier ?? 1).toFixed(2)}</span>
                </div>
                <div className="mt-1 text-xs text-subtle">Palier {TIER_LABEL[b?.volumeTier ?? 'bronze']}</div>

                <div className="mt-5 space-y-4">
                  <Bar label="Performance (CTR)" value={b?.ctrScore ?? 0} />
                  <Bar label="Régularité" value={b?.uptimeScore ?? 0} />
                  <Bar label="Parrainage" value={b?.referralScore ?? 0} />
                </div>

                <div className="mt-4 text-xs text-subtle">Série active : {b?.streakDays ?? 0} jour(s)</div>
              </div>
            )
          })}
        </div>
      )}

      <div className="card p-6">
        <span className="section-title">Comment augmenter mon boost ?</span>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          <li>• Garde ton placement actif régulièrement (heartbeat via l'API) pour maximiser ta régularité.</li>
          <li>• Rejoins des campagnes pertinentes pour ton audience afin d'améliorer ton CTR.</li>
          <li>• Augmente ton volume d'impressions pour monter de palier (Bronze → Diamant).</li>
          <li>• Parraine d'autres créateurs actifs via ton lien d'affiliation.</li>
        </ul>
      </div>
    </div>
  )
}
