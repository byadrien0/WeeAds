import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { EmailVerificationCard, TwoFactorCard, KycCard } from '@/components/dashboard/SecuritySettings'
import { EmailPrefsCard, DeleteAccountCard } from '@/components/dashboard/AccountSettings'

export default async function SettingsPage({ searchParams }: { searchParams: { email?: string; staff2fa?: string } }) {
  const sessionUser = await requireUser()
  const user = await prisma.user.findUniqueOrThrow({ where: { id: sessionUser.id } })

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="page-heading-title text-2xl">Paramètres</h1>

      {searchParams.staff2fa === 'requis' && (
        <div className="rounded-control border border-[var(--warning-border)] bg-[var(--warning-bg)] p-4 text-sm text-[var(--warning-ink)]">
          L&apos;accès au panel admin exige la double authentification — active-la ci-dessous.
        </div>
      )}
      {searchParams.email === 'verifie' && (
        <div className="rounded-control border border-[var(--success-border)] bg-[var(--success-bg)] p-4 text-sm text-[var(--success-ink)]">
          Adresse email vérifiée — retraits et campagnes débloqués.
        </div>
      )}
      {(searchParams.email === 'expire' || searchParams.email === 'invalide') && (
        <div className="rounded-control border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger-ink)]">
          Lien de vérification {searchParams.email === 'expire' ? 'expiré' : 'invalide'} — renvoie un email ci-dessous.
        </div>
      )}

      <div className="card p-6">
        <span className="section-title">Profil</span>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Nom</span>
            <span>{user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Email</span>
            <span>{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Rôle</span>
            <span className="badge">{user.role}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Membre depuis</span>
            <span>{new Date(user.createdAt).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>
      </div>

      <EmailVerificationCard verified={Boolean(user.emailVerified)} />
      <TwoFactorCard enabled={user.totpEnabled} />
      <KycCard status={user.kycStatus} note={user.kycNote} />
      <EmailPrefsCard emailDigest={user.emailDigest} />

      <div className="card p-6">
        <span className="section-title">Confidentialité & légal</span>
        <p className="mt-2 text-sm text-muted">
          Consulte nos{' '}
          <a href="/legal/confidentialite" className="text-[var(--mint-text)] underline">
            engagements RGPD
          </a>{' '}
          ou nos{' '}
          <a href="/legal/cgu" className="text-[var(--mint-text)] underline">
            conditions d&apos;utilisation
          </a>
          .
        </p>
      </div>

      <DeleteAccountCard />
    </div>
  )
}
