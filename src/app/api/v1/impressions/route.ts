import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'
import { apiImpressionSchema } from '@/lib/validation'
import { computeCpmImpressionCostCents, computePublisherEarningCents } from '@/lib/revenue'

export async function POST(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const { placement } = auth

  const body = await req.json().catch(() => null)
  const parsed = apiImpressionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Payload invalide' }, { status: 400 })
  }

  const campaignIds = Array.from(new Set(parsed.data.events.map((e) => e.campaignId)))

  const [campaigns, wallet, boostProfile] = await Promise.all([
    prisma.campaign.findMany({ where: { id: { in: campaignIds }, status: 'ACTIVE' } }),
    prisma.wallet.findUnique({ where: { userId: placement.userId } }),
    prisma.boostProfile.findUnique({ where: { placementId: placement.id } }),
  ])
  const campaignsById = new Map(campaigns.map((c) => [c.id, c]))
  const boostMultiplier = boostProfile?.multiplier ?? 1

  let accepted = 0
  let rejected = 0
  let totalEarningCents = 0
  const campaignSpend = new Map<string, number>()

  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)

  for (const event of parsed.data.events) {
    const campaign = campaignsById.get(event.campaignId)
    if (!campaign) {
      rejected++
      continue
    }

    const joined = await prisma.campaignPlacement.findUnique({
      where: { campaignId_placementId: { campaignId: campaign.id, placementId: placement.id } },
    })
    if (!joined || joined.status !== 'ACTIVE') {
      rejected++
      continue
    }

    const todayCount = await prisma.impression.count({
      where: { campaignId: campaign.id, placementId: placement.id, ref: event.ref, createdAt: { gte: startOfDay } },
    })
    const cap = campaign.frequencyCapPerUser ?? 3
    const suspectFraud = todayCount >= cap

    const costCents = campaign.bidModel === 'CPM' && !suspectFraud ? computeCpmImpressionCostCents(campaign.bidAmountCents) : 0

    await prisma.impression.create({
      data: {
        campaignId: campaign.id,
        placementId: placement.id,
        ref: event.ref,
        costCents: Math.round(costCents),
        suspectFraud,
      },
    })

    if (!suspectFraud && costCents > 0) {
      campaignSpend.set(campaign.id, (campaignSpend.get(campaign.id) ?? 0) + costCents)
      totalEarningCents += computePublisherEarningCents(costCents, boostMultiplier)
    }

    accepted++
  }

  await Promise.all(
    Array.from(campaignSpend.entries()).map(([campaignId, spend]) =>
      prisma.campaign.update({ where: { id: campaignId }, data: { spentCents: { increment: Math.round(spend) } } })
    )
  )

  if (wallet && totalEarningCents > 0) {
    await prisma.$transaction([
      prisma.wallet.update({ where: { id: wallet.id }, data: { balanceCents: { increment: totalEarningCents } } }),
      prisma.ledgerEntry.create({
        data: {
          walletId: wallet.id,
          type: 'EARNING',
          amountCents: totalEarningCents,
          reason: `Impressions — ${placement.name}`,
        },
      }),
    ])
  }

  return NextResponse.json({ accepted, rejected })
}
