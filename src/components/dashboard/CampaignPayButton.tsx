'use client'

import { useState } from 'react'
import { CreditCard } from 'lucide-react'

export function CampaignPayButton({ campaignId }: { campaignId: string }) {
  const [loading, setLoading] = useState(false)

  async function pay() {
    setLoading(true)
    const res = await fetch(`/api/campaigns/${campaignId}/checkout`, { method: 'POST' })
    const data = await res.json()
    setLoading(false)
    if (res.ok && data.url) {
      window.location.href = data.url
    } else {
      alert(data.error || 'Erreur lors de la création du paiement.')
    }
  }

  return (
    <button className="btn btn-primary" onClick={pay} disabled={loading}>
      <CreditCard size={15} /> {loading ? 'Redirection…' : 'Payer et lancer la campagne'}
    </button>
  )
}
