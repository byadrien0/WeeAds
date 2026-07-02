import { requireUser } from '@/lib/session'
import { AdvertiserSidebar } from '@/components/advertiser/AdvertiserSidebar'
import { DashboardTopbar } from '@/components/dashboard/DashboardTopbar'

const STAFF_ROLES = ['SUPPORT', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']

export default async function AdvertiserLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()

  return (
    <div className="dashboard-shell">
      <AdvertiserSidebar isStaff={STAFF_ROLES.includes(user.role)} />
      <div className="flex min-h-screen flex-col">
        <DashboardTopbar userName={user.name || user.email || 'Utilisateur'} balanceCents={user.wallet?.balanceCents ?? 0} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
