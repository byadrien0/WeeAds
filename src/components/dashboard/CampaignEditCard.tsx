'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Copy } from 'lucide-react'

interface Campaign {
  id: string
  name: string
  headline: string | null
  body: string | null
  ctaText: string | null
  targetUrl: string
  frequencyCapPerUser: number | null
}

/** Édition des champs non-budgétaires + duplication. */
export function CampaignEditCard({ campaign }: { campaign: Campaign }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: campaign.name,
    headline: campaign.headline ?? '',
    body: campaign.body ?? '',
    ctaText: campaign.ctaText ?? '',
    targetUrl: campaign.targetUrl,
    frequencyCapPerUser: campaign.frequencyCapPerUser ?? 3,
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function patch(action: string, data?: Record<string, unknown>) {
    setBusy(true)
    setError(null)
    setMsg(null)
    const res = await fetch(`/api/campaigns/${campaign.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, data }),
    })
    const d = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setError(d.error || 'Erreur.')
      return
    }
    if (action === 'duplicate' && d.campaign?.id) {
      router.push(`/advertiser/campagnes/${d.campaign.id}`)
      return
    }
    setMsg(d.needsReview ? 'Enregistré — la campagne repasse en modération (créa modifiée).' : 'Enregistré.')
    router.refresh()
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <span className="section-title">Modifier la campagne</span>
        <div className="flex gap-2">
          <button className="btn btn-ghost text-sm" onClick={() => patch('duplicate')} disabled={busy}>
            <Copy size={14} /> Dupliquer
          </button>
          <button className="btn btn-secondary text-sm" onClick={() => setOpen((o) => !o)}>
            <Pencil size={14} /> {open ? 'Fermer' : 'Modifier'}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-4 space-y-3">
          <div>
            <label className="label">Nom</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Titre</label>
            <input className="input" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} maxLength={120} />
          </div>
          <div>
            <label className="label">Texte</label>
            <textarea className="textarea" rows={2} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={400} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Bouton</label>
              <input className="input" value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} maxLength={40} />
            </div>
            <div>
              <label className="label">Fréquence max / 24 h</label>
              <input type="number" min={1} max={100} className="input" value={form.frequencyCapPerUser} onChange={(e) => setForm({ ...form, frequencyCapPerUser: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className="label">URL de destination</label>
            <input className="input" value={form.targetUrl} onChange={(e) => setForm({ ...form, targetUrl: e.target.value })} />
          </div>

          <div className="flex items-center gap-3">
            <button
              className="btn btn-primary"
              disabled={busy}
              onClick={() =>
                patch('edit', {
                  name: form.name,
                  headline: form.headline || null,
                  body: form.body || null,
                  ctaText: form.ctaText || null,
                  targetUrl: form.targetUrl,
                  frequencyCapPerUser: form.frequencyCapPerUser,
                })
              }
            >
              {busy ? 'Enregistrement…' : 'Enregistrer'}
            </button>
            {msg && <span className="text-sm text-[var(--success-ink)]">{msg}</span>}
            {error && <span className="text-sm text-[var(--danger-ink)]">{error}</span>}
          </div>
          <p className="text-xs text-subtle">
            Modifier le titre, le texte, le bouton ou l&apos;URL d&apos;une campagne active la fait repasser en
            modération. Le budget et l&apos;enchère ne sont pas modifiables ici — duplique pour repartir d&apos;une base.
          </p>
        </div>
      )}
    </div>
  )
}
