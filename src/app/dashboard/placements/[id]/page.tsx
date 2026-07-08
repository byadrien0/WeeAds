import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { StatCard } from '@/components/dashboard/StatCard'
import { RegenerateKeyButton } from '@/components/dashboard/RegenerateKeyButton'
import { LiveIntegrationTest } from '@/components/dashboard/LiveIntegrationTest'
import { AutoFillSettings } from '@/components/dashboard/AutoFillSettings'
import { PlacementSettings } from '@/components/dashboard/PlacementSettings'
import { PLATFORM_LABELS } from '@/lib/platforms'
import { Eye, MousePointerClick, TrendingUp } from 'lucide-react'
import { formatCompactNumber } from '@/lib/money'

const INTEGRATION_SNIPPETS: Record<string, { label: string; code: (baseUrl: string) => string }> = {
  GAME_SERVER: {
    label: 'Plugin serveur (config.yml)',
    code: (baseUrl) => `# Plugin WeeAds — config.yml
api-url: ${baseUrl}/api/v1
api-key: <TA_CLE_API>
poll-interval-seconds: 60`,
  },
  DISCORD: {
    label: 'Bot Discord (variables d’environnement)',
    code: (baseUrl) => `WEEADS_API_URL=${baseUrl}/api/v1
WEEADS_API_KEY=<TA_CLE_API>`,
  },
  WEBSITE: {
    label: 'Snippet JavaScript (avant </body>)',
    code: (baseUrl) => `<script>
  fetch('${baseUrl}/api/v1/ping', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer <TA_CLE_API>', 'Content-Type': 'application/json' },
    body: '{}'
  })
</script>`,
  },
  APP: {
    label: 'API REST (heartbeat)',
    code: (baseUrl) => `POST ${baseUrl}/api/v1/ping
Authorization: Bearer <TA_CLE_API>
Content-Type: application/json

{}`,
  },
  LAUNCHER: {
    label: 'Launcher (LaunchAura)',
    code: () => `Aucun code : connecte cette clé dans
LaunchAura → Dashboard → Monétisation.
La pub s'affiche à l'écran de démarrage du launcher.`,
  },
  OTHER: {
    label: 'API REST (heartbeat)',
    code: (baseUrl) => `POST ${baseUrl}/api/v1/ping
Authorization: Bearer <TA_CLE_API>`,
  },
}

export default async function PlacementDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser()
  const placement = await prisma.placement.findUnique({
    where: { id: params.id },
    include: {
      boostProfile: true,
      campaignPlacements: { include: { campaign: true }, orderBy: { joinedAt: 'desc' }, take: 10 },
    },
  })

  if (!placement || placement.userId !== user.id) notFound()

  const [impressions, clicks] = await Promise.all([
    prisma.impression.count({ where: { placementId: placement.id } }),
    prisma.click.count({ where: { placementId: placement.id } }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">{placement.name}</h1>
        <p className="mt-1 text-sm text-muted">
          {PLATFORM_LABELS[placement.type]} {placement.category ? `· ${placement.category}` : ''}
        </p>
      </div>

      <LiveIntegrationTest
        placementId={placement.id}
        initialLastSeenAt={placement.lastSeenAt ? placement.lastSeenAt.toISOString() : null}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Impressions" value={formatCompactNumber(impressions)} icon={Eye} />
        <StatCard label="Clics" value={formatCompactNumber(clicks)} icon={MousePointerClick} />
        <StatCard label="Boost actuel" value={`×${(placement.boostProfile?.multiplier ?? 1).toFixed(2)}`} icon={TrendingUp} />
      </div>

      <AutoFillSettings
        placementId={placement.id}
        enabled={placement.autoFillEnabled}
        minBidCents={placement.autoFillMinBidCents}
      />

      <PlacementSettings
        placementId={placement.id}
        name={placement.name}
        webhookUrl={placement.webhookUrl}
        type={placement.type}
        allowedOrigins={placement.allowedOrigins}
      />

      <div className="card p-6">
        <span className="section-title">Clé API</span>
        <p className="mt-1 text-sm text-muted">
          Préfixe : <code className="rounded bg-[var(--control)] px-1.5 py-0.5">{placement.apiKeyPrefix}…</code>
        </p>
        <div className="mt-4">
          <RegenerateKeyButton placementId={placement.id} />
        </div>
      </div>

      <div className="card p-6">
        <span className="section-title">Brancher l&apos;intégration — {INTEGRATION_SNIPPETS[placement.type]?.label}</span>
        <pre className="mt-3 overflow-x-auto rounded-control border border-[var(--border)] bg-[var(--control-hover)] p-4 text-xs leading-relaxed">
          <code>{INTEGRATION_SNIPPETS[placement.type]?.code(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001')}</code>
        </pre>
        <p className="mt-2 text-xs text-subtle">
          Remplace <code>&lt;TA_CLE_API&gt;</code> par la clé complète affichée à la création (préfixe {placement.apiKeyPrefix}…). Le
          guide d&apos;installation pas à pas est sur la <a href="/plateformes" className="underline">page de ta plateforme</a>.
        </p>
      </div>

      <div className="card p-6">
        <span className="section-title">Campagnes rejointes</span>
        {placement.campaignPlacements.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Aucune campagne rejointe. Rends-toi sur la{' '}
            <a href="/dashboard/marketplace" className="text-[var(--brand)] underline">
              marketplace
            </a>{' '}
            pour en rejoindre.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border)]">
            {placement.campaignPlacements.map((cp) => (
              <li key={cp.id} className="flex items-center justify-between py-3 text-sm">
                <span>{cp.campaign.name}</span>
                <span className="badge">{cp.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
