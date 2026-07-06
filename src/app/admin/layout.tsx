import Link from 'next/link'
import { LayoutDashboard, Megaphone, Users, Gamepad2, Banknote, ScrollText, Flag, Zap, ShieldAlert } from 'lucide-react'
import { requireStaff } from '@/lib/session'

// Le back-office affiche des données de modération temps réel : jamais de
// pré-rendu statique au build (sinon snapshots périmés + accès DB au build).
export const dynamic = 'force-dynamic'

const nav = [
  { href: '/admin', label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: '/admin/campagnes', label: 'Modération campagnes', icon: Megaphone },
  { href: '/admin/utilisateurs', label: 'Utilisateurs', icon: Users },
  { href: '/admin/placements', label: 'Placements', icon: Gamepad2 },
  { href: '/admin/retraits', label: 'Retraits', icon: Banknote },
  { href: '/admin/fraude', label: 'Anti-fraude', icon: ShieldAlert },
  { href: '/admin/audit', label: 'Journal d\'audit', icon: ScrollText },
  { href: '/admin/feature-flags', label: 'Feature flags', icon: Flag },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireStaff()

  return (
    <div className="dashboard-shell">
      <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-elevated)] p-4 md:flex md:flex-col">
        <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2 font-display text-base font-extrabold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-deep">
            <Zap size={14} className="text-mint" />
          </span>
          WeeAds Admin
        </Link>
        <nav className="flex-1 space-y-1">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="dashboard-nav-item">
              <item.icon size={16} />
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/dashboard" className="dashboard-nav-item mt-2 border-t border-[var(--border)] pt-4">
          Retour au tableau de bord
        </Link>
      </aside>
      <main className="p-6">{children}</main>
    </div>
  )
}
