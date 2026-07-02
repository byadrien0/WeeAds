'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function UserActions({ userId, banned }: { userId: string; banned: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function act(action: string, extra?: Record<string, unknown>) {
    setLoading(true)
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...extra }),
    })
    setLoading(false)
    if (res.ok) router.refresh()
  }

  return (
    <div className="flex gap-2">
      {banned ? (
        <button className="btn btn-secondary" disabled={loading} onClick={() => act('unban')}>
          Réactiver
        </button>
      ) : (
        <button className="btn btn-danger" disabled={loading} onClick={() => act('ban', { reason: prompt('Raison ?') })}>
          Bannir
        </button>
      )}
    </div>
  )
}
