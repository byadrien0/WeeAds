'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Gamepad2,
  Globe2,
  Smartphone,
  MessageSquare,
  Rocket,
  Code2,
  Check,
  Copy,
  ArrowRight,
  KeyRound,
  CheckCircle2,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'
import type { PlacementType } from '@prisma/client'
import { PLATFORM_LABELS, PLATFORM_DESCRIPTIONS, PLATFORM_CATEGORIES } from '@/lib/platforms'
import { useToast } from '@/components/Toast'

const TYPES = Object.keys(PLATFORM_LABELS) as PlacementType[]

/** Icône + accent de couleur par type de plateforme. */
const TYPE_META: Record<PlacementType, { icon: LucideIcon; tint: string }> = {
  GAME_SERVER: { icon: Gamepad2, tint: '#16a34a' },
  WEBSITE: { icon: Globe2, tint: '#2563eb' },
  APP: { icon: Smartphone, tint: '#7c3aed' },
  DISCORD: { icon: MessageSquare, tint: '#5865F2' },
  LAUNCHER: { icon: Rocket, tint: '#ea580c' },
  OTHER: { icon: Code2, tint: '#0891b2' },
}

/** Vers quel guide d'installation renvoyer selon le type. */
const TYPE_GUIDE: Record<PlacementType, string> = {
  GAME_SERVER: '/plateformes/minecraft',
  WEBSITE: '/plateformes/site-web',
  APP: '/plateformes/application',
  DISCORD: '/plateformes/discord',
  LAUNCHER: '/plateformes/launchaura',
  OTHER: '/plateformes',
}

function Stepper({ step }: { step: 1 | 2 }) {
  const steps = [
    { n: 1, label: 'Plateforme & détails' },
    { n: 2, label: 'Ta clé API' },
  ]
  return (
    <ol className="mb-6 flex items-center gap-3">
      {steps.map((s, i) => {
        const active = step === s.n
        const done = step > s.n
        return (
          <li key={s.n} className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  done
                    ? 'bg-[var(--success-ink)] text-white'
                    : active
                    ? 'bg-deep text-mint'
                    : 'border border-[var(--border)] text-subtle'
                }`}
              >
                {done ? <Check size={14} /> : s.n}
              </span>
              <span className={`text-sm ${active || done ? 'font-semibold' : 'text-subtle'}`}>{s.label}</span>
            </div>
            {i === 0 && <div className="h-px w-8 bg-[var(--border)]" />}
          </li>
        )
      })}
    </ol>
  )
}

export default function NewPlacementPage() {
  const router = useRouter()
  const toast = useToast()
  const [type, setType] = useState<PlacementType>('GAME_SERVER')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/placements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, category: category || null }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Erreur lors de la création.')
        toast(data.error || 'Erreur lors de la création.', 'error')
        return
      }
      setApiKey(data.apiKey)
    } catch {
      setError('Réseau indisponible. Réessaie.')
    } finally {
      setLoading(false)
    }
  }

  async function copyKey() {
    if (!apiKey) return
    try {
      await navigator.clipboard.writeText(apiKey)
      setCopied(true)
      toast('Clé copiée. Garde-la secrète !', 'success')
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast('Copie impossible — sélectionne et copie manuellement.', 'error')
    }
  }

  // ─── Étape 2 : clé créée ────────────────────────────────────────────────
  if (apiKey) {
    return (
      <div className="mx-auto max-w-2xl">
        <Stepper step={2} />
        <div className="panel p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--success-bg)]">
              <CheckCircle2 size={22} className="text-[var(--success-ink)]" />
            </span>
            <div>
              <h1 className="page-heading-title text-2xl">Placement créé 🎉</h1>
              <p className="text-sm text-muted">Il ne reste qu&apos;à brancher ta clé sur ta plateforme.</p>
            </div>
          </div>

          <div className="mt-6 rounded-panel border border-[var(--warning-border,#f0d58a)] bg-[var(--warning-bg,#fdf6e3)] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <KeyRound size={16} /> Ta clé API — affichée une seule fois
            </div>
            <p className="mt-1 text-xs text-muted">Copie-la maintenant : par sécurité, elle ne sera plus jamais affichée en entier.</p>
            <div className="mt-3 flex items-center gap-2">
              <code className="flex-1 break-all rounded-control border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs">
                {apiKey}
              </code>
              <button className="btn btn-secondary shrink-0" onClick={copyKey} aria-label="Copier la clé">
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
          </div>

          <div className="mt-6">
            <div className="text-xs font-bold uppercase tracking-wide text-subtle">Prochaines étapes</div>
            <ol className="mt-3 space-y-2 text-sm text-muted">
              <li className="flex items-start gap-2"><span className="font-semibold text-[var(--text)]">1.</span> Ouvre le guide d&apos;installation de ta plateforme.</li>
              <li className="flex items-start gap-2"><span className="font-semibold text-[var(--text)]">2.</span> Colle ta clé dans le plugin / bot / snippet.</li>
              <li className="flex items-start gap-2"><span className="font-semibold text-[var(--text)]">3.</span> Ton placement passe au vert dès le premier ping — les campagnes arrivent toutes seules.</li>
            </ol>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link href={TYPE_GUIDE[type]} className="btn btn-primary">
              Guide d&apos;installation <ArrowRight size={15} />
            </Link>
            <button className="btn btn-secondary" onClick={() => router.push('/dashboard/placements')}>
              Voir mes placements
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ─── Étape 1 : type + détails ───────────────────────────────────────────
  return (
    <div className="mx-auto max-w-2xl">
      <Stepper step={1} />
      <h1 className="page-heading-title text-2xl">Nouveau placement</h1>
      <p className="mt-1 text-sm text-muted">Choisis le type de plateforme que tu veux monétiser — on te guide juste après.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <label className="label">1. Type de plateforme</label>
          <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TYPES.map((t) => {
              const meta = TYPE_META[t]
              const Icon = meta.icon
              const selected = type === t
              return (
                <button
                  type="button"
                  key={t}
                  onClick={() => {
                    setType(t)
                    setCategory('')
                  }}
                  aria-pressed={selected}
                  className={`relative flex items-start gap-3 rounded-panel border p-4 text-left transition ${
                    selected
                      ? 'border-[var(--brand)] bg-[var(--mint-soft)] shadow-sm'
                      : 'border-[var(--border)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `${meta.tint}1a`, color: meta.tint }}
                  >
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{PLATFORM_LABELS[t]}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-muted">{PLATFORM_DESCRIPTIONS[t]}</span>
                  </span>
                  {selected && (
                    <CheckCircle2 size={18} className="absolute right-3 top-3 text-[var(--brand)]" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="panel space-y-5 p-6">
          <div>
            <label className="label">2. Nom du placement</label>
            <input
              required
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Serveur SkyBlock FR"
              maxLength={80}
            />
            <p className="mt-1 text-xs text-subtle">Un nom clair pour t&apos;y retrouver dans ton tableau de bord.</p>
          </div>

          <div>
            <label className="label">3. Catégorie</label>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Sélectionner…</option>
              {PLATFORM_CATEGORIES[type].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-sm text-[var(--danger-ink)]" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-xs text-subtle">
              <ShieldCheck size={13} /> Clé API générée et hashée — jamais stockée en clair.
            </p>
            <button type="submit" disabled={loading || !name.trim()} className="btn btn-primary shrink-0">
              {loading ? 'Création…' : 'Créer le placement'} <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
