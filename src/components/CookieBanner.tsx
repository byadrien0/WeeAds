'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const CONSENT_KEY = 'weeads_cookie_consent'

export function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY)
    if (!stored) setVisible(true)
  }, [])

  function choose(value: 'accepted' | 'rejected') {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ value, ts: Date.now() }))
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-panel border border-[var(--border)] bg-[var(--surface)] p-5 shadow-lg sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-muted">
          Nous utilisons des cookies essentiels au fonctionnement du site et, avec ton accord, des cookies de
          mesure d'audience. En savoir plus dans notre{' '}
          <Link href="/legal/cookies" className="underline">
            politique de cookies
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button className="btn btn-secondary" onClick={() => choose('rejected')}>
            Refuser
          </button>
          <button className="btn btn-primary" onClick={() => choose('accepted')}>
            Accepter
          </button>
        </div>
      </div>
    </div>
  )
}
