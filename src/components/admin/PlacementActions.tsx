'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function PlacementActions({ placementId, status }: { placementId: string; status: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function act(action: string) {
    setLoading(true)
    const res = await fetch(`/api/admin/placements/${placementId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    setLoading(false)
    if (res.ok) router.refresh()
  }

  return (
    <div className="flex gap-2">
      {status !== 'ACTIVE' && (
        <button className="btn btn-secondary" disabled={loading} onClick={() => act('activate')}>
          Activer
        </button>
      )}
      {status !== 'SUSPENDED' && (
        <button className="btn btn-danger" disabled={loading} onClick={() => act('suspend')}>
          Suspendre
        </button>
      )}
    </div>
  )
}
