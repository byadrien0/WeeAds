'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { SiteNav } from '@/components/marketing/SiteNav'

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  )
}

function ResetForm() {
  const router = useRouter()
  const token = useSearchParams().get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) {
      setError('Les deux mots de passe ne correspondent pas.')
      return
    }
    setLoading(true)
    setError(null)
    const res = await fetch('/api/auth/forgot-password', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })
    const data = await res.json().catch(() => ({}))
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Erreur — réessaie.')
      return
    }
    router.push('/connexion?reset=ok')
  }

  return (
    <>
      <SiteNav />
      <main className="shell flex min-h-[70vh] items-center justify-center py-16">
        <div className="panel w-full max-w-sm p-8">
          <h1 className="page-heading-title text-2xl">Nouveau mot de passe</h1>
          {!token ? (
            <p className="mt-4 text-sm text-[var(--danger-ink)]">
              Lien invalide — <Link href="/mot-de-passe-oublie" className="underline">refais une demande</Link>.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="label">Nouveau mot de passe</label>
                <input type="password" required minLength={10} className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                <p className="mt-1 text-xs text-subtle">10 caractères min., avec majuscule, minuscule et chiffre.</p>
              </div>
              <div>
                <label className="label">Confirme le mot de passe</label>
                <input type="password" required className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
              </div>
              {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}
              <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center">
                {loading ? 'Enregistrement…' : 'Changer le mot de passe'}
              </button>
            </form>
          )}
        </div>
      </main>
    </>
  )
}
