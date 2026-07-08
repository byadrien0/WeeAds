'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MailCheck, ShieldCheck, Fingerprint, Copy } from 'lucide-react'

export function EmailVerificationCard({ verified }: { verified: boolean }) {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function send() {
    setLoading(true)
    setError(null)
    const res = await fetch('/api/auth/verify-email', { method: 'POST' })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Erreur')
      return
    }
    setSent(true)
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <MailCheck size={16} className={verified ? 'text-[var(--success-ink)]' : 'text-[var(--warning-ink)]'} />
        <span className="section-title">Adresse email</span>
        {verified ? (
          <span className="badge badge-success ml-auto">Vérifiée</span>
        ) : (
          <span className="badge badge-warning ml-auto">Non vérifiée</span>
        )}
      </div>
      {!verified && (
        <>
          <p className="mt-2 text-sm text-muted">
            La vérification est requise pour demander un retrait ou soumettre une campagne.
          </p>
          <button className="btn btn-secondary mt-4" onClick={send} disabled={loading || sent}>
            {sent ? 'Email envoyé — vérifie ta boîte' : loading ? 'Envoi…' : 'Envoyer l\'email de vérification'}
          </button>
          {error && <p className="mt-2 text-sm text-[var(--danger-ink)]">{error}</p>}
        </>
      )}
    </div>
  )
}

export function TwoFactorCard({ enabled }: { enabled: boolean }) {
  const router = useRouter()
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string; qrDataUrl?: string } | null>(null)
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function call(action: string, withCode = false) {
    setLoading(true)
    setError(null)
    const res = await fetch('/api/auth/2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(withCode ? { action, code } : { action }),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Erreur')
      return null
    }
    return data
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck size={16} className={enabled ? 'text-[var(--success-ink)]' : 'text-subtle'} />
        <span className="section-title">Double authentification (2FA)</span>
        {enabled ? (
          <span className="badge badge-success ml-auto">Active</span>
        ) : (
          <span className="badge ml-auto">Inactive</span>
        )}
      </div>

      {!enabled && !setup && (
        <>
          <p className="mt-2 text-sm text-muted">
            Protège ton compte (et ton argent) avec un code à 6 chiffres depuis Google Authenticator, Authy,
            1Password ou toute app compatible TOTP.
          </p>
          <button
            className="btn btn-primary mt-4"
            disabled={loading}
            onClick={async () => {
              const data = await call('setup')
              if (data) setSetup(data)
            }}
          >
            <Fingerprint size={15} /> Activer la 2FA
          </button>
        </>
      )}

      {!enabled && setup && (
        <div className="mt-4 space-y-4">
          <div>
            <p className="text-sm text-muted">
              1. Scanne ce QR code avec ton app d&apos;authentification (Google Authenticator, Authy, 1Password…) :
            </p>
            {setup.qrDataUrl && (
              <div className="mt-3 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={setup.qrDataUrl}
                  alt="QR code de configuration 2FA"
                  width={200}
                  height={200}
                  className="rounded-xl border border-[var(--border)] bg-white p-2"
                />
              </div>
            )}
            <p className="mt-3 text-xs text-subtle">
              Pas de caméra ? Saisis cette clé manuellement :
            </p>
            <div className="mt-2 flex items-center gap-2">
              <code className="flex-1 break-all rounded-control border border-[var(--border)] bg-[var(--control-hover)] p-3 text-xs">
                {setup.secret}
              </code>
              <button
                className="btn btn-ghost shrink-0"
                onClick={async () => {
                  await navigator.clipboard.writeText(setup.secret)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 2000)
                }}
              >
                <Copy size={14} /> {copied ? 'Copié' : 'Copier'}
              </button>
            </div>
          </div>
          <div>
            <p className="text-sm text-muted">2. Entre le code à 6 chiffres généré :</p>
            <div className="mt-2 flex gap-2">
              <input
                className="input max-w-[140px] text-center font-mono tracking-widest"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
              />
              <button
                className="btn btn-primary"
                disabled={loading || code.length !== 6}
                onClick={async () => {
                  const data = await call('enable', true)
                  if (data?.recoveryCodes) setRecoveryCodes(data.recoveryCodes)
                  else if (data) router.refresh()
                }}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {enabled && (
        <div className="mt-4">
          <p className="text-sm text-muted">Pour désactiver, entre un code valide :</p>
          <div className="mt-2 flex gap-2">
            <input
              className="input max-w-[140px] text-center font-mono tracking-widest"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
            />
            <button
              className="btn btn-danger"
              disabled={loading || code.length !== 6}
              onClick={async () => {
                const data = await call('disable', true)
                if (data) router.refresh()
              }}
            >
              Désactiver
            </button>
          </div>
        </div>
      )}

      {recoveryCodes && (
        <div className="mt-4 rounded-control border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4">
          <p className="text-sm font-semibold text-[var(--warning-ink)]">
            Codes de récupération — affichés une seule fois, garde-les en lieu sûr
          </p>
          <p className="mt-1 text-xs text-[var(--warning-ink)] opacity-80">
            Chaque code remplace un code 2FA en cas de perte de ton téléphone (usage unique).
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-sm">
            {recoveryCodes.map((c) => (
              <code key={c} className="rounded bg-white/60 px-2 py-1 text-center">{c}</code>
            ))}
          </div>
          <button
            className="btn btn-secondary mt-3 text-xs"
            onClick={async () => {
              await navigator.clipboard.writeText(recoveryCodes.join('\n'))
            }}
          >
            Copier les codes
          </button>
          <button className="btn btn-primary ml-2 mt-3 text-xs" onClick={() => router.refresh()}>
            J&apos;ai sauvegardé mes codes
          </button>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-[var(--danger-ink)]">{error}</p>}
    </div>
  )
}

const KYC_STATUS_UI: Record<string, { label: string; badge: string }> = {
  NONE: { label: 'Non vérifiée', badge: 'badge' },
  PENDING: { label: 'En cours de vérification', badge: 'badge badge-warning' },
  VERIFIED: { label: 'Vérifiée', badge: 'badge badge-success' },
  REJECTED: { label: 'Refusée', badge: 'badge badge-danger' },
}

export function KycCard({ status, note }: { status: string; note?: string | null }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    birthDate: '',
    country: 'FR',
    address: '',
    documentType: 'ID_CARD',
    documentNumber: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const ui = KYC_STATUS_UI[status] ?? KYC_STATUS_UI.NONE

  async function submit() {
    setLoading(true)
    setError(null)
    const res = await fetch('/api/kyc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || 'Erreur')
      return
    }
    router.refresh()
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <Fingerprint size={16} className="text-subtle" />
        <span className="section-title">Identité (KYC)</span>
        <span className={`${ui.badge} ml-auto`}>{ui.label}</span>
      </div>
      <p className="mt-2 text-sm text-muted">
        Requise au-delà de 100 € de retraits cumulés (lutte anti-fraude et anti-blanchiment). Données
        chiffrées, revues par notre équipe sous 72 h.
      </p>
      {status === 'REJECTED' && note && (
        <p className="mt-2 rounded-control border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger-ink)]">
          Motif du refus : {note}
        </p>
      )}

      {(status === 'NONE' || status === 'REJECTED') && !open && (
        <button className="btn btn-secondary mt-4" onClick={() => setOpen(true)}>
          {status === 'REJECTED' ? 'Soumettre à nouveau' : 'Vérifier mon identité'}
        </button>
      )}

      {(status === 'NONE' || status === 'REJECTED') && open && (
        <div className="mt-4 space-y-3">
          <div>
            <label className="label">Nom complet (état civil)</label>
            <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Date de naissance</label>
              <input type="date" className="input" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
            </div>
            <div>
              <label className="label">Pays (ISO2)</label>
              <input className="input" maxLength={2} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value.toUpperCase() })} />
            </div>
          </div>
          <div>
            <label className="label">Adresse postale</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Type de document</label>
              <select className="select" value={form.documentType} onChange={(e) => setForm({ ...form, documentType: e.target.value })}>
                <option value="ID_CARD">Carte d&apos;identité</option>
                <option value="PASSPORT">Passeport</option>
                <option value="DRIVING_LICENSE">Permis de conduire</option>
              </select>
            </div>
            <div>
              <label className="label">Numéro du document</label>
              <input className="input" value={form.documentNumber} onChange={(e) => setForm({ ...form, documentNumber: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary" disabled={loading} onClick={submit}>
            {loading ? 'Envoi…' : 'Soumettre pour vérification'}
          </button>
          {error && <p className="text-sm text-[var(--danger-ink)]">{error}</p>}
        </div>
      )}
    </div>
  )
}
