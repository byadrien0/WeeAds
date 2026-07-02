import { prisma } from '@/lib/prisma'
import { UserActions } from '@/components/admin/UserActions'

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 100 })

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Utilisateurs</h1>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-xs text-subtle">
              <th className="p-4 font-medium">Nom</th>
              <th className="p-4 font-medium">Email</th>
              <th className="p-4 font-medium">Rôle</th>
              <th className="p-4 font-medium">Statut</th>
              <th className="p-4 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-4 font-medium">{u.name}</td>
                <td className="p-4 text-muted">{u.email}</td>
                <td className="p-4"><span className="badge">{u.role}</span></td>
                <td className="p-4">
                  {u.banned ? <span className="badge badge-danger">Banni</span> : <span className="badge badge-success">Actif</span>}
                </td>
                <td className="p-4">{u.role !== 'SUPER_ADMIN' && <UserActions userId={u.id} banned={u.banned} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
