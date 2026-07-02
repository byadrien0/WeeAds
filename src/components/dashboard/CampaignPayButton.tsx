'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Rocket } from 'lucide-react'

/**
 * Soumet la campagne à la modération en réservant le budget depuis le
 * portefeuille publicitaire. Redirige vers la facturation si le crédit manque.
 */
export function CampaignPayButton({ campaignId }: { campaignId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setLoading(true)
    setError(null)
    const res = await fetch(`/api/campaigns/${campaignId}/submit`, { method: 'POST' })
    const data = await res.json()
    setLoading(false)
    if (res.ok) {
      router.refresh()
      return
    }
    if (data.code === 'INSUFFICIENT_FUNDS') {
      router.push(`/advertiser/facturation?requis=${data.missingCents ?? ''}`)
      return
    }
    setError(data.error || 'Erreur lors de la soumission.')
  }

  return (
    <div>
      <button className="btn btn-primary" onClick={submit} disabled={loading}>
        <Rocket size={15} /> {loading ? 'Soumission…' : 'Réserver le budget et soumettre'}
      </button>
      {error && <p className="mt-2 text-sm text-[var(--danger-ink)]">{error}</p>}
    </div>
  )
}
