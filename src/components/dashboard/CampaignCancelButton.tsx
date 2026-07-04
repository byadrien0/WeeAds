'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { XCircle } from 'lucide-react'

/**
 * Annule définitivement une campagne : le budget non dépensé est recrédité
 * sur le portefeuille publicitaire. Irréversible.
 */
export function CampaignCancelButton({ campaignId }: { campaignId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function cancel() {
    if (!confirm('Annuler définitivement cette campagne ? Le budget non dépensé sera recrédité sur ton portefeuille.')) return
    setLoading(true)
    setError(null)
    const res = await fetch(`/api/campaigns/${campaignId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel' }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Erreur lors de l\'annulation.')
      return
    }
    router.refresh()
  }

  return (
    <div className="text-right">
      <button className="btn btn-danger" onClick={cancel} disabled={loading}>
        <XCircle size={15} /> {loading ? 'Annulation…' : 'Annuler la campagne'}
      </button>
      {error && <p className="mt-2 text-sm text-[var(--danger-ink)]">{error}</p>}
    </div>
  )
}
