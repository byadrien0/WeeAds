import { Skeleton, StatCardSkeleton } from '@/components/Skeleton'

export default function AdminLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement du panneau admin">
      <Skeleton className="h-6 w-40" />
      <StatCardSkeleton />
      <div className="card p-5">
        <Skeleton className="h-4 w-40" />
        <div className="mt-4 space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  )
}
