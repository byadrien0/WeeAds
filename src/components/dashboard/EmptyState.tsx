import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon: LucideIcon
  title: string
  description: string
  actionHref?: string
  actionLabel?: string
}) {
  return (
    <div className="card flex flex-col items-center gap-3 p-12 text-center">
      <Icon size={28} className="text-subtle" />
      <div className="section-title">{title}</div>
      <p className="max-w-sm text-sm text-muted">{description}</p>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="btn btn-primary mt-2">
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
