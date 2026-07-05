'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { Mail, Trash2 } from 'lucide-react'

export function EmailPrefsCard({ emailDigest }: { emailDigest: boolean }) {
  const [on, setOn] = useState(emailDigest)
  const [busy, setBusy] = useState(false)

  async function toggle(next: boolean) {
    setOn(next)
    setBusy(true)
    await fetch('/api/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailDigest: next }),
    }).catch(() => {})
    setBusy(false)
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <Mail size={16} className="text-[var(--text-muted)]" />
        <span className="section-title">Préférences email</span>
      </div>
      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={on} disabled={busy} onChange={(e) => toggle(e.target.checked)} />
        Recevoir le récapitulatif hebdomadaire de mes gains
      </label>
      <p className="mt-1 text-xs text-subtle">
        Les emails transactionnels (retraits, modération, sécurité) restent toujours envoyés.
      </p>
    </div>
  )
}

export function DeleteAccountCard() {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function del() {
    setBusy(true)
    setError(null)
    const res = await fetch('/api/account', { method: 'DELETE' })
    const d = await res.json().catch(() => ({}))
    if (!res.ok) {
      setBusy(false)
      setError(d.error || 'Suppression impossible.')
      return
    }
    signOut({ callbackUrl: '/' })
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <Trash2 size={16} className="text-[var(--danger-ink)]" />
        <span className="section-title">Supprimer mon compte</span>
      </div>
      {!open ? (
        <>
          <p className="mt-2 text-sm text-muted">
            Supprime définitivement tes données personnelles (RGPD). Les écritures comptables légalement
            obligatoires sont conservées, détachées de ton identité.
          </p>
          <button className="btn btn-danger mt-4" onClick={() => setOpen(true)}>
            Supprimer mon compte
          </button>
        </>
      ) : (
        <div className="mt-3 rounded-control border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4">
          <p className="text-sm font-semibold text-[var(--danger-ink)]">Cette action est irréversible.</p>
          <p className="mt-1 text-xs text-[var(--danger-ink)] opacity-80">
            Tape <strong>SUPPRIMER</strong> pour confirmer. Retire ton solde éventuel avant.
          </p>
          <input className="input mt-3" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="SUPPRIMER" />
          {error && <p className="mt-2 text-sm text-[var(--danger-ink)]">{error}</p>}
          <div className="mt-3 flex gap-2">
            <button className="btn btn-danger" disabled={busy || confirm !== 'SUPPRIMER'} onClick={del}>
              {busy ? 'Suppression…' : 'Confirmer la suppression'}
            </button>
            <button className="btn btn-ghost" onClick={() => setOpen(false)}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  )
}
