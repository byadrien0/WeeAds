'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Loader2, RefreshCw } from 'lucide-react'

/**
 * Test d'intégration en direct : attend le premier ping du plugin/SDK et
 * passe au vert en temps réel (poll toutes les 4 s), façon Stripe/Segment.
 */
export function LiveIntegrationTest({
  placementId,
  initialLastSeenAt,
}: {
  placementId: string
  initialLastSeenAt: string | null
}) {
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(initialLastSeenAt)
  const [checking, setChecking] = useState(false)

  const isLive =
    lastSeenAt !== null && Date.now() - new Date(lastSeenAt).getTime() < 10 * 60 * 1000

  useEffect(() => {
    if (isLive) return
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/placements/${placementId}`)
        if (!res.ok) return
        const data = await res.json()
        if (data.placement?.lastSeenAt) setLastSeenAt(data.placement.lastSeenAt)
      } catch {
        // Réseau instable : on réessaie au tick suivant.
      }
    }, 4000)
    return () => clearInterval(interval)
  }, [placementId, isLive])

  async function checkNow() {
    setChecking(true)
    try {
      const res = await fetch(`/api/placements/${placementId}`)
      const data = await res.json()
      if (data.placement?.lastSeenAt) setLastSeenAt(data.placement.lastSeenAt)
    } finally {
      setChecking(false)
    }
  }

  if (isLive) {
    return (
      <div className="flex items-center gap-3 rounded-control border border-[var(--success-border)] bg-[var(--success-bg)] p-4">
        <CheckCircle2 size={20} className="shrink-0 text-[var(--success-ink)]" />
        <div>
          <p className="text-sm font-semibold text-[var(--success-ink)]">Intégration active</p>
          <p className="text-xs text-[var(--success-ink)] opacity-80">
            Dernier ping : {new Date(lastSeenAt!).toLocaleString('fr-FR')} — ton placement reçoit les campagnes.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-control border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4">
      <Loader2 size={20} className="shrink-0 animate-spin text-[var(--warning-ink)]" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-[var(--warning-ink)]">
          En attente de ton premier ping…
        </p>
        <p className="text-xs text-[var(--warning-ink)] opacity-80">
          {lastSeenAt
            ? `Dernier ping : ${new Date(lastSeenAt).toLocaleString('fr-FR')} (plus de 10 min). Vérifie que ton intégration tourne.`
            : 'Installe le plugin/SDK avec ta clé API ci-dessous : cette carte passera au vert automatiquement dès le premier appel.'}
        </p>
      </div>
      <button className="btn btn-ghost shrink-0 text-xs" onClick={checkNow} disabled={checking}>
        <RefreshCw size={13} className={checking ? 'animate-spin' : ''} /> Vérifier
      </button>
    </div>
  )
}
