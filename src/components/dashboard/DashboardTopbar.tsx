'use client'

import { signOut } from 'next-auth/react'
import { LogOut } from 'lucide-react'
import { formatCents } from '@/lib/money'

export function DashboardTopbar({
  userName,
  balanceCents,
}: {
  userName: string
  balanceCents: number
}) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-[var(--border)] px-6">
      <div className="text-sm text-muted">
        Bienvenue, <span className="font-semibold text-[var(--text)]">{userName}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="badge badge-success">{formatCents(balanceCents)}</div>
        <button onClick={() => signOut({ callbackUrl: '/' })} className="btn btn-ghost">
          <LogOut size={15} /> Déconnexion
        </button>
      </div>
    </header>
  )
}
