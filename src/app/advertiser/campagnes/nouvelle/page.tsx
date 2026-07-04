'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CAMPAIGN_TYPE_LABELS, PLATFORM_LABELS } from '@/lib/platforms'
import { CampaignPreview } from '@/components/advertiser/CampaignPreview'

const CAMPAIGN_TYPES = Object.keys(CAMPAIGN_TYPE_LABELS)
const PLATFORM_TYPES = Object.keys(PLATFORM_LABELS)
const STEPS = ['Format', 'Créatif', 'Ciblage', 'Budget', 'Résumé']
const PREVIEW_TABS = [
  { key: 'GAME_SERVER', label: 'Serveur de jeu' },
  { key: 'DISCORD', label: 'Discord' },
  { key: 'WEBSITE', label: 'Site web' },
] as const

const selectedClass = 'border-[var(--mint-strong)] bg-[var(--mint-soft)]'
const unselectedClass = 'border-[var(--border)]'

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
  const [previewTab, setPreviewTab] = useState<(typeof PREVIEW_TABS)[number]['key']>('GAME_SERVER')
  const [platforms, setPlatforms] = useState<string[]>(['GAME_SERVER'])
  const [categoriesInput, setCategoriesInput] = useState('')
  const [countriesInput, setCountriesInput] = useState('')
  const [frequencyCap, setFrequencyCap] = useState(3)
  const [startAt, setStartAt] = useState('')
  const [endAt, setEndAt] = useState('')
  const [hourStart, setHourStart] = useState<number | ''>('')
  const [hourEnd, setHourEnd] = useState<number | ''>('')
  const [bidModel, setBidModel] = useState<'CPM' | 'CPC'>('CPM')
  const [bidAmount, setBidAmount] = useState(2)
  const [budget, setBudget] = useState(50)
  const [dailyCap, setDailyCap] = useState<number | ''>('')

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
        dailyCapCents: dailyCap ? Math.round(Number(dailyCap) * 100) : undefined,
        targetPlatformTypes: platforms,
        targetCategories: categoriesInput.split(',').map((c) => c.trim()).filter(Boolean),
        targetCountries: countriesInput.split(',').map((c) => c.trim().toUpperCase()).filter(Boolean),
        frequencyCapPerUser: frequencyCap,
        startAt: startAt ? new Date(startAt).toISOString() : undefined,
        endAt: endAt ? new Date(endAt).toISOString() : undefined,
        hourStart: hourStart === '' ? undefined : hourStart,
        hourEnd: hourEnd === '' ? undefined : hourEnd,
      }),
    })
    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || 'Erreur lors de la création.')
      return
    }
    router.push(`/advertiser/campagnes/${data.campaign.id}`)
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
    <div className={`mx-auto ${step === 1 ? 'max-w-5xl' : 'max-w-2xl'}`}>
      <h1 className="page-heading-title text-2xl">Nouvelle campagne</h1>

      <div className="mt-4 flex gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-mint-strong' : 'bg-[var(--control-hover)]'}`} />
        ))}
      </div>
      <p className="mt-2 text-xs text-subtle">
        Étape {step + 1}/{STEPS.length} — {STEPS[step]}
      </p>

      <div className={step === 1 ? 'mt-6 grid gap-6 lg:grid-cols-2' : ''}>
        <div className={`panel p-6 ${step === 1 ? '' : 'mt-6'}`}>
          {step === 0 && (
            <div className="grid grid-cols-2 gap-3">
              {CAMPAIGN_TYPES.map((t) => {
                // Offre récompensée : en attente des postbacks de récompense —
                // masquée du choix tant que le mécanisme n'est pas vérifiable.
                const comingSoon = t === 'OFFER'
                return (
                  <button
                    key={t}
                    onClick={() => !comingSoon && setType(t)}
                    disabled={comingSoon}
                    className={`rounded-control border p-4 text-left text-sm ${
                      comingSoon ? 'cursor-not-allowed opacity-50' : type === t ? selectedClass : unselectedClass
                    }`}
                  >
                    {CAMPAIGN_TYPE_LABELS[t]}
                    {comingSoon && <span className="badge ml-2 text-[10px]">Bientôt</span>}
                  </button>
                )
              })}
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
                      className={`rounded-control border p-3 text-left text-sm ${platforms.includes(p) ? selectedClass : unselectedClass}`}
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
              <div>
                <label className="label">Fréquence max par joueur / visiteur (par 24 h)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  className="input"
                  value={frequencyCap}
                  onChange={(e) => setFrequencyCap(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                />
                <p className="mt-1 text-xs text-subtle">
                  Au-delà, les impressions ne sont ni facturées ni rémunérées — protège ton budget et l&apos;expérience des joueurs.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Début de diffusion (optionnel)</label>
                  <input type="datetime-local" className="input" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
                </div>
                <div>
                  <label className="label">Fin de diffusion (optionnel)</label>
                  <input type="datetime-local" className="input" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Plage horaire quotidienne (UTC, optionnel)</label>
                <div className="flex items-center gap-3">
                  <select
                    className="select max-w-[120px]"
                    value={hourStart}
                    onChange={(e) => setHourStart(e.target.value === '' ? '' : Number(e.target.value))}
                  >
                    <option value="">Toujours</option>
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
                    ))}
                  </select>
                  <span className="text-sm text-muted">→</span>
                  <select
                    className="select max-w-[120px]"
                    value={hourEnd}
                    onChange={(e) => setHourEnd(e.target.value === '' ? '' : Number(e.target.value))}
                    disabled={hourStart === ''}
                  >
                    <option value="">—</option>
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
                    ))}
                  </select>
                </div>
                <p className="mt-1 text-xs text-subtle">
                  Ex. 18:00 → 23:00 pour ne diffuser qu&apos;en soirée. Une plage 22:00 → 06:00 passe minuit.
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className="label">Modèle d&apos;enchère</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setBidModel('CPM')}
                    className={`rounded-control border p-3 text-sm ${bidModel === 'CPM' ? selectedClass : unselectedClass}`}
                  >
                    CPM — coût / 1000 impressions
                  </button>
                  <button
                    onClick={() => setBidModel('CPC')}
                    className={`rounded-control border p-3 text-sm ${bidModel === 'CPC' ? selectedClass : unselectedClass}`}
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
              <div>
                <label className="label">Plafond journalier (€, optionnel)</label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  className="input"
                  value={dailyCap}
                  onChange={(e) => setDailyCap(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Lissage de la dépense sur la durée"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2 text-sm">
              <p><strong>Nom :</strong> {name}</p>
              <p><strong>Format :</strong> {CAMPAIGN_TYPE_LABELS[type]}</p>
              <p><strong>Plateformes :</strong> {platforms.map((p) => PLATFORM_LABELS[p as keyof typeof PLATFORM_LABELS]).join(', ')}</p>
              {countriesInput && <p><strong>Pays :</strong> {countriesInput.toUpperCase()}</p>}
              <p><strong>Fréquence max :</strong> {frequencyCap} / joueur / 24 h</p>
              {(startAt || endAt) && (
                <p>
                  <strong>Diffusion :</strong> {startAt ? new Date(startAt).toLocaleString('fr-FR') : 'dès validation'} →{' '}
                  {endAt ? new Date(endAt).toLocaleString('fr-FR') : 'jusqu’à épuisement du budget'}
                </p>
              )}
              <p><strong>Enchère :</strong> {bidAmount}€ / {bidModel}</p>
              <p><strong>Budget total :</strong> {budget}€{dailyCap ? ` (max ${dailyCap}€/jour)` : ''}</p>
              <p className="text-muted">
                La campagne sera créée en brouillon. Son budget sera ensuite réservé depuis ton crédit
                publicitaire à la soumission, puis elle passera en modération avant diffusion.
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

        {step === 1 && (
          <div className="panel h-fit p-6">
            <div className="flex items-center justify-between">
              <span className="section-title">Aperçu en direct</span>
              <div className="flex gap-1">
                {PREVIEW_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setPreviewTab(tab.key)}
                    className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition ${
                      previewTab === tab.key ? 'bg-deep text-mint' : 'text-muted hover:text-[var(--text)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <CampaignPreview
                platform={previewTab}
                type={type}
                headline={headline}
                body={bodyText}
                ctaText={ctaText}
                assetUrl={assetUrl || undefined}
              />
            </div>
            <p className="mt-3 text-xs text-subtle">
              Rendu indicatif — chaque placement adapte le format à sa plateforme (couleurs du site hôte,
              préfixe de chat du serveur…).
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
