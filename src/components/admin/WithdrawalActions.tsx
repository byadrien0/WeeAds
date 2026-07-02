'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function WithdrawalActions({ withdrawalId, status }: { withdrawalId: string; status: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function act(action: string) {
    setLoading(true)
    const res = await fetch(`/api/admin/withdrawals/${withdrawalId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    setLoading(false)
    if (res.ok) router.refresh()
  }

  return (
    <div className="flex gap-2">
      {status === 'PENDING' && (
        <button className="btn btn-secondary" disabled={loading} onClick={() => act('approve')}>
          Approuver
        </button>
      )}
      {(status === 'PENDING' || status === 'APPROVED') && (
        <button className="btn btn-primary" disabled={loading} onClick={() => act('mark_paid')}>
          Marquer payé
        </button>
      )}
      {status === 'PENDING' && (
        <button className="btn btn-danger" disabled={loading} onClick={() => act('reject')}>
          Refuser
        </button>
      )}
    </div>
  )
}
