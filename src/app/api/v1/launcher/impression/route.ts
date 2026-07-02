import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAndConsumeToken } from '@/lib/launcher-token'
import { computeCpmImpressionCostCents, computePublisherEarningCents } from '@/lib/revenue'
import { isQuarantined, QUARANTINE_DAYS } from '@/lib/fraud'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'

// L'impression est reportée depuis la WebView du launcher (origine tierce) :
// CORS permissif, sûr car le jeton signé est la seule preuve exigée.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

function j(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, { status: init?.status ?? 200, headers: CORS })
}

/**
 * Valide et crédite une impression launcher à partir d'un jeton signé.
 * Ouvert (pas de clé API) car le jeton est infalsifiable et à usage unique —
 * il porte lui-même la preuve d'authenticité. Anti-fraude complet :
 * signature HMAC + expiration + nonce consommé + garde-budget + quarantaine.
 */
export async function POST(req: NextRequest) {
  const ip = clientIpFromHeaders(req.headers)
  const allowed = await checkRateLimit(`limpr:${ip}`, 240, 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de requêtes.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  const token = typeof body?.token === 'string' ? body.token : null
  if (!token) return NextResponse.json({ error: 'Jeton manquant.' }, { status: 400 })

  const result = await verifyAndConsumeToken(token)
  if (!result.ok) return NextResponse.json({ error: result.reason }, { status: 400 })

  const [campaign, placement] = await Promise.all([
    prisma.campaign.findUnique({ where: { id: result.campaignId } }),
    prisma.placement.findUnique({ where: { id: result.placementId } }),
  ])

  if (!campaign || !placement) return NextResponse.json({ error: 'Ressource introuvable.' }, { status: 404 })
  if (campaign.status !== 'ACTIVE' || campaign.spentCents >= campaign.budgetCents) {
    // Jeton valide mais campagne clôturée entre-temps : impression non facturée.
    return j({ ok: true, credited: false })
  }

  const costCents =
    campaign.bidModel === 'CPM'
      ? Math.min(Math.round(computeCpmImpressionCostCents(campaign.bidAmountCents)), campaign.budgetCents - campaign.spentCents)
      : 0

  const boost = await prisma.boostProfile.findUnique({ where: { placementId: placement.id } })
  const earningCents = computePublisherEarningCents(costCents, boost?.multiplier ?? 1)
  const quarantined = costCents > 0 ? await isQuarantined(placement.id) : false

  await prisma.impression.create({
    data: {
      campaignId: campaign.id,
      placementId: placement.id,
      ref: `launcher:${result.nonce.slice(0, 16)}`,
      costCents,
      suspectFraud: false,
    },
  })

  if (costCents > 0) {
    await prisma.campaign.update({ where: { id: campaign.id }, data: { spentCents: { increment: costCents } } })
    if (campaign.spentCents + costCents >= campaign.budgetCents) {
      await prisma.campaign.updateMany({ where: { id: campaign.id, status: 'ACTIVE' }, data: { status: 'COMPLETED' } })
    }
  }

  const wallet = await prisma.wallet.findUnique({ where: { userId: placement.userId } })
  if (wallet && earningCents > 0) {
    if (quarantined) {
      const heldUntil = new Date(Date.now() + QUARANTINE_DAYS * 24 * 60 * 60 * 1000)
      await prisma.$transaction([
        prisma.wallet.update({ where: { id: wallet.id }, data: { pendingCents: { increment: earningCents } } }),
        prisma.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            type: 'EARNING',
            amountCents: earningCents,
            reason: `Pub launcher — ${placement.name} (vérification en cours)`,
            held: true,
            heldUntil,
          },
        }),
      ])
    } else {
      await prisma.$transaction([
        prisma.wallet.update({ where: { id: wallet.id }, data: { balanceCents: { increment: earningCents } } }),
        prisma.ledgerEntry.create({
          data: { walletId: wallet.id, type: 'EARNING', amountCents: earningCents, reason: `Pub launcher — ${placement.name}` },
        }),
      ])
    }
  }

  return j({ ok: true, credited: costCents > 0 })
}
