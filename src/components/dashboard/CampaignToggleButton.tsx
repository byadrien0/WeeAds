'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pause, Play } from 'lucide-react'

export function CampaignToggleButton({ campaignId, status }: { campaignId: string; status: 'ACTIVE' | 'PAUSED' }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    const res = await fetch(`/api/campaigns/${campaignId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: status === 'ACTIVE' ? 'pause' : 'resume' }),
    })
    setLoading(false)
    if (res.ok) router.refresh()
  }

  return (
    <button className="btn btn-secondary" onClick={toggle} disabled={loading}>
      {status === 'ACTIVE' ? <Pause size={15} /> : <Play size={15} />}
      {status === 'ACTIVE' ? 'Mettre en pause' : 'Reprendre'}
    </button>
  )
}
