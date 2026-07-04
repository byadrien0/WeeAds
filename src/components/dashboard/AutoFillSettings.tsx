'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Zap } from 'lucide-react'

/**
 * Auto-fill : le placement rejoint automatiquement toutes les campagnes
 * éligibles (type + pays) dont l'enchère CPM atteint le minimum choisi.
 */
export function AutoFillSettings({
  placementId,
  enabled,
  minBidCents,
}: {
  placementId: string
  enabled: boolean
  minBidCents: number | null
}) {
  const router = useRouter()
  const [isEnabled, setIsEnabled] = useState(enabled)
  const [minEuros, setMinEuros] = useState(minBidCents != null ? minBidCents / 100 : 1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(next: { autoFillEnabled?: boolean; autoFillMinBidCents?: number | null }) {
    setSaving(true)
    setError(null)
    const res = await fetch(`/api/placements/${placementId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    })
    setSaving(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'Erreur lors de la sauvegarde.')
      return
    }
    router.refresh()
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-[var(--mint-strong)]" />
          <span className="section-title">Auto-fill — revenu passif</span>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={isEnabled}
            disabled={saving}
            onChange={(e) => {
              setIsEnabled(e.target.checked)
              save({ autoFillEnabled: e.target.checked })
            }}
          />
          Activé
        </label>
      </div>
      <p className="mt-2 text-sm text-muted">
        Ton placement rejoint automatiquement chaque nouvelle campagne compatible (plateforme + pays) dont
        l&apos;enchère atteint ton minimum — plus besoin de passer par la marketplace.
      </p>

      {isEnabled && (
        <div className="mt-4 flex items-end gap-3">
          <div className="max-w-[220px]">
            <label className="label">Enchère CPM minimale (€ / 1000 impressions)</label>
            <input
              type="number"
              min={0}
              step={0.5}
              className="input"
              value={minEuros}
              onChange={(e) => setMinEuros(Number(e.target.value))}
            />
          </div>
          <button
            className="btn btn-secondary"
            disabled={saving}
            onClick={() => save({ autoFillMinBidCents: Math.round(minEuros * 100) })}
          >
            {saving ? 'Sauvegarde…' : 'Enregistrer'}
          </button>
        </div>
      )}
      {error && <p className="mt-2 text-sm text-[var(--danger-ink)]">{error}</p>}
    </div>
  )
}
