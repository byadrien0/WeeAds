'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X } from 'lucide-react'

export function ModerateCampaignButtons({ campaignId }: { campaignId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function moderate(action: 'approve' | 'reject') {
    let reason: string | undefined
    if (action === 'reject') {
      reason = prompt('Raison du refus :') || undefined
      if (!reason) return
    }
    setLoading(true)
    const res = await fetch(`/api/admin/campaigns/${campaignId}/moderate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, reason }),
    })
    setLoading(false)
    if (res.ok) router.refresh()
  }

  return (
    <div className="flex gap-2">
      <button className="btn btn-secondary" disabled={loading} onClick={() => moderate('approve')}>
        <Check size={14} /> Approuver
      </button>
      <button className="btn btn-danger" disabled={loading} onClick={() => moderate('reject')}>
        <X size={14} /> Refuser
      </button>
    </div>
  )
}
