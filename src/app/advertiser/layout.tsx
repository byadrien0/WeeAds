import { requireUser } from '@/lib/session'
import { AdvertiserSidebar } from '@/components/advertiser/AdvertiserSidebar'
import { DashboardTopbar } from '@/components/dashboard/DashboardTopbar'
import { advertiserSections } from '@/lib/dashboard-nav'

const STAFF_ROLES = ['SUPPORT', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']

export default async function AdvertiserLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const isStaff = STAFF_ROLES.includes(user.role)

  return (
    <div className="dashboard-shell">
      <AdvertiserSidebar isStaff={isStaff} />
      <div className="flex min-h-screen flex-col">
        <DashboardTopbar
          userName={user.name || user.email || 'Utilisateur'}
          balanceCents={user.wallet?.balanceCents ?? 0}
          sections={advertiserSections}
          isStaff={isStaff}
        />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
