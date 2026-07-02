'use client'

import { useState } from 'react'
import { RefreshCw } from 'lucide-react'

export function RegenerateKeyButton({ placementId }: { placementId: string }) {
  const [key, setKey] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function regenerate() {
    if (!confirm("Régénérer la clé API ? L'ancienne clé cessera immédiatement de fonctionner.")) return
    setLoading(true)
    const res = await fetch(`/api/placements/${placementId}/regenerate-key`, { method: 'POST' })
    const data = await res.json()
    setLoading(false)
    if (res.ok) setKey(data.apiKey)
  }

  if (key) {
    return (
      <div className="rounded-control border border-[var(--border)] bg-[var(--control)] p-4">
        <p className="mb-2 text-xs text-muted">Nouvelle clé — copie-la maintenant, elle ne sera plus réaffichée :</p>
        <div className="break-all font-mono text-xs">{key}</div>
        <button className="btn btn-secondary mt-3" onClick={() => navigator.clipboard.writeText(key)}>
          Copier
        </button>
      </div>
    )
  }

  return (
    <button className="btn btn-secondary" onClick={regenerate} disabled={loading}>
      <RefreshCw size={14} /> {loading ? 'Régénération…' : 'Régénérer la clé'}
    </button>
  )
}
