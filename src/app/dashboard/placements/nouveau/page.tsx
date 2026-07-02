'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PLATFORM_LABELS, PLATFORM_DESCRIPTIONS, PLATFORM_CATEGORIES } from '@/lib/platforms'

const TYPES = Object.keys(PLATFORM_LABELS) as (keyof typeof PLATFORM_LABELS)[]

export default function NewPlacementPage() {
  const router = useRouter()
  const [type, setType] = useState<keyof typeof PLATFORM_LABELS>('GAME_SERVER')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await fetch('/api/placements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, type, category: category || null }),
    })
    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || 'Erreur lors de la création.')
      return
    }
    setApiKey(data.apiKey)
  }

  if (apiKey) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="panel p-8">
          <h1 className="page-heading-title text-2xl">Placement créé 🎉</h1>
          <p className="mt-2 text-sm text-muted">
            Voici ta clé API. <strong>Elle ne sera plus jamais affichée en entier</strong> — copie-la maintenant et
            garde-la secrète.
          </p>
          <div className="mt-4 break-all rounded-control border border-[var(--border)] bg-[var(--control)] p-4 font-mono text-xs">
            {apiKey}
          </div>
          <button
            className="btn btn-secondary mt-4"
            onClick={() => navigator.clipboard.writeText(apiKey)}
          >
            Copier la clé
          </button>
          <button className="btn btn-primary mt-4 ml-2" onClick={() => router.push('/dashboard/placements')}>
            Terminer
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="page-heading-title text-2xl">Nouveau placement</h1>
      <p className="mt-1 text-sm text-muted">Choisis le type de plateforme que tu veux monétiser.</p>

      <form onSubmit={handleSubmit} className="panel mt-6 space-y-5 p-6">
        <div>
          <label className="label">Type de plateforme</label>
          <div className="grid grid-cols-2 gap-2">
            {TYPES.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setType(t)}
                className={`rounded-control border p-3 text-left text-sm transition ${
                  type === t
                    ? 'border-[var(--brand)] bg-[rgba(99,102,241,0.1)]'
                    : 'border-[var(--border)] hover:border-[var(--border-hover)]'
                }`}
              >
                <div className="font-medium">{PLATFORM_LABELS[t]}</div>
                <div className="mt-1 text-xs text-muted">{PLATFORM_DESCRIPTIONS[t]}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Nom du placement</label>
          <input required className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Serveur SkyBlock FR" />
        </div>

        <div>
          <label className="label">Catégorie</label>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Sélectionner…</option>
            {PLATFORM_CATEGORIES[type].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}

        <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center">
          {loading ? 'Création…' : 'Créer le placement'}
        </button>
      </form>
    </div>
  )
}
