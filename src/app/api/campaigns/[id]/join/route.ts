import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const placementId = typeof body.placementId === 'string' ? body.placementId : null
  if (!placementId) return NextResponse.json({ error: 'placementId requis' }, { status: 400 })

  const [campaign, placement] = await Promise.all([
    prisma.campaign.findUnique({ where: { id: params.id } }),
    prisma.placement.findUnique({ where: { id: placementId } }),
  ])

  if (!campaign || campaign.status !== 'ACTIVE') {
    return NextResponse.json({ error: 'Campagne indisponible' }, { status: 404 })
  }
  if (!placement || placement.userId !== session.user.id) {
    return NextResponse.json({ error: 'Placement introuvable' }, { status: 404 })
  }
  if (placement.status !== 'ACTIVE') {
    return NextResponse.json({ error: 'Ce placement doit être actif pour rejoindre une campagne.' }, { status: 400 })
  }
  if (!campaign.targetPlatformTypes.includes(placement.type)) {
    return NextResponse.json({ error: 'Cette campagne ne cible pas ce type de plateforme.' }, { status: 400 })
  }

  const existing = await prisma.campaignPlacement.findUnique({
    where: { campaignId_placementId: { campaignId: campaign.id, placementId: placement.id } },
  })
  if (existing) {
    return NextResponse.json({ error: 'Déjà rejoint.' }, { status: 400 })
  }

  const joined = await prisma.campaignPlacement.create({
    data: { campaignId: campaign.id, placementId: placement.id },
  })

  await writeAuditLog({
    actorId: session.user.id,
    action: 'campaign.joined',
    targetType: 'CampaignPlacement',
    targetId: joined.id,
    meta: { campaignId: campaign.id, placementId: placement.id },
  })

  return NextResponse.json({ ok: true })
}
