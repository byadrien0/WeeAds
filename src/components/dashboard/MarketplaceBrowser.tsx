'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { JoinCampaignCard } from '@/components/dashboard/JoinCampaignCard'
import { PLATFORM_LABELS, CAMPAIGN_TYPE_LABELS } from '@/lib/platforms'
import { formatCents } from '@/lib/money'

export interface MarketCampaign {
  id: string
  name: string
  type: string
  bidModel: string
  bidAmountCents: number
  headline: string | null
  body: string | null
  targetCategories: string[]
  targetPlatformTypes: string[]
  estimatedEarningCents: number // gain estimé /1000 imp. (CPM) ou /clic (CPC), boost inclus
}

type Placement = { id: string; name: string; type: string }

const FORMATS = Object.keys(CAMPAIGN_TYPE_LABELS)

export function MarketplaceBrowser({
  campaigns,
  placements,
}: {
  campaigns: MarketCampaign[]
  placements: Placement[]
}) {
  const [q, setQ] = useState('')
  const [platform, setPlatform] = useState('')
  const [format, setFormat] = useState('')
  const [sort, setSort] = useState<'earning' | 'recent'>('earning')
  const [onlyCompatible, setOnlyCompatible] = useState(false)

  const placementTypes = useMemo(() => new Set(placements.map((p) => p.type)), [placements])

  const filtered = useMemo(() => {
    let list = campaigns.filter((c) => {
      if (q && !`${c.name} ${c.headline ?? ''}`.toLowerCase().includes(q.toLowerCase())) return false
      if (platform && !c.targetPlatformTypes.includes(platform)) return false
      if (format && c.type !== format) return false
      if (onlyCompatible && !c.targetPlatformTypes.some((t) => placementTypes.has(t))) return false
      return true
    })
    list = [...list].sort((a, b) =>
      sort === 'earning' ? b.estimatedEarningCents - a.estimatedEarningCents : 0
    )
    return list
  }, [campaigns, q, platform, format, onlyCompatible, sort, placementTypes])

  const bestEarning = useMemo(
    () => filtered.reduce((m, c) => Math.max(m, c.estimatedEarningCents), 0),
    [filtered]
  )

  return (
    <div className="space-y-5">
      <div className="card sticky top-4 z-10 flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-[180px] flex-1">
          <label className="label">Rechercher</label>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <input className="input pl-9" placeholder="Nom, accroche…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Plateforme</label>
          <select className="select" value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option value="">Toutes</option>
            {Object.entries(PLATFORM_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Format</label>
          <select className="select" value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="">Tous</option>
            {FORMATS.map((f) => (
              <option key={f} value={f}>{CAMPAIGN_TYPE_LABELS[f]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Trier par</label>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as 'earning' | 'recent')}>
            <option value="earning">Gain estimé</option>
            <option value="recent">Plus récentes</option>
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-2 pb-2.5 text-sm text-muted">
          <input type="checkbox" checked={onlyCompatible} onChange={(e) => setOnlyCompatible(e.target.checked)} />
          Compatibles avec mes placements
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm">
        <span className="text-muted">
          <strong className="text-[var(--text)]">{filtered.length}</strong> campagne{filtered.length > 1 ? 's' : ''} disponible
          {filtered.length > 1 ? 's' : ''}
        </span>
        {bestEarning > 0 && (
          <span className="badge badge-success">Jusqu&apos;à {formatCents(bestEarning)} / diffusion</span>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="card p-8 text-center text-sm text-muted">Aucune campagne ne correspond à ces filtres.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <JoinCampaignCard
              key={c.id}
              campaign={c}
              eligiblePlacements={placements.filter((p) => c.targetPlatformTypes.includes(p.type))}
            />
          ))}
        </div>
      )}
    </div>
  )
}
