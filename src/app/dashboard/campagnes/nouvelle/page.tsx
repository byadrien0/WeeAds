'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CAMPAIGN_TYPE_LABELS, PLATFORM_LABELS } from '@/lib/platforms'

const CAMPAIGN_TYPES = Object.keys(CAMPAIGN_TYPE_LABELS)
const PLATFORM_TYPES = Object.keys(PLATFORM_LABELS)
const STEPS = ['Format', 'Créatif', 'Ciblage', 'Budget', 'Résumé']

export default function NewCampaignPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const [type, setType] = useState('TEXT')
  const [name, setName] = useState('')
  const [headline, setHeadline] = useState('')
  const [bodyText, setBodyText] = useState('')
  const [ctaText, setCtaText] = useState('En savoir plus')
  const [targetUrl, setTargetUrl] = useState('')
  const [assetUrl, setAssetUrl] = useState('')
  const [platforms, setPlatforms] = useState<string[]>(['GAME_SERVER'])
  const [categoriesInput, setCategoriesInput] = useState('')
  const [countriesInput, setCountriesInput] = useState('')
  const [bidModel, setBidModel] = useState<'CPM' | 'CPC'>('CPM')
  const [bidAmount, setBidAmount] = useState(2)
  const [budget, setBudget] = useState(50)

  function togglePlatform(p: string) {
    setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))
  }

  async function submit() {
    setError(null)
    setLoading(true)

    const res = await fetch('/api/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        type,
        headline,
        body: bodyText,
        ctaText,
        targetUrl,
        assetUrl: assetUrl || undefined,
        bidModel,
        bidAmountCents: Math.round(bidAmount * 100),
        budgetCents: Math.round(budget * 100),
        targetPlatformTypes: platforms,
        targetCategories: categoriesInput.split(',').map((c) => c.trim()).filter(Boolean),
        targetCountries: countriesInput.split(',').map((c) => c.trim().toUpperCase()).filter(Boolean),
      }),
    })
    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || 'Erreur lors de la création.')
      return
    }
    router.push(`/dashboard/campagnes/${data.campaign.id}`)
  }

  const canNext =
    step === 0
      ? Boolean(type)
      : step === 1
        ? Boolean(name && targetUrl)
        : step === 2
          ? platforms.length > 0
          : step === 3
            ? bidAmount > 0 && budget > 0
            : true

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="page-heading-title text-2xl">Nouvelle campagne</h1>

      <div className="mt-4 flex gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-mint-strong' : 'bg-[var(--control-hover)]'}`} />
        ))}
      </div>
      <p className="mt-2 text-xs text-subtle">
        Étape {step + 1}/{STEPS.length} — {STEPS[step]}
      </p>

      <div className="panel mt-6 p-6">
        {step === 0 && (
          <div className="grid grid-cols-2 gap-3">
            {CAMPAIGN_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`rounded-control border p-4 text-left text-sm ${
                  type === t ? 'border-[var(--brand)] bg-[rgba(99,102,241,0.1)]' : 'border-[var(--border)]'
                }`}
              >
                {CAMPAIGN_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="label">Nom de la campagne</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Lancement Saison 4" />
            </div>
            <div>
              <label className="label">Titre</label>
              <input className="input" value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={120} />
            </div>
            <div>
              <label className="label">Texte / message</label>
              <textarea className="textarea" rows={3} value={bodyText} onChange={(e) => setBodyText(e.target.value)} maxLength={400} />
            </div>
            <div>
              <label className="label">Texte du bouton</label>
              <input className="input" value={ctaText} onChange={(e) => setCtaText(e.target.value)} maxLength={40} />
            </div>
            <div>
              <label className="label">URL de destination</label>
              <input className="input" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="https://" />
            </div>
            {(type === 'IMAGE_BANNER' || type === 'VIDEO') && (
              <div>
                <label className="label">URL du média ({type === 'VIDEO' ? 'vidéo' : 'image'})</label>
                <input className="input" value={assetUrl} onChange={(e) => setAssetUrl(e.target.value)} placeholder="https://" />
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="label">Plateformes ciblées</label>
              <div className="grid grid-cols-2 gap-2">
                {PLATFORM_TYPES.map((p) => (
                  <button
                    key={p}
                    onClick={() => togglePlatform(p)}
                    className={`rounded-control border p-3 text-left text-sm ${
                      platforms.includes(p) ? 'border-[var(--brand)] bg-[rgba(99,102,241,0.1)]' : 'border-[var(--border)]'
                    }`}
                  >
                    {PLATFORM_LABELS[p as keyof typeof PLATFORM_LABELS]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Catégories (séparées par une virgule, optionnel)</label>
              <input className="input" value={categoriesInput} onChange={(e) => setCategoriesInput(e.target.value)} placeholder="Minecraft, FiveM" />
            </div>
            <div>
              <label className="label">Pays ciblés — codes ISO2 (optionnel, vide = tous)</label>
              <input className="input" value={countriesInput} onChange={(e) => setCountriesInput(e.target.value)} placeholder="FR, BE, CH" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label className="label">Modèle d'enchère</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setBidModel('CPM')}
                  className={`rounded-control border p-3 text-sm ${bidModel === 'CPM' ? 'border-[var(--brand)] bg-[rgba(99,102,241,0.1)]' : 'border-[var(--border)]'}`}
                >
                  CPM — coût / 1000 impressions
                </button>
                <button
                  onClick={() => setBidModel('CPC')}
                  className={`rounded-control border p-3 text-sm ${bidModel === 'CPC' ? 'border-[var(--brand)] bg-[rgba(99,102,241,0.1)]' : 'border-[var(--border)]'}`}
                >
                  CPC — coût par clic
                </button>
              </div>
            </div>
            <div>
              <label className="label">Enchère (€)</label>
              <input type="number" min={0.1} step={0.1} className="input" value={bidAmount} onChange={(e) => setBidAmount(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Budget total (€)</label>
              <input type="number" min={5} step={5} className="input" value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-2 text-sm">
            <p><strong>Nom :</strong> {name}</p>
            <p><strong>Format :</strong> {CAMPAIGN_TYPE_LABELS[type]}</p>
            <p><strong>Plateformes :</strong> {platforms.map((p) => PLATFORM_LABELS[p as keyof typeof PLATFORM_LABELS]).join(', ')}</p>
            <p><strong>Enchère :</strong> {bidAmount}€ / {bidModel}</p>
            <p><strong>Budget total :</strong> {budget}€</p>
            <p className="text-muted">
              La campagne sera créée en brouillon. Tu pourras la financer via Stripe à l'étape suivante — elle
              passera ensuite en modération avant diffusion.
            </p>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-[var(--danger-ink)]">{error}</p>}

        <div className="mt-6 flex justify-between">
          <button className="btn btn-ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            Précédent
          </button>
          {step < STEPS.length - 1 ? (
            <button className="btn btn-primary" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
              Suivant
            </button>
          ) : (
            <button className="btn btn-primary" disabled={loading} onClick={submit}>
              {loading ? 'Création…' : 'Créer la campagne'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
