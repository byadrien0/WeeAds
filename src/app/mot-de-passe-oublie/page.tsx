'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SiteNav } from '@/components/marketing/SiteNav'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'Erreur — réessaie.')
      return
    }
    setSent(true)
  }

  return (
    <>
      <SiteNav />
      <main className="shell flex min-h-[70vh] items-center justify-center py-16">
        <div className="panel w-full max-w-sm p-8">
          <h1 className="page-heading-title text-2xl">Mot de passe oublié</h1>
          {sent ? (
            <p className="mt-4 text-sm text-muted">
              Si un compte existe avec cette adresse, un lien de réinitialisation vient d&apos;être envoyé
              (valable 1 heure). Pense à vérifier tes spams.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted">
                Entre ton adresse email : on t&apos;envoie un lien pour choisir un nouveau mot de passe.
              </p>
              <form onSubmit={submit} className="mt-6 space-y-4">
                <div>
                  <label className="label">Email</label>
                  <input type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </div>
                {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}
                <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center">
                  {loading ? 'Envoi…' : 'Envoyer le lien'}
                </button>
              </form>
            </>
          )}
          <p className="mt-6 text-center text-sm text-muted">
            <Link href="/connexion" className="underline">Retour à la connexion</Link>
          </p>
        </div>
      </main>
    </>
  )
}
