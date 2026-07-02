import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'

export async function GET(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const { placement } = auth
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
  const now = new Date()

  const joined = await prisma.campaignPlacement.findMany({
    where: {
      placementId: placement.id,
      status: 'ACTIVE',
      campaign: {
        status: 'ACTIVE',
        OR: [{ startAt: null }, { startAt: { lte: now } }],
        AND: [{ OR: [{ endAt: null }, { endAt: { gte: now } }] }],
      },
    },
    include: { campaign: { include: { creatives: true } } },
  })

  const campaigns = joined
    .filter((cp) => cp.campaign.spentCents < cp.campaign.budgetCents)
    .map((cp) => ({
      campaignId: cp.campaign.id,
      type: cp.campaign.type,
      headline: cp.campaign.headline,
      body: cp.campaign.body,
      ctaText: cp.campaign.ctaText,
      trackedUrl: `${baseUrl}/r/${cp.campaign.linkCode}?p=${placement.id}`,
      bidModel: cp.campaign.bidModel,
      frequencyCapPerUser: cp.campaign.frequencyCapPerUser,
      creatives: cp.campaign.creatives.map((c) => ({
        format: c.format,
        assetUrl: c.assetUrl,
        textContent: c.textContent,
        locale: c.locale,
      })),
    }))

  return NextResponse.json({ campaigns })
}
