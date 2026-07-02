import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'

/**
 * Serving des campagnes pour un placement.
 * Cache mémoire 60 s par placement : les plugins pollent souvent, la liste
 * des campagnes actives change rarement — budget p95 < 100 ms.
 */
const SERVING_CACHE_TTL_MS = 60_000
const servingCache = new Map<string, { expiresAt: number; payload: unknown }>()

export async function GET(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const { placement } = auth

  const cached = servingCache.get(placement.id)
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.payload, { headers: { 'X-Cache': 'HIT' } })
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
  const now = new Date()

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
  servingCache.set(placement.id, { expiresAt: Date.now() + SERVING_CACHE_TTL_MS, payload })

  // Purge opportuniste pour éviter la croissance non bornée de la Map.
  if (servingCache.size > 5000) {
    const cutoff = Date.now()
    Array.from(servingCache.entries()).forEach(([key, value]) => {
      if (value.expiresAt <= cutoff) servingCache.delete(key)
    })
  }

  return NextResponse.json(payload, { headers: { 'X-Cache': 'MISS' } })
}
