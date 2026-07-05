import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'

/** PATCH — préférences du compte (opt-out digest email). */
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  if (typeof body.emailDigest !== 'boolean') {
    return NextResponse.json({ error: 'Paramètre invalide' }, { status: 400 })
  }

  await prisma.user.update({ where: { id: session.user.id }, data: { emailDigest: body.emailDigest } })
  return NextResponse.json({ ok: true })
}

/**
 * DELETE — suppression de compte (RGPD). Anonymise les données personnelles et
 * neutralise l'accès ; les écritures comptables (ledger, retraits, factures)
 * sont conservées pour l'obligation légale, détachées de toute donnée perso.
 */
export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const userId = session.user.id
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { wallet: true } })
  if (!user) return NextResponse.json({ error: 'Compte introuvable' }, { status: 404 })

  // Garde-fou : un solde retirable non nul doit d'abord être retiré.
  if ((user.wallet?.balanceCents ?? 0) >= 1000) {
    return NextResponse.json(
      { error: 'Ton solde retirable dépasse 10 € — effectue un retrait avant de supprimer ton compte.' },
      { status: 400 }
    )
  }

  const anon = `deleted-${userId.slice(-8)}`
  await prisma.user.update({
    where: { id: userId },
    data: {
      email: `${anon}@deleted.adnow.online`,
      name: 'Compte supprimé',
      username: null,
      passwordHash: null,
      avatarUrl: null,
      totpSecretEnc: null,
      totpEnabled: false,
      totpRecoveryHashes: [],
      kycDataEnc: null,
      banned: true,
      bannedReason: 'Compte supprimé à la demande de l\'utilisateur (RGPD).',
    },
  })
  // Détache les identités OAuth et les sessions.
  await prisma.account.deleteMany({ where: { userId } })
  await prisma.session.deleteMany({ where: { userId } })

  await writeAuditLog({ actorId: userId, action: 'account.deleted', targetType: 'User', targetId: userId })

  return NextResponse.json({ ok: true })
}
