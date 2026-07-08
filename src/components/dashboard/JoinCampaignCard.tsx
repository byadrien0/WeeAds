'use client'

import { useState } from 'react'
import { MessageSquare, Image as ImageIcon, Video, Gift, TrendingUp, Check, type LucideIcon } from 'lucide-react'
import { formatCents } from '@/lib/money'
import { CAMPAIGN_TYPE_LABELS } from '@/lib/platforms'
import { useToast } from '@/components/Toast'

type Placement = { id: string; name: string; type: string }

/** Icône + teinte par format de campagne. */
const FORMAT_META: Record<string, { icon: LucideIcon; tint: string }> = {
  TEXT: { icon: MessageSquare, tint: '#2563eb' },
  IMAGE_BANNER: { icon: ImageIcon, tint: '#7c3aed' },
  VIDEO: { icon: Video, tint: '#dc2626' },
  OFFER: { icon: Gift, tint: '#16a34a' },
}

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
  const toast = useToast()
  const [placementId, setPlacementId] = useState(eligiblePlacements[0]?.id || '')
  const [status, setStatus] = useState<'idle' | 'loading' | 'joined' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const meta = FORMAT_META[campaign.type] ?? FORMAT_META.TEXT
  const Icon = meta.icon
  const per = campaign.bidModel === 'CPM' ? '1000 impressions' : 'clic'

  async function join() {
    if (!placementId) return
    setStatus('loading')
    try {
      const res = await fetch(`/api/campaigns/${campaign.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ placementId }),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus('error')
        setMessage(data.error || 'Erreur')
        toast(data.error || 'Impossible de rejoindre cette campagne.', 'error')
        return
      }
      setStatus('joined')
      toast(`Campagne « ${campaign.name} » rejointe.`, 'success')
    } catch {
      setStatus('error')
      setMessage('Réseau indisponible.')
    }
  }

  return (
    <div className="card card-hover flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ background: `${meta.tint}1a`, color: meta.tint }}
        >
          <Icon size={19} />
        </span>
        <span className="badge">
          {formatCents(campaign.bidAmountCents)} · {campaign.bidModel}
        </span>
      </div>

      <div className="section-title mt-3">{campaign.name}</div>
      <span className="badge badge-brand mt-1 self-start text-[11px]">{CAMPAIGN_TYPE_LABELS[campaign.type]}</span>
      {campaign.headline && <p className="mt-2 text-sm font-medium">{campaign.headline}</p>}
      {campaign.body && <p className="mt-1 line-clamp-2 text-sm text-muted">{campaign.body}</p>}

      {campaign.targetCategories.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {campaign.targetCategories.slice(0, 4).map((c) => (
            <span key={c} className="badge text-[11px]">
              {c}
            </span>
          ))}
        </div>
      )}

      {campaign.estimatedEarningCents !== undefined && campaign.estimatedEarningCents > 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-control bg-mint-soft px-3 py-2.5">
          <TrendingUp size={16} className="shrink-0 text-deep" />
          <div className="text-sm leading-tight">
            <span className="font-bold text-deep">≈ {formatCents(campaign.estimatedEarningCents)}</span>
            <span className="text-deep/70"> pour toi / {per}</span>
            <span className="block text-[11px] text-deep/60">boost inclus</span>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-4">
        {eligiblePlacements.length === 0 ? (
          <p className="text-xs text-subtle">Aucun placement éligible actif.</p>
        ) : status === 'joined' ? (
          <span className="badge badge-success">
            <Check size={13} /> Rejoint
          </span>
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
