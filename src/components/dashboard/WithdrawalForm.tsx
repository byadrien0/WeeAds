'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CreditCard, ExternalLink, ShieldCheck, Loader2 } from 'lucide-react'
import { useToast } from '@/components/Toast'

type ConnectState = { configured: boolean; ready: boolean; hasAccount: boolean } | null

export function WithdrawalForm({ maxCents }: { maxCents: number }) {
  const router = useRouter()
  const toast = useToast()
  const [amount, setAmount] = useState(Math.max(10, Math.floor(maxCents / 100)))
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [connect, setConnect] = useState<ConnectState>(null)
  const [connecting, setConnecting] = useState(false)

  // État du compte Stripe Connect de l'éditeur.
  useEffect(() => {
    fetch('/api/wallet/connect')
      .then((r) => r.json())
      .then((d) => setConnect(d))
      .catch(() => setConnect({ configured: false, ready: false, hasAccount: false }))
  }, [])

  async function startOnboarding() {
    setConnecting(true)
    try {
      const res = await fetch('/api/wallet/connect', { method: 'POST' })
      const data = await res.json()
      if (res.ok && data.url) {
        window.location.href = data.url
        return
      }
      toast(data.error || 'Impossible de démarrer la configuration Stripe.', 'error')
    } catch {
      toast('Réseau indisponible.', 'error')
    } finally {
      setConnecting(false)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountCents: Math.round(amount * 100), method: 'STRIPE_CONNECT' }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Erreur')
        toast(data.error || 'Retrait impossible.', 'error')
        return
      }
      toast(
        data.withdrawal?.status === 'PAID'
          ? 'Retrait envoyé sur ton compte Stripe 🎉'
          : 'Demande de retrait enregistrée.',
        'success'
      )
      router.refresh()
    } catch {
      setError('Réseau indisponible.')
    } finally {
      setLoading(false)
    }
  }

  // Chargement de l'état Stripe.
  if (connect === null) {
    return (
      <div className="flex items-center gap-2 py-4 text-sm text-subtle">
        <Loader2 size={16} className="animate-spin" /> Vérification de ton compte de paiement…
      </div>
    )
  }

  // Paiements pas encore configurés côté plateforme.
  if (!connect.configured) {
    return (
      <p className="rounded-control border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-sm text-muted">
        Les paiements Stripe ne sont pas encore activés sur la plateforme. Reviens bientôt.
      </p>
    )
  }

  // Compte Stripe pas encore connecté / onboarding incomplet.
  if (!connect.ready) {
    return (
      <div className="rounded-panel border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <CreditCard size={16} /> Reçois tes gains via Stripe
        </div>
        <p className="mt-1.5 text-sm text-muted">
          Connecte ton compte Stripe (ou crée-en un en 2 minutes) pour recevoir tes retraits par virement
          automatique. Sécurisé et sans frais cachés.
        </p>
        <button className="btn btn-primary mt-4" onClick={startOnboarding} disabled={connecting}>
          {connecting ? 'Redirection…' : connect.hasAccount ? 'Terminer ma configuration Stripe' : 'Connecter mon compte Stripe'}
          <ExternalLink size={14} />
        </button>
      </div>
    )
  }

  // Compte prêt : formulaire de retrait Stripe.
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-2 rounded-control border border-[var(--success-border)] bg-[var(--success-bg)] px-3 py-2 text-sm text-[var(--success-ink)]">
        <ShieldCheck size={15} /> Compte Stripe connecté — virement automatique
      </div>
      <div>
        <label className="label">Montant (€) — solde disponible : {(maxCents / 100).toFixed(2)} €</label>
        <input
          type="number"
          min={10}
          max={maxCents / 100}
          step={1}
          className="input"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
      </div>
      {error && (
        <p className="text-sm text-[var(--danger-ink)]" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full justify-center" disabled={loading || maxCents < 1000 || amount < 10}>
        <CreditCard size={15} /> {loading ? 'Envoi…' : 'Retirer via Stripe'}
      </button>
      <p className="text-xs text-subtle">Retrait minimum 10 €. Les fonds arrivent sur ton compte Stripe puis ta banque selon ton calendrier de versement.</p>
    </form>
  )
}
