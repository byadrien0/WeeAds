import { prisma } from '@/lib/prisma'

const WINDOW_DAYS = 30
const MAX_MULTIPLIER = 1.5

function tierForVolume(totalImpressions: number): { tier: string; bonus: number } {
  if (totalImpressions >= 1_000_000) return { tier: 'diamond', bonus: 0.15 }
  if (totalImpressions >= 100_000) return { tier: 'platinum', bonus: 0.1 }
  if (totalImpressions >= 10_000) return { tier: 'gold', bonus: 0.06 }
  if (totalImpressions >= 1_000) return { tier: 'silver', bonus: 0.03 }
  return { tier: 'bronze', bonus: 0 }
}

/**
 * Recomputes the boost multiplier for a single placement from objective, transparent signals:
 * relative CTR performance, activity regularity, lifetime volume tier and active referrals.
 * Persists the result to BoostProfile and appends a snapshot to BoostHistory.
 */
export async function recomputeBoostForPlacement(placementId: string) {
  const placement = await prisma.placement.findUnique({ where: { id: placementId } })
  if (!placement) return null

  const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000)

  const [placementImpressions, placementClicks, lifetimeImpressions, owner] = await Promise.all([
    prisma.impression.count({ where: { placementId, createdAt: { gte: since }, suspectFraud: false } }),
    prisma.click.count({ where: { placementId, createdAt: { gte: since }, suspectFraud: false } }),
    prisma.impression.count({ where: { placementId, suspectFraud: false } }),
    prisma.user.findUnique({ where: { id: placement.userId } }),
  ])

  const placementCtr = placementImpressions > 0 ? placementClicks / placementImpressions : 0

  // Network average CTR across placements of the same type (rough proxy: assume ~2% baseline if no data).
  const networkAvgCtr = 0.02
  const ctrScore = Math.max(0, Math.min(1, placementCtr / (networkAvgCtr * 2)))

  const daysWithActivity = await prisma.$queryRaw<{ day: Date }[]>`
    SELECT DISTINCT date_trunc('day', "createdAt") as day
    FROM "Impression"
    WHERE "placementId" = ${placementId} AND "createdAt" >= ${since}
  `.catch(() => [] as { day: Date }[])

  const activeDays = daysWithActivity.length
  const uptimeScore = Math.max(0, Math.min(1, activeDays / 21))

  let streakDays = 0
  const sortedDays = daysWithActivity.map((d) => new Date(d.day).getTime()).sort((a, b) => b - a)
  let cursor = new Date()
  cursor.setHours(0, 0, 0, 0)
  for (const dayTs of sortedDays) {
    if (Math.abs(dayTs - cursor.getTime()) < 24 * 60 * 60 * 1000) {
      streakDays++
      cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000)
    } else break
  }

  const activeReferrals = owner
    ? await prisma.user.count({
        where: { referredById: owner.id, placements: { some: { lastSeenAt: { gte: since } } } },
      })
    : 0
  const referralScore = Math.max(0, Math.min(1, activeReferrals / 10))

  const { tier, bonus: volumeBonus } = tierForVolume(lifetimeImpressions)

  const multiplierRaw = 1 + 0.15 * ctrScore + 0.1 * uptimeScore + volumeBonus + 0.1 * referralScore
  const multiplier = Math.round(Math.min(MAX_MULTIPLIER, multiplierRaw) * 100) / 100

  const breakdown = { ctrScore, uptimeScore, volumeTier: tier, volumeBonus, referralScore, streakDays, placementCtr, networkAvgCtr }

  await prisma.boostProfile.upsert({
    where: { placementId },
    create: { placementId, multiplier, ctrScore, uptimeScore, volumeTier: tier, referralScore, streakDays },
    update: { multiplier, ctrScore, uptimeScore, volumeTier: tier, referralScore, streakDays },
  })

  await prisma.boostHistory.create({ data: { placementId, multiplier, breakdown } })

  return { multiplier, breakdown }
}

export async function recomputeAllBoosts() {
  const placements = await prisma.placement.findMany({ where: { status: 'ACTIVE' }, select: { id: true } })
  let processed = 0
  for (const p of placements) {
    await recomputeBoostForPlacement(p.id)
    processed++
  }
  return processed
}
