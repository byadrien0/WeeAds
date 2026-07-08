'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signIn, useSession } from 'next-auth/react'
import { AuthShell } from '@/components/marketing/AuthShell'
import { OAuthButtons } from '@/components/OAuthButtons'

export default function InscriptionPage() {
  return (
    <Suspense fallback={null}>
      <InscriptionForm />
    </Suspense>
  )
}

function InscriptionForm() {
  const router = useRouter()
  const params = useSearchParams()
  const referralCode = params.get('ref') || undefined

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const { status } = useSession()
  useEffect(() => {
    if (status === 'authenticated') router.replace('/dashboard')
  }, [status, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, referralCode }),
    })
    const data = await res.json()

    if (!res.ok) {
      setLoading(false)
      setError(data.error || 'Une erreur est survenue.')
      return
    }

    const signInRes = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)

    if (signInRes?.error) {
      router.push('/connexion')
      return
    }
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <AuthShell
      eyebrow="Nouvelle génération de régie"
      title={<>Ton audience vaut de l&apos;argent. Encaisse-la.</>}
      bullets={[
        'Monétise serveurs de jeu, sites, apps et Discord',
        'Ou lance des campagnes ciblées vers une audience engagée',
        'Sans frais d’intégration, retrait dès 10 €',
      ]}
    >
      <div>
        <h1 className="page-heading-title text-3xl">Créer un compte</h1>
        <p className="mt-1.5 text-sm text-muted">Rejoins WeeAds en tant qu&apos;annonceur ou éditeur.</p>

        <div className="mt-7">
          <OAuthButtons callbackUrl="/dashboard" />
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-subtle">
          <div className="h-px flex-1 bg-[var(--border)]" />
          ou
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Nom</label>
              <input required className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                required
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label">Mot de passe</label>
              <input
                type="password"
                required
                minLength={10}
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              <p className="mt-1.5 text-xs text-subtle">10 caractères minimum, avec majuscule, minuscule et chiffre.</p>
            </div>

            {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center">
            {loading ? 'Création…' : 'Créer mon compte'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-subtle">
          En créant un compte, tu acceptes nos{' '}
          <Link href="/legal/cgu" className="underline">
            CGU
          </Link>{' '}
          et notre{' '}
          <Link href="/legal/confidentialite" className="underline">
            politique de confidentialité
          </Link>
          .
        </p>

        <p className="mt-4 text-center text-sm text-muted">
          Déjà un compte ?{' '}
          <Link href="/connexion" className="font-semibold text-[var(--mint-text)] hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
