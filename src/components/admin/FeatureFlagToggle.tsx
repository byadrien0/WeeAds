'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function FeatureFlagToggle({ flagKey, enabled, rolloutPercent }: { flagKey: string; enabled: boolean; rolloutPercent: number }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    await fetch('/api/admin/feature-flags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: flagKey, enabled: !enabled, rolloutPercent }),
    })
    setLoading(false)
    router.refresh()
  }

  return (
    <button className={`btn ${enabled ? 'btn-primary' : 'btn-secondary'}`} disabled={loading} onClick={toggle}>
      {enabled ? 'Activé' : 'Désactivé'}
    </button>
  )
}
