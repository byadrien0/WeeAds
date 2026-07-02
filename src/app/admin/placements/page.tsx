import { prisma } from '@/lib/prisma'
import { PlacementActions } from '@/components/admin/PlacementActions'
import { PLATFORM_LABELS } from '@/lib/platforms'

export default async function AdminPlacementsPage() {
  const placements = await prisma.placement.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  })

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Placements</h1>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-xs text-subtle">
              <th className="p-4 font-medium">Nom</th>
              <th className="p-4 font-medium">Propriétaire</th>
              <th className="p-4 font-medium">Type</th>
              <th className="p-4 font-medium">Statut</th>
              <th className="p-4 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {placements.map((p) => (
              <tr key={p.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-4 font-medium">{p.name}</td>
                <td className="p-4 text-muted">{p.user.name}</td>
                <td className="p-4 text-muted">{PLATFORM_LABELS[p.type]}</td>
                <td className="p-4"><span className="badge">{p.status}</span></td>
                <td className="p-4"><PlacementActions placementId={p.id} status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
