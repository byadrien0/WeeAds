import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'
import { signImpressionToken } from '@/lib/launcher-token'
import { withinServingHours } from '@/lib/serving-cache'

/**
 * Pont launcher — renvoie UNE publicité à afficher sur l'écran de démarrage,
 * accompagnée d'un jeton d'impression signé (à renvoyer sur /impression).
 *
 * Appelé côté serveur par LaunchAura (la clé de placement ne transite jamais
 * par le client). Auto-matching : pas besoin de rejoindre les campagnes à la
 * main, on sélectionne la meilleure campagne éligible ciblant les launchers.
 */
export async function POST(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const { placement } = auth
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
  const now = new Date()

  // Heartbeat : active le placement au premier appel.
  await prisma.placement.update({
    where: { id: placement.id },
    data: {
      lastSeenAt: now,
      status: placement.status === 'PENDING' ? 'ACTIVE' : placement.status,
    },
  })

  const candidates = await prisma.campaign.findMany({
    where: {
      status: 'ACTIVE',
      targetPlatformTypes: { has: 'LAUNCHER' },
      OR: [{ startAt: null }, { startAt: { lte: now } }],
      AND: [{ OR: [{ endAt: null }, { endAt: { gte: now } }] }],
    },
    include: { creatives: true },
    orderBy: { bidAmountCents: 'desc' },
    take: 25,
  })

  const eligible = candidates.filter((c) => {
    if (c.spentCents >= c.budgetCents) return false
    if (!withinServingHours(c.hourStart, c.hourEnd, now)) return false
    if (c.targetCountries.length > 0) {
      if (!placement.countryCode) return false
      if (!c.targetCountries.includes(placement.countryCode.toUpperCase())) return false
    }
    return true
  })

  if (eligible.length === 0) {
    return NextResponse.json({ ad: null })
  }

  // Enchère simple : la campagne la mieux-disante est déjà en tête (orderBy).
  const campaign = eligible[0]
  const creative = campaign.creatives.find((cr) => cr.format === 'VIDEO' || cr.format === 'IMAGE_BANNER') ?? campaign.creatives[0]

  const token = signImpressionToken(campaign.id, placement.id)

  return NextResponse.json({
    ad: {
      campaignId: campaign.id,
      format: creative?.format ?? campaign.type,
      headline: campaign.headline,
      body: campaign.body,
      ctaText: campaign.ctaText,
      assetUrl: creative?.assetUrl ?? null,
      clickUrl: `${baseUrl}/r/${campaign.linkCode}?p=${placement.id}`,
      token,
    },
  })
}
