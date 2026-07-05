import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { UserActions } from '@/components/admin/UserActions'
import { AdminSearch } from '@/components/admin/AdminSearch'
import type { Prisma } from '@prisma/client'

const PAGE_SIZE = 50

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { q?: string; page?: string }
}) {
  const q = (searchParams.q || '').trim()
  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1)

  const where: Prisma.UserWhereInput = q
    ? { OR: [{ email: { contains: q, mode: 'insensitive' } }, { name: { contains: q, mode: 'insensitive' } }] }
    : {}

  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: 'desc' }, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    prisma.user.count({ where }),
  ])
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-heading-title text-2xl">Utilisateurs</h1>
        <span className="text-sm text-muted">{total} compte(s)</span>
      </div>

      <AdminSearch placeholder="Rechercher par email ou nom…" basePath="/admin/utilisateurs" />

      <div className="card overflow-x-auto">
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
            {users.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-muted">Aucun utilisateur trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <Link
            href={`/admin/utilisateurs?${new URLSearchParams({ ...(q ? { q } : {}), page: String(page - 1) })}`}
            className={`btn btn-ghost text-xs ${page <= 1 ? 'pointer-events-none opacity-40' : ''}`}
          >
            ← Précédent
          </Link>
          <span className="text-xs text-subtle">Page {page} / {totalPages}</span>
          <Link
            href={`/admin/utilisateurs?${new URLSearchParams({ ...(q ? { q } : {}), page: String(page + 1) })}`}
            className={`btn btn-ghost text-xs ${page >= totalPages ? 'pointer-events-none opacity-40' : ''}`}
          >
            Suivant →
          </Link>
        </div>
      )}
    </div>
  )
}
