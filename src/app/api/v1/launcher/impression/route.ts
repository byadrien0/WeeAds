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

  // Coût théorique de l'impression (lecture potentiellement périmée — la garde
  // budget définitive est appliquée atomiquement en base ci-dessous).
  const wantedCostCents =
    campaign.bidModel === 'CPM' ? Math.round(computeCpmImpressionCostCents(campaign.bidAmountCents)) : 0

  const boost = await prisma.boostProfile.findUnique({ where: { placementId: placement.id } })
  const quarantined = wantedCostCents > 0 ? await isQuarantined(placement.id) : false
  const heldUntil = quarantined ? new Date(Date.now() + QUARANTINE_DAYS * 24 * 60 * 60 * 1000) : null

  // Toute la comptabilité (dépense annonceur + impression + crédit éditeur) est
  // atomique : soit tout est enregistré, soit rien. Empêche la divergence
  // dépense/crédit et la surdépense du budget en cas d'appels concurrents.
  const credited = await prisma.$transaction(async (tx) => {
    let costCents = 0

    if (wantedCostCents > 0) {
      // Incrément conditionnel : n'augmente spentCents que si le budget restant
      // le permet réellement (garde anti-surdépense côté SQL, pas côté lecture).
      const applied = await tx.campaign.updateMany({
        where: {
          id: campaign.id,
          status: 'ACTIVE',
          spentCents: { lte: campaign.budgetCents - wantedCostCents },
        },
        data: { spentCents: { increment: wantedCostCents } },
      })
      if (applied.count === 1) {
        costCents = wantedCostCents
        // Clôture la campagne si le budget est désormais épuisé.
        await tx.campaign.updateMany({
          where: { id: campaign.id, status: 'ACTIVE', spentCents: { gte: campaign.budgetCents } },
          data: { status: 'COMPLETED' },
        })
      }
    }

    await tx.impression.create({
      data: {
        campaignId: campaign.id,
        placementId: placement.id,
        ref: `launcher:${result.nonce.slice(0, 16)}`,
        costCents,
        suspectFraud: false,
      },
    })

    if (costCents > 0) {
      const earningCents = computePublisherEarningCents(costCents, boost?.multiplier ?? 1)
      const wallet = await tx.wallet.findUnique({ where: { userId: placement.userId } })
      if (wallet && earningCents > 0) {
        await tx.wallet.update({
          where: { id: wallet.id },
          data: quarantined
            ? { pendingCents: { increment: earningCents } }
            : { balanceCents: { increment: earningCents } },
        })
        await tx.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            type: 'EARNING',
            amountCents: earningCents,
            reason: quarantined
              ? `Pub launcher — ${placement.name} (vérification en cours)`
              : `Pub launcher — ${placement.name}`,
            held: quarantined,
            heldUntil,
          },
        })
      }
    }

    return costCents > 0
  })

  return j({ ok: true, credited })
}
