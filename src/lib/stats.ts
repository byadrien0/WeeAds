import { prisma } from '@/lib/prisma'
import { computePublisherEarningCents } from '@/lib/revenue'

/** Tronque une date au jour UTC (clé de la table DailyStat). */
export function toUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}

/**
 * Agrège les événements bruts (Impression, Click) d'une journée en lignes
 * DailyStat (jour × campagne × placement). Idempotent : upsert.
 */
export async function aggregateDay(day: Date): Promise<number> {
  const start = toUtcDay(day)
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000)

  const [impressions, clicks] = await Promise.all([
    prisma.impression.groupBy({
      by: ['campaignId', 'placementId'],
      where: { createdAt: { gte: start, lt: end }, suspectFraud: false },
      _count: { id: true },
      _sum: { costCents: true },
    }),
    prisma.click.groupBy({
      by: ['campaignId', 'placementId'],
      where: { createdAt: { gte: start, lt: end }, suspectFraud: false, placementId: { not: null } },
      _count: { id: true },
      _sum: { costCents: true },
    }),
  ])

  type Key = string
  const cells = new Map<Key, { campaignId: string; placementId: string | null; impressions: number; clicks: number; spendCents: number }>()

  for (const row of impressions) {
    const key = `${row.campaignId}:${row.placementId}`
    cells.set(key, {
      campaignId: row.campaignId,
      placementId: row.placementId,
      impressions: row._count.id,
      clicks: 0,
      spendCents: row._sum.costCents ?? 0,
    })
  }
  for (const row of clicks) {
    const key = `${row.campaignId}:${row.placementId}`
    const cell = cells.get(key) ?? {
      campaignId: row.campaignId,
      placementId: row.placementId,
      impressions: 0,
      clicks: 0,
      spendCents: 0,
    }
    cell.clicks += row._count.id
    cell.spendCents += row._sum.costCents ?? 0
    cells.set(key, cell)
  }

  // Boost par placement pour estimer les gains éditeur du jour.
  const placementIds = Array.from(new Set(Array.from(cells.values()).map((c) => c.placementId).filter(Boolean))) as string[]
  const boosts = await prisma.boostProfile.findMany({ where: { placementId: { in: placementIds } } })
  const boostByPlacement = new Map(boosts.map((b) => [b.placementId, b.multiplier]))

  // Réécriture idempotente du jour : delete + createMany (l'upsert Prisma ne
  // supporte pas les colonnes nullables dans une contrainte unique composée).
  const data = Array.from(cells.values()).map((cell) => {
    const boost = cell.placementId ? boostByPlacement.get(cell.placementId) ?? 1 : 1
    return {
      date: start,
      campaignId: cell.campaignId,
      placementId: cell.placementId,
      impressions: cell.impressions,
      clicks: cell.clicks,
      spendCents: cell.spendCents,
      earningsCents: computePublisherEarningCents(cell.spendCents, boost),
    }
  })

  await prisma.$transaction([
    prisma.dailyStat.deleteMany({ where: { date: start } }),
    ...(data.length > 0 ? [prisma.dailyStat.createMany({ data })] : []),
  ])

  return cells.size
}

/** Série journalière pour les rapports éditeur (par placements de l'utilisateur). */
export async function publisherDailySeries(userId: string, days: number) {
  const since = toUtcDay(new Date(Date.now() - days * 24 * 60 * 60 * 1000))
  const placements = await prisma.placement.findMany({ where: { userId }, select: { id: true, name: true } })
  const placementIds = placements.map((p) => p.id)

  const stats = await prisma.dailyStat.findMany({
    where: { placementId: { in: placementIds }, date: { gte: since } },
    orderBy: { date: 'asc' },
  })

  return { placements, stats }
}

/** Série journalière pour les rapports annonceur (par campagnes de l'utilisateur). */
export async function advertiserDailySeries(userId: string, days: number) {
  const since = toUtcDay(new Date(Date.now() - days * 24 * 60 * 60 * 1000))
  const campaigns = await prisma.campaign.findMany({
    where: { advertiserId: userId },
    select: { id: true, name: true },
  })
  const campaignIds = campaigns.map((c) => c.id)

  const stats = await prisma.dailyStat.findMany({
    where: { campaignId: { in: campaignIds }, date: { gte: since } },
    orderBy: { date: 'asc' },
  })

  return { campaigns, stats }
}
