import { requireUser } from '@/lib/session'

export default async function SettingsPage() {
  const user = await requireUser()

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="page-heading-title text-2xl">Paramètres</h1>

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

      <div className="card p-6">
        <span className="section-title">Confidentialité & légal</span>
        <p className="mt-2 text-sm text-muted">
          Consulte nos{' '}
          <a href="/legal/confidentialite" className="text-[var(--brand)] underline">
            engagements RGPD
          </a>{' '}
          ou nos{' '}
          <a href="/legal/cgu" className="text-[var(--brand)] underline">
            conditions d'utilisation
          </a>
          .
        </p>
      </div>
    </div>
  )
}
