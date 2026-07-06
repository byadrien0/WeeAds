import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Chargement">
      <Loader2 className="animate-spin text-subtle" size={28} />
    </div>
  )
}
