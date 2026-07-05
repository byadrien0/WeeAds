import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'
import { notifyUser } from '@/lib/notifications'
import { formatCents } from '@/lib/money'
import { invalidateServingCache } from '@/lib/serving-cache'
import { generateLinkCode } from '@/lib/crypto'
import { z } from 'zod'

// Champs éditables (sans impact budgétaire). En DRAFT, tout est modifiable ;
// en ACTIVE/PAUSED, seuls créa + ciblage + URL (le budget est déjà réservé).
const editSchema = z.object({
  name: z.string().trim().min(3).max(80).optional(),
  headline: z.string().trim().max(120).nullable().optional(),
  body: z.string().trim().max(400).nullable().optional(),
  ctaText: z.string().trim().max(40).nullable().optional(),
  targetUrl: z.string().trim().url().startsWith('http').max(500).optional(),
  targetCategories: z.array(z.string().trim().max(40)).max(20).optional(),
  targetCountries: z.array(z.string().trim().length(2)).max(50).optional(),
  frequencyCapPerUser: z.number().int().min(1).max(100).optional(),
  hourStart: z.number().int().min(0).max(23).nullable().optional(),
  hourEnd: z.number().int().min(0).max(23).nullable().optional(),
})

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

  // Édition des champs (hors budget/enchère). Re-modération si la créa change.
  if (action === 'edit') {
    if (!['DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'PAUSED'].includes(campaign.status)) {
      return NextResponse.json({ error: 'Cette campagne n\'est plus modifiable.' }, { status: 400 })
    }
    const parsed = editSchema.safeParse(body.data ?? {})
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Données invalides' }, { status: 400 })
    }
    const d = parsed.data
    // Si le contenu visible change sur une campagne déjà validée, repasser en modération.
    const creativeChanged =
      d.headline !== undefined || d.body !== undefined || d.ctaText !== undefined || d.targetUrl !== undefined
    const needsReview = creativeChanged && (campaign.status === 'ACTIVE' || campaign.status === 'PAUSED')

    const updated = await prisma.campaign.update({
      where: { id: campaign.id },
      data: {
        ...d,
        ...(needsReview ? { status: 'PENDING_REVIEW' } : {}),
      },
    })
    invalidateServingCache()
    await writeAuditLog({ actorId: session.user.id, action: 'campaign.edited', targetType: 'Campaign', targetId: campaign.id, meta: { needsReview } })
    return NextResponse.json({ campaign: updated, needsReview })
  }

  // Duplication : recrée un brouillon identique (nouveau linkCode).
  if (action === 'duplicate') {
    const src = await prisma.campaign.findUnique({ where: { id: campaign.id }, include: { creatives: true } })
    if (!src) return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })
    const copy = await prisma.campaign.create({
      data: {
        advertiserId: src.advertiserId,
        name: `${src.name} (copie)`,
        type: src.type,
        status: 'DRAFT',
        headline: src.headline,
        body: src.body,
        ctaText: src.ctaText,
        targetUrl: src.targetUrl,
        linkCode: generateLinkCode(),
        bidModel: src.bidModel,
        bidAmountCents: src.bidAmountCents,
        budgetCents: src.budgetCents,
        dailyCapCents: src.dailyCapCents,
        targetPlatformTypes: src.targetPlatformTypes,
        targetCategories: src.targetCategories,
        targetCountries: src.targetCountries,
        frequencyCapPerUser: src.frequencyCapPerUser,
        hourStart: src.hourStart,
        hourEnd: src.hourEnd,
        creatives: {
          create: src.creatives.map((cr) => ({
            format: cr.format,
            assetUrl: cr.assetUrl,
            textContent: cr.textContent,
            locale: cr.locale,
          })),
        },
      },
    })
    await writeAuditLog({ actorId: session.user.id, action: 'campaign.duplicated', targetType: 'Campaign', targetId: copy.id })
    return NextResponse.json({ campaign: copy })
  }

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
