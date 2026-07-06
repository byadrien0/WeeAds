import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'
import { apiImpressionSchema } from '@/lib/validation'
import { computeCpmImpressionCostCents, computePublisherEarningCents } from '@/lib/revenue'
import {
  recordFraudSignal,
  isQuarantined,
  QUARANTINE_DAYS,
  BATCH_REF_VELOCITY_LIMIT,
  DAILY_REF_VELOCITY_LIMIT,
} from '@/lib/fraud'
import { isSelfDealing, earningsMustBeHeld, originAllowed } from '@/lib/security'

// CORS : le SDK web reporte les impressions depuis les sites des éditeurs.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

/**
 * Ingestion des impressions — batch jusqu'à 500 événements par appel.
 * Optimisé : 4 requêtes de préchargement + createMany, au lieu de 3 requêtes
 * par événement. Garde-budget par campagne, capping de fréquence par ref,
 * signaux de fraude et quarantaine des gains suspects.
 */
export async function POST(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status, headers: CORS })

  const { placement } = auth

  // Verrouillage par domaine (placements Site web) : si des origines autorisées
  // sont configurées, la clé publique n'est acceptée que depuis ces domaines —
  // empêche l'usage d'une clé volée depuis un autre site.
  if (placement.type === 'WEBSITE' && placement.allowedOrigins.length > 0) {
    if (!originAllowed(placement.allowedOrigins, req.headers.get('origin'), req.headers.get('referer'))) {
      return NextResponse.json({ error: 'Origine non autorisée pour ce placement.' }, { status: 403, headers: CORS })
    }
  }

  const body = await req.json().catch(() => null)
  const parsed = apiImpressionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Payload invalide' }, { status: 400, headers: CORS })
  }

  const events = parsed.data.events
  const campaignIds = Array.from(new Set(events.map((e) => e.campaignId)))
  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)

  const [campaigns, joins, todayCounts, todaySpends, wallet, boostProfile, quarantined] = await Promise.all([
    prisma.campaign.findMany({ where: { id: { in: campaignIds }, status: 'ACTIVE' } }),
    prisma.campaignPlacement.findMany({
      where: { placementId: placement.id, campaignId: { in: campaignIds }, status: 'ACTIVE' },
    }),
    prisma.impression.groupBy({
      by: ['campaignId', 'ref'],
      where: { placementId: placement.id, campaignId: { in: campaignIds }, createdAt: { gte: startOfDay } },
      _count: { id: true },
    }),
    // Dépense du jour par campagne (tous placements confondus) — plafond journalier.
    prisma.impression.groupBy({
      by: ['campaignId'],
      where: { campaignId: { in: campaignIds }, createdAt: { gte: startOfDay } },
      _sum: { costCents: true },
    }),
    prisma.wallet.findUnique({ where: { userId: placement.userId } }),
    prisma.boostProfile.findUnique({ where: { placementId: placement.id } }),
    isQuarantined(placement.id),
  ])

  const campaignsById = new Map(campaigns.map((c) => [c.id, c]))
  const joinedIds = new Set(joins.map((j) => j.campaignId))
  const boostMultiplier = boostProfile?.multiplier ?? 1

  // Compteurs du jour par (campagne, ref) — préchargés puis incrémentés en mémoire.
  const refCounts = new Map<string, number>()
  for (const row of todayCounts) refCounts.set(`${row.campaignId}:${row.ref}`, row._count.id)

  // Budget restant par campagne, décrémenté au fil du batch.
  const remainingBudget = new Map<string, number>()
  for (const c of campaigns) remainingBudget.set(c.id, Math.max(0, c.budgetCents - c.spentCents))

  // Plafond journalier restant par campagne (Infinity si non défini).
  const todaySpendByCampaign = new Map(todaySpends.map((r) => [r.campaignId, r._sum.costCents ?? 0]))
  const remainingDailyCap = new Map<string, number>()
  for (const c of campaigns) {
    remainingDailyCap.set(
      c.id,
      c.dailyCapCents != null ? Math.max(0, c.dailyCapCents - (todaySpendByCampaign.get(c.id) ?? 0)) : Number.POSITIVE_INFINITY
    )
  }

  const batchRefTotals = new Map<string, number>()
  const rows: {
    campaignId: string
    placementId: string
    ref: string
    costCents: number
    suspectFraud: boolean
  }[] = []

  let accepted = 0
  let rejected = 0
  let totalEarningCents = 0
  const campaignSpend = new Map<string, number>()
  const exhausted = new Set<string>()

  for (const event of events) {
    const campaign = campaignsById.get(event.campaignId)
    if (!campaign || !joinedIds.has(event.campaignId)) {
      rejected++
      continue
    }
    // Anti auto-dealing : on ne facture jamais sa propre campagne sur son placement.
    if (isSelfDealing(placement.userId, campaign.advertiserId)) {
      rejected++
      continue
    }

    const refKey = `${campaign.id}:${event.ref}`
    const todayCount = refCounts.get(refKey) ?? 0
    refCounts.set(refKey, todayCount + 1)
    batchRefTotals.set(event.ref, (batchRefTotals.get(event.ref) ?? 0) + 1)

    const cap = campaign.frequencyCapPerUser ?? 3
    const overFrequencyCap = todayCount >= cap
    const overDailyVelocity = todayCount >= DAILY_REF_VELOCITY_LIMIT
    const suspectFraud = overFrequencyCap || overDailyVelocity

    let costCents = 0
    if (!suspectFraud && campaign.bidModel === 'CPM') {
      const raw = computeCpmImpressionCostCents(campaign.bidAmountCents)
      const budgetLeft = remainingBudget.get(campaign.id) ?? 0
      const dailyLeft = remainingDailyCap.get(campaign.id) ?? Number.POSITIVE_INFINITY

      // Plafond journalier atteint : impression non facturée (la campagne
      // reste ACTIVE — la dépense reprendra demain).
      if (dailyLeft <= 0) {
        rejected++
        continue
      }

      costCents = Math.min(Math.round(raw), budgetLeft, dailyLeft)
      if (costCents <= 0) {
        exhausted.add(campaign.id)
        rejected++
        continue
      }
      remainingBudget.set(campaign.id, budgetLeft - costCents)
      remainingDailyCap.set(campaign.id, dailyLeft - costCents)
      if (budgetLeft - costCents <= 0) exhausted.add(campaign.id)
    }

    rows.push({
      campaignId: campaign.id,
      placementId: placement.id,
      ref: event.ref,
      costCents,
      suspectFraud,
    })

    if (!suspectFraud && costCents > 0) {
      campaignSpend.set(campaign.id, (campaignSpend.get(campaign.id) ?? 0) + costCents)
      totalEarningCents += computePublisherEarningCents(costCents, boostMultiplier)
    }

    accepted++
  }

  if (rows.length > 0) {
    await prisma.impression.createMany({ data: rows })
  }

  // Signal de vélocité : une même ref matraquée dans un seul batch.
  const worstRef = Array.from(batchRefTotals.entries()).sort((a, b) => b[1] - a[1])[0]
  if (worstRef && worstRef[1] > BATCH_REF_VELOCITY_LIMIT) {
    await recordFraudSignal(placement.id, 'ref_velocity', 'HIGH', { ref: worstRef[0], count: worstRef[1] })
  }

  // Dépense annonceur + clôture des campagnes au budget épuisé.
  await Promise.all(
    Array.from(campaignSpend.entries()).map(([campaignId, spend]) =>
      prisma.campaign.update({ where: { id: campaignId }, data: { spentCents: { increment: spend } } })
    )
  )
  if (exhausted.size > 0) {
    await prisma.campaign.updateMany({
      where: { id: { in: Array.from(exhausted) }, status: 'ACTIVE' },
      data: { status: 'COMPLETED' },
    })
  }

  // Rétention des gains : signal de fraude, email non vérifié, ou placement en
  // rodage (14 j) → gains bloqués jusqu'à vérification.
  const { hold: held } = earningsMustBeHeld({
    placementCreatedAt: placement.createdAt,
    ownerEmailVerified: Boolean(placement.user.emailVerified),
    quarantined,
  })

  // Crédit éditeur — retenu (pendingCents + held) si nécessaire.
  if (wallet && totalEarningCents > 0) {
    if (held) {
      const heldUntil = new Date(Date.now() + QUARANTINE_DAYS * 24 * 60 * 60 * 1000)
      await prisma.$transaction([
        prisma.wallet.update({ where: { id: wallet.id }, data: { pendingCents: { increment: totalEarningCents } } }),
        prisma.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            type: 'EARNING',
            amountCents: totalEarningCents,
            reason: `Impressions — ${placement.name} (vérification en cours)`,
            held: true,
            heldUntil,
          },
        }),
      ])
    } else {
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
  }

  return NextResponse.json({ accepted, rejected, quarantined }, { headers: CORS })
}
