import { prisma } from '@/lib/prisma'

const PUBLISHER_REFERRAL_RATE = 0.05
const ADVERTISER_REFERRAL_RATE = 0.05

/**
 * Credits referrer commissions for referred users' activity within [since, now).
 * Commissions are funded by WeeAds's own margin — never deducted from the referred user's earnings.
 * Intended to run once per period (e.g. daily cron); the window should match the run interval to
 * avoid double-crediting the same activity.
 */
export async function processAffiliateCommissions(since: Date) {
  let commissionsCreated = 0

  const referredEarners = await prisma.ledgerEntry.findMany({
    where: { type: 'EARNING', createdAt: { gte: since }, wallet: { user: { referredById: { not: null } } } },
    include: { wallet: { include: { user: true } } },
  })

  for (const entry of referredEarners) {
    const referredUser = entry.wallet.user
    if (!referredUser.referredById || entry.amountCents <= 0) continue

    const commissionCents = Math.round(entry.amountCents * PUBLISHER_REFERRAL_RATE)
    if (commissionCents <= 0) continue

    await creditCommission(referredUser.referredById, referredUser.id, 'publisher_earning', commissionCents)
    commissionsCreated++
  }

  const referredPurchases = await prisma.purchase.findMany({
    where: { status: 'PAID', createdAt: { gte: since }, advertiser: { referredById: { not: null } } },
    include: { advertiser: true },
  })

  for (const purchase of referredPurchases) {
    const advertiser = purchase.advertiser
    if (!advertiser.referredById) continue

    const commissionCents = Math.round(purchase.amountCents * ADVERTISER_REFERRAL_RATE)
    if (commissionCents <= 0) continue

    await creditCommission(advertiser.referredById, advertiser.id, 'advertiser_spend', commissionCents)
    commissionsCreated++
  }

  return commissionsCreated
}

async function creditCommission(referrerId: string, referredUserId: string, sourceType: string, amountCents: number) {
  const referrerWallet = await prisma.wallet.upsert({
    where: { userId: referrerId },
    create: { userId: referrerId },
    update: {},
  })

  await prisma.$transaction([
    prisma.affiliateCommission.create({
      data: { referrerId, referredUserId, sourceType, amountCents },
    }),
    prisma.wallet.update({ where: { id: referrerWallet.id }, data: { balanceCents: { increment: amountCents } } }),
    prisma.ledgerEntry.create({
      data: { walletId: referrerWallet.id, type: 'REFERRAL_COMMISSION', amountCents, reason: `Commission d'affiliation (${sourceType})` },
    }),
  ])
}
