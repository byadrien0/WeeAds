import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashIp, sha256Hex } from '@/lib/crypto'
import { clientIpFromHeaders, checkRateLimit } from '@/lib/rate-limit'
import { computePublisherEarningCents } from '@/lib/revenue'

export async function GET(req: NextRequest, { params }: { params: { code: string } }) {
  const campaign = await prisma.campaign.findUnique({ where: { linkCode: params.code } })

  if (!campaign || (campaign.status !== 'ACTIVE' && campaign.status !== 'PAUSED')) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  const ip = clientIpFromHeaders(req.headers)
  const ipHash = hashIp(ip)
  const placementId = req.nextUrl.searchParams.get('p')

  const allowed = await checkRateLimit(`click:${sha256Hex(`${ipHash}:${campaign.id}`)}`, 1, 10_000)
  const suspectFraud = !allowed

  let costCents = 0
  if (!suspectFraud && campaign.bidModel === 'CPC') {
    costCents = campaign.bidAmountCents
  }

  const placement = placementId ? await prisma.placement.findUnique({ where: { id: placementId }, include: { boostProfile: true } }) : null

  await prisma.click.create({
    data: {
      campaignId: campaign.id,
      placementId: placement?.id ?? null,
      ipHash,
      userAgent: req.headers.get('user-agent')?.slice(0, 300),
      costCents: Math.round(costCents),
      suspectFraud,
    },
  })

  if (costCents > 0) {
    await prisma.campaign.update({ where: { id: campaign.id }, data: { spentCents: { increment: Math.round(costCents) } } })

    if (placement) {
      const wallet = await prisma.wallet.findUnique({ where: { userId: placement.userId } })
      const earning = computePublisherEarningCents(costCents, placement.boostProfile?.multiplier ?? 1)
      if (wallet && earning > 0) {
        await prisma.$transaction([
          prisma.wallet.update({ where: { id: wallet.id }, data: { balanceCents: { increment: earning } } }),
          prisma.ledgerEntry.create({
            data: { walletId: wallet.id, type: 'EARNING', amountCents: earning, reason: `Clic — ${placement.name}` },
          }),
        ])
      }
    }
  }

  return NextResponse.redirect(campaign.targetUrl)
}
