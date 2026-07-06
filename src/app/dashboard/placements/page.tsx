import Link from 'next/link'
import { Gamepad2, Plus } from 'lucide-react'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { PLATFORM_LABELS } from '@/lib/platforms'

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'badge-warning',
  ACTIVE: 'badge-success',
  SUSPENDED: 'badge-danger',
  REJECTED: 'badge-danger',
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'En attente',
  ACTIVE: 'Actif',
  SUSPENDED: 'Suspendu',
  REJECTED: 'Rejeté',
}

export default async function PlacementsPage() {
  const user = await requireUser()
  const placements = await prisma.placement.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { boostProfile: true },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-heading-title text-2xl">Mes placements</h1>
          <p className="mt-1 text-sm text-muted">Serveurs, sites, apps et Discord connectés à WeeAds.</p>
        </div>
        <Link href="/dashboard/placements/nouveau" className="btn btn-primary">
          <Plus size={15} /> Nouveau placement
        </Link>
      </div>

      {placements.length === 0 ? (
        <EmptyState
          icon={Gamepad2}
          title="Aucun placement pour l'instant"
          description="Crée ton premier placement pour obtenir une clé API et commencer à diffuser des campagnes."
          actionHref="/dashboard/placements/nouveau"
          actionLabel="Créer un placement"
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs text-subtle">
                <th className="p-4 font-medium">Nom</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Statut</th>
                <th className="p-4 font-medium">Boost</th>
                <th className="p-4 font-medium">Créé le</th>
              </tr>
            </thead>
            <tbody>
              {placements.map((p) => (
                <tr key={p.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--card-hover)]">
                  <td className="p-4">
                    <Link href={`/dashboard/placements/${p.id}`} className="font-medium hover:text-[var(--brand)]">
                      {p.name}
                    </Link>
                  </td>
                  <td className="p-4 text-muted">{PLATFORM_LABELS[p.type]}</td>
                  <td className="p-4">
                    <span className={`badge ${STATUS_BADGE[p.status]}`}>{STATUS_LABEL[p.status]}</span>
                  </td>
                  <td className="p-4 text-muted">×{(p.boostProfile?.multiplier ?? 1).toFixed(2)}</td>
                  <td className="p-4 text-subtle">{new Date(p.createdAt).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
