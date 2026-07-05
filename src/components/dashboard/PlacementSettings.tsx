'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Settings, Trash2 } from 'lucide-react'

/** Réglages d'un placement : nom, webhook, suppression (zone de danger typée). */
export function PlacementSettings({
  placementId,
  name,
  webhookUrl,
}: {
  placementId: string
  name: string
  webhookUrl: string | null
}) {
  const router = useRouter()
  const [form, setForm] = useState({ name, webhookUrl: webhookUrl ?? '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmName, setConfirmName] = useState('')
  const [dangerOpen, setDangerOpen] = useState(false)

  async function save() {
    setBusy(true)
    setError(null)
    setMsg(null)
    const res = await fetch(`/api/placements/${placementId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, webhookUrl: form.webhookUrl }),
    })
    const d = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(d.error || 'Erreur.')
      return
    }
    setMsg('Enregistré.')
    router.refresh()
  }

  async function remove() {
    setBusy(true)
    const res = await fetch(`/api/placements/${placementId}`, { method: 'DELETE' })
    setBusy(false)
    if (res.ok) router.push('/dashboard/placements')
    else setError('Suppression impossible.')
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <Settings size={16} className="text-[var(--text-muted)]" />
        <span className="section-title">Réglages</span>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label className="label">Nom du placement</label>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} />
        </div>
        <div>
          <label className="label">Webhook (optionnel) — notifié des nouvelles campagnes, signé HMAC</label>
          <input className="input" value={form.webhookUrl} onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })} placeholder="https://…" maxLength={300} />
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-primary" onClick={save} disabled={busy}>
            {busy ? 'Enregistrement…' : 'Enregistrer'}
          </button>
          {msg && <span className="text-sm text-[var(--success-ink)]">{msg}</span>}
          {error && <span className="text-sm text-[var(--danger-ink)]">{error}</span>}
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--border)] pt-5">
        {!dangerOpen ? (
          <button className="btn btn-ghost text-sm text-[var(--danger-ink)]" onClick={() => setDangerOpen(true)}>
            <Trash2 size={14} /> Supprimer ce placement
          </button>
        ) : (
          <div className="rounded-control border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4">
            <p className="text-sm font-semibold text-[var(--danger-ink)]">Supprimer définitivement « {name} » ?</p>
            <p className="mt-1 text-xs text-[var(--danger-ink)] opacity-80">
              Irréversible : la clé API sera révoquée et l&apos;historique (impressions, gains déjà crédités)
              conservé pour la comptabilité. Tape le nom du placement pour confirmer.
            </p>
            <input className="input mt-3" value={confirmName} onChange={(e) => setConfirmName(e.target.value)} placeholder={name} />
            <div className="mt-3 flex gap-2">
              <button className="btn btn-danger" disabled={busy || confirmName !== name} onClick={remove}>
                Supprimer
              </button>
              <button className="btn btn-ghost" onClick={() => setDangerOpen(false)}>Annuler</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
