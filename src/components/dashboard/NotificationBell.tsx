'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell } from 'lucide-react'

interface Notif {
  id: string
  level: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'
  message: string
  read: boolean
  createdAt: string
}

const DOT: Record<Notif['level'], string> = {
  INFO: 'bg-[var(--info-ink)]',
  SUCCESS: 'bg-[var(--success-ink)]',
  WARNING: 'bg-[var(--warning-ink)]',
  ERROR: 'bg-[var(--danger-ink)]',
}

function timeAgo(date: string) {
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000)
  if (mins < 1) return "à l'instant"
  if (mins < 60) return `il y a ${mins} min`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `il y a ${hrs} h`
  return `il y a ${Math.floor(hrs / 24)} j`
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [notifs, setNotifs] = useState<Notif[]>([])
  const [unread, setUnread] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  async function load() {
    try {
      const res = await fetch('/api/notifications')
      if (!res.ok) return
      const data = await res.json()
      setNotifs(data.notifications)
      setUnread(data.unread)
    } catch {
      // silencieux : la cloche n'est jamais bloquante
    }
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 60_000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  async function toggle() {
    const next = !open
    setOpen(next)
    if (next && unread > 0) {
      await fetch('/api/notifications', { method: 'PATCH' }).catch(() => {})
      setUnread(0)
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        className="btn btn-ghost relative px-3"
        aria-label={`Notifications${unread > 0 ? ` (${unread} non lues)` : ''}`}
        aria-expanded={open}
      >
        <Bell size={17} />
        {unread > 0 && (
          <span className="absolute right-1.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--danger-ink)] px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-card border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-md)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <span className="section-title text-sm">Notifications</span>
            <Link href="/dashboard/notifications" className="text-xs text-[var(--mint-strong)] hover:underline" onClick={() => setOpen(false)}>
              Tout voir
            </Link>
          </div>
          {notifs.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">Aucune notification.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-[var(--border)] overflow-y-auto">
              {notifs.map((n) => (
                <li key={n.id} className={`flex gap-3 px-4 py-3 text-sm ${n.read ? '' : 'bg-[var(--mint-soft)]/40'}`}>
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT[n.level]}`} />
                  <div className="min-w-0">
                    <p className="leading-snug">{n.message}</p>
                    <p className="mt-0.5 text-xs text-subtle">{timeAgo(n.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
