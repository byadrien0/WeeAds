import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'
import { notifyUser } from '@/lib/notifications'
import { formatCents } from '@/lib/money'

/**
 * Soumet une campagne DRAFT à la modération en réservant son budget
 * depuis le portefeuille unifié de l'annonceur (plus de checkout par campagne).
 */
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) return NextResponse.json({ error: 'Compte introuvable' }, { status: 404 })
  if (!user.emailVerified) {
    return NextResponse.json(
      { error: 'Vérifie ton adresse email avant de lancer une campagne.', code: 'EMAIL_NOT_VERIFIED' },
      { status: 403 }
    )
  }

  const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
  if (!campaign || campaign.advertiserId !== session.user.id) {
    return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })
  }
  if (campaign.status !== 'DRAFT') {
    return NextResponse.json({ error: 'Cette campagne a déjà été soumise.' }, { status: 400 })
  }

  const wallet = await prisma.wallet.findUnique({ where: { userId: session.user.id } })
  const balance = wallet?.balanceCents ?? 0

  if (balance < campaign.budgetCents) {
    return NextResponse.json(
      {
        error: `Crédit insuffisant : il te manque ${formatCents(campaign.budgetCents - balance)}.`,
        code: 'INSUFFICIENT_FUNDS',
        missingCents: campaign.budgetCents - balance,
      },
      { status: 400 }
    )
  }

  try {
    await prisma.$transaction(async (tx) => {
      // Décrément conditionnel : échoue si le solde a bougé entre-temps (anti double-soumission).
      const updated = await tx.wallet.updateMany({
        where: { id: wallet!.id, balanceCents: { gte: campaign.budgetCents } },
        data: { balanceCents: { decrement: campaign.budgetCents } },
      })
      if (updated.count === 0) throw new Error('INSUFFICIENT_FUNDS_RACE')

      await tx.ledgerEntry.create({
        data: {
          walletId: wallet!.id,
          type: 'CAMPAIGN_SPEND',
          amountCents: -campaign.budgetCents,
          reason: `Réservation du budget — ${campaign.name}`,
          campaignId: campaign.id,
        },
      })
      await tx.campaign.update({ where: { id: campaign.id }, data: { status: 'PENDING_REVIEW' } })
    })
  } catch (e) {
    if (e instanceof Error && e.message === 'INSUFFICIENT_FUNDS_RACE') {
      return NextResponse.json({ error: 'Crédit insuffisant.', code: 'INSUFFICIENT_FUNDS' }, { status: 400 })
    }
    throw e
  }

  await notifyUser(
    session.user.id,
    `Budget de ${formatCents(campaign.budgetCents)} réservé — « ${campaign.name} » est en attente de modération.`,
    'SUCCESS'
  )
  await writeAuditLog({
    actorId: session.user.id,
    action: 'campaign.submitted',
    targetType: 'Campaign',
    targetId: campaign.id,
    meta: { budgetCents: campaign.budgetCents },
  })

  return NextResponse.json({ ok: true })
}
