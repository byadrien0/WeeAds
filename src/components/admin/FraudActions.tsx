'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function FraudSignalResolveButton({ signalId }: { signalId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function resolve() {
    setLoading(true)
    await fetch('/api/admin/fraud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'resolve_signal', signalId }),
    })
    setLoading(false)
    router.refresh()
  }

  return (
    <button className="btn btn-ghost text-xs" onClick={resolve} disabled={loading}>
      {loading ? '…' : 'Marquer traité'}
    </button>
  )
}

export function HeldEntryActions({ entryId }: { entryId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function act(action: 'release_entry' | 'confiscate_entry') {
    if (action === 'confiscate_entry' && !confirm('Confisquer définitivement ces gains ?')) return
    setLoading(action)
    await fetch('/api/admin/fraud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, entryId }),
    })
    setLoading(null)
    router.refresh()
  }

  return (
    <div className="flex gap-2">
      <button className="btn btn-secondary px-3 py-1.5 text-xs" onClick={() => act('release_entry')} disabled={loading !== null}>
        {loading === 'release_entry' ? '…' : 'Libérer'}
      </button>
      <button className="btn btn-danger px-3 py-1.5 text-xs" onClick={() => act('confiscate_entry')} disabled={loading !== null}>
        {loading === 'confiscate_entry' ? '…' : 'Confisquer'}
      </button>
    </div>
  )
}
