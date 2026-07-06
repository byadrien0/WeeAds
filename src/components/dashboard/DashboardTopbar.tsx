'use client'

import { signOut } from 'next-auth/react'
import { LogOut } from 'lucide-react'
import { formatCents } from '@/lib/money'
import { NotificationBell } from '@/components/dashboard/NotificationBell'
import { MobileNav } from '@/components/dashboard/MobileNav'
import { publisherSections, advertiserSections } from '@/lib/dashboard-nav'

export function DashboardTopbar({
  userName,
  balanceCents,
  variant,
  isStaff,
}: {
  userName: string
  balanceCents: number
  variant: 'publisher' | 'advertiser'
  isStaff: boolean
}) {
  const sections = variant === 'advertiser' ? advertiserSections : publisherSections
  return (
    <header className="flex h-16 items-center justify-between border-b border-[var(--border)] px-4 sm:px-6">
      <div className="flex items-center gap-2">
        <MobileNav sections={sections} isStaff={isStaff} />
        <div className="text-sm text-muted">
          Bienvenue, <span className="font-semibold text-[var(--text)]">{userName}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="badge badge-success mr-1 hidden sm:inline-flex">{formatCents(balanceCents)}</div>
        <NotificationBell />
        <button onClick={() => signOut({ callbackUrl: '/' })} className="btn btn-ghost">
          <LogOut size={15} /> <span className="hidden sm:inline">Déconnexion</span>
        </button>
      </div>
    </header>
  )
}
