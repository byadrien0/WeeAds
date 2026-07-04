import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createCampaignSchema } from '@/lib/validation'
import { generateLinkCode } from '@/lib/crypto'
import { writeAuditLog } from '@/lib/audit'
import { checkRateLimit } from '@/lib/rate-limit'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const campaigns = await prisma.campaign.findMany({
    where: { advertiserId: session.user.id },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ campaigns })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const allowed = await checkRateLimit(`create-campaign:${session.user.id}`, 20, 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de campagnes créées récemment.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  const parsed = createCampaignSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Données invalides' }, { status: 400 })
  }

  const data = parsed.data

  const campaign = await prisma.campaign.create({
    data: {
      advertiserId: session.user.id,
      name: data.name,
      type: data.type,
      headline: data.headline || null,
      body: data.body || null,
      ctaText: data.ctaText || null,
      targetUrl: data.targetUrl,
      linkCode: generateLinkCode(),
      bidModel: data.bidModel,
      bidAmountCents: data.bidAmountCents,
      budgetCents: data.budgetCents,
      dailyCapCents: data.dailyCapCents || null,
      targetPlatformTypes: data.targetPlatformTypes,
      targetCategories: data.targetCategories,
      targetCountries: data.targetCountries,
      frequencyCapPerUser: data.frequencyCapPerUser,
      startAt: data.startAt ? new Date(data.startAt) : null,
      endAt: data.endAt ? new Date(data.endAt) : null,
      hourStart: data.hourStart ?? null,
      hourEnd: data.hourEnd ?? null,
      status: 'DRAFT',
      creatives: data.assetUrl
        ? { create: [{ format: data.type, assetUrl: data.assetUrl, textContent: data.body || null }] }
        : data.body
          ? { create: [{ format: data.type, textContent: data.body }] }
          : undefined,
    },
  })

  await writeAuditLog({ actorId: session.user.id, action: 'campaign.created', targetType: 'Campaign', targetId: campaign.id })

  return NextResponse.json({ campaign })
}
