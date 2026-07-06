'use client'

import { useState } from 'react'
import { CreditCard } from 'lucide-react'
import { useToast } from '@/components/Toast'

const PRESETS = [2000, 5000, 10000, 50000]

export function TopupForm({ suggestedCents }: { suggestedCents?: number }) {
  const initial = suggestedCents && suggestedCents >= 500 ? Math.ceil(suggestedCents / 100) : 50
  const [euros, setEuros] = useState<number>(initial)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const toast = useToast()

  async function topup() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/wallet/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountCents: Math.round(euros * 100) }),
      })
      const data = await res.json()
      if (res.ok && data.url) {
        window.location.href = data.url
        return
      }
      const msg = data.error || 'Erreur lors de la création du paiement.'
      setError(msg)
      toast(msg, 'error')
    } catch {
      const msg = 'Réseau indisponible. Réessaie dans un instant.'
      setError(msg)
      toast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((cents) => (
          <button
            key={cents}
            type="button"
            onClick={() => setEuros(cents / 100)}
            className={`btn ${euros === cents / 100 ? 'btn-primary' : 'btn-secondary'} px-4 py-2 text-[13px]`}
          >
            {cents / 100} €
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-end gap-3">
        <div className="flex-1">
          <label className="label" htmlFor="topup-amount">
            Montant personnalisé (€)
          </label>
          <input
            id="topup-amount"
            type="number"
            min={5}
            max={50000}
            step={1}
            value={euros}
            onChange={(e) => setEuros(Number(e.target.value))}
            className="input"
          />
        </div>
        <button className="btn btn-primary shrink-0" onClick={topup} disabled={loading || euros < 5}>
          <CreditCard size={15} /> {loading ? 'Redirection…' : 'Créditer via Stripe'}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-[var(--danger-ink)]" role="alert" aria-live="assertive">
          {error}
        </p>
      )}
      <p className="mt-3 text-xs text-subtle">
        Paiement sécurisé par Stripe. Le crédit est disponible immédiatement après confirmation et n&apos;expire
        pas. Minimum 5 €, maximum 50 000 € par dépôt.
      </p>
    </div>
  )
}
