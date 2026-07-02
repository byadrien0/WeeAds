'use client'

import { signIn } from 'next-auth/react'

const providers = [
  { id: 'discord', label: 'Continuer avec Discord' },
  { id: 'google', label: 'Continuer avec Google' },
  { id: 'twitch', label: 'Continuer avec Twitch' },
]

export function OAuthButtons({ callbackUrl }: { callbackUrl: string }) {
  return (
    <div className="grid gap-2">
      {providers.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => signIn(p.id, { callbackUrl })}
          className="btn btn-secondary w-full justify-center"
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}
