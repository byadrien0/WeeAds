import { prisma } from '@/lib/prisma'

export default async function AdminAuditPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { actor: { select: { name: true, email: true } } },
  })

  return (
    <div className="space-y-6">
      <h1 className="page-heading-title text-2xl">Journal d'audit</h1>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-xs text-subtle">
              <th className="p-4 font-medium">Acteur</th>
              <th className="p-4 font-medium">Action</th>
              <th className="p-4 font-medium">Cible</th>
              <th className="p-4 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-4">{l.actor?.name || 'Système'}</td>
                <td className="p-4"><code className="text-xs">{l.action}</code></td>
                <td className="p-4 text-muted text-xs">{l.targetType} · {l.targetId}</td>
                <td className="p-4 text-subtle text-xs">{new Date(l.createdAt).toLocaleString('fr-FR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
