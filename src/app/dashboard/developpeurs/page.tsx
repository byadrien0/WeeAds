import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { PLATFORM_LABELS } from '@/lib/platforms'

export default async function DeveloperDashboardPage() {
  const user = await requireUser()
  const placements = await prisma.placement.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading-title text-2xl">Développeurs</h1>
        <p className="mt-1 text-sm text-muted">
          Gère tes clés API et consulte la{' '}
          <Link href="/developpeurs" className="text-[var(--brand)] underline">
            documentation complète
          </Link>
          .
        </p>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-xs text-subtle">
              <th className="p-4 font-medium">Placement</th>
              <th className="p-4 font-medium">Type</th>
              <th className="p-4 font-medium">Clé API</th>
              <th className="p-4 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {placements.map((p) => (
              <tr key={p.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-4 font-medium">{p.name}</td>
                <td className="p-4 text-muted">{PLATFORM_LABELS[p.type]}</td>
                <td className="p-4">
                  <code className="rounded bg-[var(--control)] px-1.5 py-0.5 text-xs">{p.apiKeyPrefix}…</code>
                </td>
                <td className="p-4">
                  <Link href={`/dashboard/placements/${p.id}`} className="text-xs text-[var(--brand)]">
                    Gérer <ArrowRight size={11} className="inline" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
