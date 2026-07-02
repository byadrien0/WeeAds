'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { SiteNav } from '@/components/marketing/SiteNav'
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await signIn('credentials', { email, password, redirect: false })

    setLoading(false)
    if (res?.error) {
      setError('Email ou mot de passe incorrect.')
      return
    }
    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <>
      <SiteNav />
      <main className="shell flex min-h-[80vh] items-center justify-center py-16">
        <div className="panel w-full max-w-sm p-8">
          <h1 className="page-heading-title text-2xl">Connexion</h1>
          <p className="mt-1 text-sm text-muted">Accède à ton tableau de bord Adnow.</p>

          <div className="mt-6">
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
            </div>

            {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}

            <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center">
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Pas encore de compte ?{' '}
            <Link href="/inscription" className="text-[var(--brand)] underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </main>
    </>
  )
}
