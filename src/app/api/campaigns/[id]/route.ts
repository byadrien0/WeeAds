import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'
import { notifyUser } from '@/lib/notifications'
import { formatCents } from '@/lib/money'
import { invalidateServingCache } from '@/lib/serving-cache'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const campaign = await prisma.campaign.findUnique({ where: { id: params.id }, include: { creatives: true } })
  if (!campaign || campaign.advertiserId !== session.user.id) {
    return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })
  }

  const [impressions, clicks, placementsJoined] = await Promise.all([
    prisma.impression.count({ where: { campaignId: campaign.id } }),
    prisma.click.count({ where: { campaignId: campaign.id } }),
    prisma.campaignPlacement.count({ where: { campaignId: campaign.id } }),
  ])

  return NextResponse.json({ campaign, stats: { impressions, clicks, placementsJoined } })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
  if (!campaign || campaign.advertiserId !== session.user.id) {
    return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const action = body.action

  if (action === 'pause' && campaign.status === 'ACTIVE') {
    const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: 'PAUSED' } })
    invalidateServingCache()
    return NextResponse.json({ campaign: updated })
  }
  if (action === 'resume' && campaign.status === 'PAUSED') {
    const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: 'ACTIVE' } })
    invalidateServingCache()
    return NextResponse.json({ campaign: updated })
  }

  // Annulation définitive : rembourse le budget non dépensé sur le portefeuille.
  // Autorisée depuis DRAFT (rien à rembourser), PENDING_REVIEW, ACTIVE ou PAUSED.
  if (action === 'cancel' && ['DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED'].includes(campaign.status)) {
    // DRAFT : le budget n'a jamais été réservé (réservation à la soumission).
    const refundCents = campaign.status === 'DRAFT' ? 0 : Math.max(0, campaign.budgetCents - campaign.spentCents)

    const updated = await prisma.$transaction(async (tx) => {
      // Statut d'abord, avec garde sur le statut courant : si une impression
      // concurrente vient de passer la campagne à COMPLETED, on ne double pas.
      const res = await tx.campaign.updateMany({
        where: { id: campaign.id, status: campaign.status },
        data: { status: 'CANCELLED' },
      })
      if (res.count === 0) throw new Error('STATUS_RACE')

      if (refundCents > 0) {
        const wallet = await tx.wallet.upsert({
          where: { userId: campaign.advertiserId },
          update: { balanceCents: { increment: refundCents } },
          create: { userId: campaign.advertiserId, balanceCents: refundCents },
        })
        await tx.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            type: 'CAMPAIGN_REFUND',
            amountCents: refundCents,
            reason: `Annulation — ${campaign.name} (budget non dépensé)`,
            campaignId: campaign.id,
          },
        })
      }
      return tx.campaign.findUniqueOrThrow({ where: { id: campaign.id } })
    }).catch((e: Error) => {
      if (e.message === 'STATUS_RACE') return null
      throw e
    })

    if (!updated) {
      return NextResponse.json({ error: 'Le statut de la campagne vient de changer — recharge la page.' }, { status: 409 })
    }

    if (refundCents > 0) {
      await notifyUser(
        campaign.advertiserId,
        `Campagne « ${campaign.name} » annulée — ${formatCents(refundCents)} recrédités sur ton portefeuille.`,
        'SUCCESS'
      )
    }
    await writeAuditLog({
      actorId: session.user.id,
      action: 'campaign.cancelled',
      targetType: 'Campaign',
      targetId: campaign.id,
      meta: { refundCents },
    })

    return NextResponse.json({ campaign: updated, refundCents })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
