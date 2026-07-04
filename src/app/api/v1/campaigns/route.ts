import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'
import { getCached, setCached, withinServingHours } from '@/lib/serving-cache'

/**
 * Serving des campagnes pour un placement.
 * Cache mémoire 60 s par placement (invalidé instantanément par la
 * modération/pause/annulation) : les plugins pollent souvent, la liste des
 * campagnes actives change rarement — budget p95 < 100 ms.
 */

// CORS : le SDK web appelle cette route depuis les sites des éditeurs.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS })
}

export async function GET(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status, headers: CORS })

  const { placement } = auth

  const cached = getCached(placement.id)
  if (cached) {
    return NextResponse.json(cached, { headers: { 'X-Cache': 'HIT', ...CORS } })
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
  const now = new Date()

  // Auto-fill : adhésion automatique aux campagnes éligibles selon les règles
  // de l'éditeur (enchère minimale) — l'inventaire reste toujours rempli.
  if (placement.autoFillEnabled) {
    const eligible = await prisma.campaign.findMany({
      where: {
        status: 'ACTIVE',
        targetPlatformTypes: { has: placement.type },
        ...(placement.autoFillMinBidCents ? { bidAmountCents: { gte: placement.autoFillMinBidCents } } : {}),
        OR: [{ startAt: null }, { startAt: { lte: now } }],
        AND: [{ OR: [{ endAt: null }, { endAt: { gte: now } }] }],
      },
      select: { id: true, spentCents: true, budgetCents: true, targetCountries: true },
      take: 50,
    })
    const toJoin = eligible.filter(
      (c) =>
        c.spentCents < c.budgetCents &&
        (c.targetCountries.length === 0 ||
          (placement.countryCode ? c.targetCountries.includes(placement.countryCode.toUpperCase()) : false))
    )
    if (toJoin.length > 0) {
      await prisma.campaignPlacement.createMany({
        data: toJoin.map((c) => ({ campaignId: c.id, placementId: placement.id })),
        skipDuplicates: true,
      })
    }
  }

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
    // Ciblage horaire (heures UTC — le cache 60 s rend la transition quasi exacte).
    .filter((cp) => withinServingHours(cp.campaign.hourStart, cp.campaign.hourEnd, now))
    // Ciblage géo : campagne sans ciblage pays = mondiale ; sinon le placement
    // doit déclarer un pays inclus dans la liste.
    .filter(
      (cp) =>
        cp.campaign.targetCountries.length === 0 ||
        (placement.countryCode ? cp.campaign.targetCountries.includes(placement.countryCode.toUpperCase()) : false)
    )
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

  const payload = { campaigns }
  setCached(placement.id, payload)

  return NextResponse.json(payload, { headers: { 'X-Cache': 'MISS', ...CORS } })
}
