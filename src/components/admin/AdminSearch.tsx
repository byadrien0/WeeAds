'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

/** Champ de recherche admin — met à jour ?q= et repart page 1. */
export function AdminSearch({ placeholder, basePath }: { placeholder: string; basePath: string }) {
  const router = useRouter()
  const [q, setQ] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    router.push(q.trim() ? `${basePath}?q=${encodeURIComponent(q.trim())}` : basePath)
  }

  return (
    <form onSubmit={submit} className="relative max-w-md">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
      <input className="input pl-9" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
    </form>
  )
}
