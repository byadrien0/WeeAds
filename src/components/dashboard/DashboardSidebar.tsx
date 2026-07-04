'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Gamepad2,
  Store,
  Wallet,
  TrendingUp,
  BarChart3,
  Users,
  Code2,
  Settings,
  ShieldCheck,
  Plug,
  Zap,
} from 'lucide-react'
import { SpaceSwitcher } from '@/components/dashboard/SpaceSwitcher'

const sections = [
  {
    label: 'Pilotage',
    items: [
      { href: '/dashboard', label: "Vue d'ensemble", icon: LayoutDashboard, exact: true },
      { href: '/dashboard/rapports', label: 'Rapports', icon: BarChart3 },
    ],
  },
  {
    label: 'Monétisation',
    items: [
      { href: '/dashboard/placements', label: 'Mes placements', icon: Gamepad2 },
      { href: '/dashboard/marketplace', label: 'Marketplace', icon: Store },
      { href: '/dashboard/boost', label: 'Boost', icon: TrendingUp },
      { href: '/dashboard/portefeuille', label: 'Portefeuille', icon: Wallet },
    ],
  },
  {
    label: 'Croissance',
    items: [
      { href: '/dashboard/affiliation', label: 'Affiliation', icon: Users },
      { href: '/plateformes', label: 'Intégrations', icon: Plug },
      { href: '/dashboard/developpeurs', label: 'Développeurs', icon: Code2 },
    ],
  },
  {
    label: 'Compte',
    items: [
      // Les notifications vivent dans la cloche topbar (page complète via « Tout voir »).
      { href: '/dashboard/parametres', label: 'Paramètres', icon: Settings },
    ],
  },
]

export function DashboardSidebar({ isStaff }: { isStaff: boolean }) {
  const pathname = usePathname()

  return (
    <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-elevated)] p-4 md:flex md:flex-col">
      <Link href="/" className="mb-5 flex items-center gap-2 px-2 font-display text-base font-extrabold">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-deep">
          <Zap size={14} className="text-mint" />
        </span>
        Adnow
      </Link>

      <SpaceSwitcher current="publisher" />

      <nav className="flex-1 space-y-5 overflow-y-auto">
        {sections.map((section) => (
          <div key={section.label}>
            <div className="mb-1.5 px-3 text-[10.5px] font-bold uppercase tracking-[0.09em] text-subtle">
              {section.label}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
                return (
                  <Link key={item.href} href={item.href} className={`dashboard-nav-item ${active ? 'active' : ''}`}>
                    <item.icon size={16} />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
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
