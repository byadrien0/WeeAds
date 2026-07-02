import { requireUser } from '@/lib/session'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'
import { DashboardTopbar } from '@/components/dashboard/DashboardTopbar'

const STAFF_ROLES = ['SUPPORT', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()

  return (
    <div className="dashboard-shell">
      <DashboardSidebar isStaff={STAFF_ROLES.includes(user.role)} />
      <div className="flex min-h-screen flex-col">
        <DashboardTopbar userName={user.name || user.email || 'Utilisateur'} balanceCents={user.wallet?.balanceCents ?? 0} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
