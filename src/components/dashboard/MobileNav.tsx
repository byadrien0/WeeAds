'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavSection {
  label: string
  items: { href: string; label: string; icon: LucideIcon; exact?: boolean }[]
}

/**
 * Menu mobile des dashboards (hamburger + drawer coulissant).
 * Reçoit les mêmes sections que la sidebar desktop pour rester synchronisé.
 */
export function MobileNav({ sections, isStaff }: { sections: NavSection[]; isStaff: boolean }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Fermeture au clavier (Échap) + blocage du défilement de fond quand ouvert.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} className="btn btn-ghost px-2" aria-label="Ouvrir le menu">
        <Menu size={20} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu de navigation">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <div className="mb-5 flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2 font-display text-base font-extrabold" onClick={() => setOpen(false)}>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-deep">
                  <Zap size={14} className="text-mint" />
                </span>
                WeeAds
              </Link>
              <button onClick={() => setOpen(false)} className="btn btn-ghost px-2" aria-label="Fermer">
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 space-y-5">
              {sections.map((section) => (
                <div key={section.label}>
                  <div className="mb-1.5 px-3 text-[10.5px] font-bold uppercase tracking-[0.09em] text-subtle">
                    {section.label}
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={`dashboard-nav-item ${active ? 'active' : ''}`}
                        >
                          <item.icon size={16} />
                          {item.label}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {isStaff && (
              <Link href="/admin" onClick={() => setOpen(false)} className="dashboard-nav-item mt-2 border-t border-[var(--border)] pt-4">
                Panel admin
              </Link>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
