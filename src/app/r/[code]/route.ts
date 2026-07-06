import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashIp, sha256Hex } from '@/lib/crypto'
import { clientIpFromHeaders, checkRateLimit } from '@/lib/rate-limit'
import { computePublisherEarningCents } from '@/lib/revenue'
import { isQuarantined, QUARANTINE_DAYS } from '@/lib/fraud'
import { isSelfDealing, earningsMustBeHeld } from '@/lib/security'

/**
 * Redirection trackée d'un clic de campagne.
 * Même rigueur comptable que le pipeline d'impressions : facturation CPC
 * uniquement si la campagne est ACTIVE, plafonnée au budget restant, clôture
 * automatique au budget épuisé, gains éditeur soumis à la quarantaine.
 * Le joueur est TOUJOURS redirigé, même quand le clic n'est pas facturé.
 */
export async function GET(req: NextRequest, { params }: { params: { code: string } }) {
  const campaign = await prisma.campaign.findUnique({ where: { linkCode: params.code } })

  if (!campaign || (campaign.status !== 'ACTIVE' && campaign.status !== 'PAUSED')) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  const ip = clientIpFromHeaders(req.headers)
  const ipHash = hashIp(ip)
  const placementId = req.nextUrl.searchParams.get('p')

  // Anti double-clic : 1 clic facturable / IP / campagne / 10 s.
  const allowed = await checkRateLimit(`click:${sha256Hex(`${ipHash}:${campaign.id}`)}`, 1, 10_000)

  const placement = placementId
    ? await prisma.placement.findUnique({
        where: { id: placementId },
        include: { boostProfile: true, user: { select: { banned: true, emailVerified: true } } },
      })
    : null

  // Anti-fabrication : un clic crédité DOIT correspondre à une impression réellement
  // servie récemment pour ce couple (campagne, placement). Sans impression préalable,
  // le clic est considéré frauduleux (URL rejouée à la main / bot).
  let hasRecentImpression = true
  if (placement) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const imp = await prisma.impression.findFirst({
      where: { campaignId: campaign.id, placementId: placement.id, createdAt: { gte: since } },
      select: { id: true },
    })
    hasRecentImpression = Boolean(imp)
  }

  // Un clic est suspect (donc non facturé) si :
  //  - double-clic (rate limit), OU
  //  - auto-dealing (placement du même compte que l'annonceur), OU
  //  - placement bloqué (banni/suspendu/non actif), OU
  //  - aucune impression préalable (fabrication).
  const selfDealing = placement ? isSelfDealing(placement.userId, campaign.advertiserId) : false
  const placementBlocked = placement ? placement.user.banned || placement.status !== 'ACTIVE' : false
  const suspectFraud = !allowed || selfDealing || (placement ? placementBlocked || !hasRecentImpression : false)

  // Facturation : campagne ACTIVE uniquement, plafonnée au budget restant
  // et au plafond journalier s'il est défini.
  const budgetLeft = Math.max(0, campaign.budgetCents - campaign.spentCents)
  let costCents = 0
  if (!suspectFraud && campaign.status === 'ACTIVE' && campaign.bidModel === 'CPC') {
    let dailyLeft = Number.POSITIVE_INFINITY
    if (campaign.dailyCapCents != null) {
      const startOfDay = new Date()
      startOfDay.setHours(0, 0, 0, 0)
      const todaySpend = await prisma.click.aggregate({
        where: { campaignId: campaign.id, createdAt: { gte: startOfDay } },
        _sum: { costCents: true },
      })
      dailyLeft = Math.max(0, campaign.dailyCapCents - (todaySpend._sum.costCents ?? 0))
    }
    costCents = Math.min(campaign.bidAmountCents, budgetLeft, dailyLeft)
  }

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
    // Clôture au budget épuisé (même règle que les impressions).
    if (campaign.spentCents + costCents >= campaign.budgetCents) {
      await prisma.campaign.updateMany({ where: { id: campaign.id, status: 'ACTIVE' }, data: { status: 'COMPLETED' } })
    }

    if (placement) {
      const wallet = await prisma.wallet.findUnique({ where: { userId: placement.userId } })
      const earning = computePublisherEarningCents(costCents, placement.boostProfile?.multiplier ?? 1)
      if (wallet && earning > 0) {
        const quarantined = await isQuarantined(placement.id)
        const { hold: held } = earningsMustBeHeld({
          placementCreatedAt: placement.createdAt,
          ownerEmailVerified: Boolean(placement.user.emailVerified),
          quarantined,
        })
        if (held) {
          const heldUntil = new Date(Date.now() + QUARANTINE_DAYS * 24 * 60 * 60 * 1000)
          await prisma.$transaction([
            prisma.wallet.update({ where: { id: wallet.id }, data: { pendingCents: { increment: earning } } }),
            prisma.ledgerEntry.create({
              data: {
                walletId: wallet.id,
                type: 'EARNING',
                amountCents: earning,
                reason: `Clic — ${placement.name} (vérification en cours)`,
                held: true,
                heldUntil,
              },
            }),
          ])
        } else {
          await prisma.$transaction([
            prisma.wallet.update({ where: { id: wallet.id }, data: { balanceCents: { increment: earning } } }),
            prisma.ledgerEntry.create({
              data: { walletId: wallet.id, type: 'EARNING', amountCents: earning, reason: `Clic — ${placement.name}` },
            }),
          ])
        }
      }
    }
  }

  return NextResponse.redirect(campaign.targetUrl)
}
