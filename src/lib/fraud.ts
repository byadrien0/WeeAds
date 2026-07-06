import { prisma } from '@/lib/prisma'
import type { FraudSeverity } from '@prisma/client'

/** Durée de quarantaine des gains quand un placement présente des signaux à risque. */
export const QUARANTINE_DAYS = 7

/** Impressions max pour une même ref (joueur/visiteur) dans un seul batch avant signal. */
export const BATCH_REF_VELOCITY_LIMIT = 30

/** Impressions max pour une même ref sur 24h avant signal fort. */
export const DAILY_REF_VELOCITY_LIMIT = 200

/** CTR au-delà duquel un placement à volume significatif est signalé (clics achetés/bots). */
export const CTR_ANOMALY_THRESHOLD = 0.15
export const CTR_ANOMALY_MIN_IMPRESSIONS = 1000

/** Nb de signaux HIGH non résolus déclenchant la suspension automatique du placement. */
export const AUTO_SUSPEND_HIGH_SIGNALS = 3

export async function recordFraudSignal(
  placementId: string,
  type: string,
  severity: FraudSeverity,
  meta?: Record<string, unknown>
) {
  // Déduplication : pas plus d'un signal identique par placement et par heure.
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
  const existing = await prisma.fraudSignal.findFirst({
    where: { placementId, type, resolvedAt: null, createdAt: { gte: oneHourAgo } },
  })
  if (existing) return existing

  const signal = await prisma.fraudSignal.create({
    data: { placementId, type, severity, meta: meta as object | undefined },
  })

  // Suspension automatique : au-delà de N signaux HIGH non résolus, le placement
  // est coupé (plus aucune diffusion ni crédit) jusqu'à revue par le staff.
  if (severity === 'HIGH') {
    const highCount = await prisma.fraudSignal.count({
      where: { placementId, severity: 'HIGH', resolvedAt: null },
    })
    if (highCount >= AUTO_SUSPEND_HIGH_SIGNALS) {
      await prisma.placement.updateMany({
        where: { id: placementId, status: { not: 'SUSPENDED' } },
        data: { status: 'SUSPENDED' },
      })
    }
  }

  return signal
}

/**
 * Un placement est en quarantaine si un signal HIGH non résolu a été émis
 * dans les 7 derniers jours : ses gains vont sur pendingCents (held) et ne
 * deviennent retirables qu'après libération par le cron fraude.
 */
export async function isQuarantined(placementId: string): Promise<boolean> {
  const since = new Date(Date.now() - QUARANTINE_DAYS * 24 * 60 * 60 * 1000)
  const signal = await prisma.fraudSignal.findFirst({
    where: { placementId, severity: 'HIGH', resolvedAt: null, createdAt: { gte: since } },
  })
  return Boolean(signal)
}

/** Libère les gains en quarantaine dont la période de vérification est écoulée. */
export async function releaseExpiredHolds(): Promise<number> {
  const now = new Date()
  const expired = await prisma.ledgerEntry.findMany({
    where: { held: true, heldUntil: { lte: now } },
    take: 500,
  })

  for (const entry of expired) {
    await prisma.$transaction([
      prisma.ledgerEntry.update({ where: { id: entry.id }, data: { held: false } }),
      prisma.wallet.update({
        where: { id: entry.walletId },
        data: {
          pendingCents: { decrement: entry.amountCents },
          balanceCents: { increment: entry.amountCents },
        },
      }),
    ])
  }

  return expired.length
}

/** Scan quotidien : signale les placements au CTR anormalement élevé (bots/clics frauduleux). */
export async function scanCtrAnomalies(): Promise<number> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)

  const impressionsByPlacement = await prisma.impression.groupBy({
    by: ['placementId'],
    where: { createdAt: { gte: since }, suspectFraud: false },
    _count: { id: true },
    having: { id: { _count: { gte: CTR_ANOMALY_MIN_IMPRESSIONS } } },
  })

  let signals = 0
  for (const row of impressionsByPlacement) {
    const clicks = await prisma.click.count({
      where: { placementId: row.placementId, createdAt: { gte: since } },
    })
    const ctr = clicks / row._count.id
    if (ctr > CTR_ANOMALY_THRESHOLD) {
      await recordFraudSignal(row.placementId, 'ctr_anomaly', 'HIGH', {
        ctr: Math.round(ctr * 1000) / 1000,
        impressions: row._count.id,
        clicks,
      })
      signals++
    }
  }

  return signals
}
