'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signIn, useSession } from 'next-auth/react'
import { AuthShell } from '@/components/marketing/AuthShell'
import { OAuthButtons } from '@/components/OAuthButtons'

export default function ConnexionPage() {
  return (
    <Suspense fallback={null}>
      <ConnexionForm />
    </Suspense>
  )
}

function ConnexionForm() {
  const router = useRouter()
  const params = useSearchParams()
  const callbackUrl = params.get('callbackUrl') || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [totp, setTotp] = useState('')
  const [totpRequired, setTotpRequired] = useState(false)

  // Déjà connecté : pas de raison de voir la page de connexion.
  const { status } = useSession()
  useEffect(() => {
    if (status === 'authenticated') router.replace('/dashboard')
  }, [status, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await signIn('credentials', { email, password, totp: totp || undefined, redirect: false })

    setLoading(false)
    if (res?.error) {
      if (res.error === 'TOTP_REQUIRED') {
        setTotpRequired(true)
        setError(null)
        return
      }
      if (res.error === 'TOTP_INVALID') {
        setTotpRequired(true)
        setError('Code 2FA invalide.')
        return
      }
      setError('Email ou mot de passe incorrect.')
      return
    }
    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <AuthShell
      eyebrow="Content de te revoir"
      title={<>Reprends là où tu t&apos;étais arrêté</>}
      bullets={[
        'Suis tes revenus et tes performances en temps réel',
        'Gère tes placements, campagnes et retraits',
        'Ton boost de rémunération recalculé chaque nuit',
      ]}
    >
      <div>
        <h1 className="page-heading-title text-3xl">Connexion</h1>
        <p className="mt-1.5 text-sm text-muted">Accède à ton tableau de bord WeeAds.</p>

        <div className="mt-7">
          <OAuthButtons callbackUrl={callbackUrl} />
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-subtle">
          <div className="h-px flex-1 bg-[var(--border)]" />
          ou
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <div className="mt-1.5 text-right">
                <Link href="/mot-de-passe-oublie" className="text-xs text-muted underline hover:text-[var(--text)]">
                  Mot de passe oublié ?
                </Link>
              </div>
            </div>

            {totpRequired && (
              <div>
                <label className="label">Code de double authentification</label>
                <input
                  inputMode="numeric"
                  maxLength={6}
                  required
                  className="input text-center font-mono tracking-widest"
                  value={totp}
                  onChange={(e) => setTotp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  autoFocus
                />
                <p className="mt-1 text-xs text-subtle">Entre le code à 6 chiffres de ton app d&apos;authentification.</p>
              </div>
            )}

            {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center">
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Pas encore de compte ?{' '}
          <Link href="/inscription" className="font-semibold text-[var(--mint-text)] hover:underline">
            Créer un compte
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
