import { Skeleton, StatCardSkeleton } from '@/components/Skeleton'

export default function AdvertiserLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement de l'espace annonceur">
      <div>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>
      <StatCardSkeleton />
      <div className="card p-5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-4 h-56 w-full" />
      </div>
    </div>
  )
}
