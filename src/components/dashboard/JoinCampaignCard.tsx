'use client'

import { useState } from 'react'
import { formatCents } from '@/lib/money'
import { CAMPAIGN_TYPE_LABELS } from '@/lib/platforms'

type Placement = { id: string; name: string; type: string }

export function JoinCampaignCard({
  campaign,
  eligiblePlacements,
}: {
  campaign: {
    id: string
    name: string
    type: string
    bidModel: string
    bidAmountCents: number
    headline: string | null
    body: string | null
    targetCategories: string[]
    estimatedEarningCents?: number
  }
  eligiblePlacements: Placement[]
}) {
  const [placementId, setPlacementId] = useState(eligiblePlacements[0]?.id || '')
  const [status, setStatus] = useState<'idle' | 'loading' | 'joined' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function join() {
    if (!placementId) return
    setStatus('loading')
    const res = await fetch(`/api/campaigns/${campaign.id}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ placementId }),
    })
    const data = await res.json()
    if (!res.ok) {
      setStatus('error')
      setMessage(data.error || 'Erreur')
      return
    }
    setStatus('joined')
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <span className="badge badge-brand">{CAMPAIGN_TYPE_LABELS[campaign.type]}</span>
        <span className="badge">
          {formatCents(campaign.bidAmountCents)} / {campaign.bidModel}
        </span>
      </div>
      <div className="section-title mt-3">{campaign.name}</div>
      {campaign.headline && <p className="mt-1 text-sm font-medium">{campaign.headline}</p>}
      {campaign.body && <p className="mt-1 text-sm text-muted">{campaign.body}</p>}

      {campaign.targetCategories.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {campaign.targetCategories.map((c) => (
            <span key={c} className="badge">
              {c}
            </span>
          ))}
        </div>
      )}

      {campaign.estimatedEarningCents !== undefined && campaign.estimatedEarningCents > 0 && (
        <div className="mt-3 rounded-control bg-mint-soft px-3 py-2 text-sm">
          <span className="font-bold text-deep">≈ {formatCents(campaign.estimatedEarningCents)}</span>
          <span className="text-deep/70"> pour toi / {campaign.bidModel === 'CPM' ? '1000 impressions' : 'clic'} (boost inclus)</span>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2">
        {eligiblePlacements.length === 0 ? (
          <p className="text-xs text-subtle">Aucun placement éligible actif.</p>
        ) : status === 'joined' ? (
          <span className="badge badge-success">Rejoint ✓</span>
        ) : (
          <>
            <select className="select" value={placementId} onChange={(e) => setPlacementId(e.target.value)}>
              {eligiblePlacements.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button className="btn btn-primary shrink-0" onClick={join} disabled={status === 'loading'}>
              {status === 'loading' ? '…' : 'Rejoindre'}
            </button>
          </>
        )}
      </div>
      {status === 'error' && <p className="mt-2 text-xs text-[var(--danger-ink)]">{message}</p>}
    </div>
  )
}
