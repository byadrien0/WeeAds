import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { Bell } from 'lucide-react'

const LEVEL_BADGE: Record<string, string> = {
  INFO: 'badge-info',
  SUCCESS: 'badge-success',
  WARNING: 'badge-warning',
  ERROR: 'badge-danger',
}

export default async function NotificationsPage() {
  const user = await requireUser()
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Notifications</h1>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="Aucune notification" description="Tu seras notifié ici des événements importants sur ton compte." />
      ) : (
        <div className="card divide-y divide-[var(--border)]">
          {notifications.map((n) => (
            <div key={n.id} className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <span className={`badge ${LEVEL_BADGE[n.level]}`}>{n.level}</span>
                <span className={`text-sm ${n.read ? 'text-muted' : 'font-medium'}`}>{n.message}</span>
              </div>
              <span className="shrink-0 text-xs text-subtle">{new Date(n.createdAt).toLocaleString('fr-FR')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
