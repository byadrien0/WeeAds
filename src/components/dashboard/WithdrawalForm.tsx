'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function WithdrawalForm({ maxCents }: { maxCents: number }) {
  const router = useRouter()
  const [amount, setAmount] = useState(10)
  const [method, setMethod] = useState<'PAYPAL' | 'STRIPE_CONNECT' | 'BANK_TRANSFER' | 'CRYPTO'>('PAYPAL')
  const [destination, setDestination] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await fetch('/api/withdrawals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountCents: Math.round(amount * 100), method, destination }),
    })
    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || 'Erreur')
      return
    }
    setDestination('')
    router.refresh()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Montant (€) — solde disponible : {(maxCents / 100).toFixed(2)} €</label>
        <input type="number" min={10} max={maxCents / 100} step={1} className="input" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
      </div>
      <div>
        <label className="label">Méthode</label>
        <select className="select" value={method} onChange={(e) => setMethod(e.target.value as typeof method)}>
          <option value="PAYPAL">PayPal</option>
          <option value="STRIPE_CONNECT">Stripe Connect</option>
          <option value="BANK_TRANSFER">Virement bancaire (IBAN)</option>
          <option value="CRYPTO">Crypto (adresse wallet)</option>
        </select>
      </div>
      <div>
        <label className="label">Destination</label>
        <input required className="input" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="email@paypal.com / IBAN / adresse" />
      </div>
      {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}
      <button type="submit" className="btn btn-primary w-full justify-center" disabled={loading || maxCents < 1000}>
        {loading ? 'Envoi…' : 'Demander le retrait'}
      </button>
    </form>
  )
}
