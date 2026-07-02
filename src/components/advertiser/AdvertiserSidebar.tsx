'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Megaphone,
  BarChart3,
  CreditCard,
  Settings,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { SpaceSwitcher } from '@/components/dashboard/SpaceSwitcher'

const nav = [
  { href: '/advertiser', label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: '/advertiser/campagnes', label: 'Mes campagnes', icon: Megaphone },
  { href: '/advertiser/rapports', label: 'Rapports', icon: BarChart3 },
  { href: '/advertiser/facturation', label: 'Facturation & crédit', icon: CreditCard },
  { href: '/dashboard/parametres', label: 'Paramètres', icon: Settings },
]

export function AdvertiserSidebar({ isStaff }: { isStaff: boolean }) {
  const pathname = usePathname()

  return (
    <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-elevated)] p-4 md:flex md:flex-col">
      <Link href="/" className="mb-6 flex items-center gap-2 px-2 font-display text-base font-extrabold">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-deep">
          <Zap size={14} className="text-mint" />
        </span>
        Adnow
      </Link>

      <SpaceSwitcher current="advertiser" />

      <nav className="flex-1 space-y-1">
        {nav.map((item) => {
          const active = item.href === '/advertiser' ? pathname === item.href : pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href} className={`dashboard-nav-item ${active ? 'active' : ''}`}>
              <item.icon size={16} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {isStaff && (
        <Link href="/admin" className="dashboard-nav-item mt-2 border-t border-[var(--border)] pt-4">
          <ShieldCheck size={16} />
          Panel admin
        </Link>
      )}
    </aside>
  )
}
