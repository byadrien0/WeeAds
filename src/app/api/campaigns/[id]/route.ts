import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const campaign = await prisma.campaign.findUnique({ where: { id: params.id }, include: { creatives: true } })
  if (!campaign || campaign.advertiserId !== session.user.id) {
    return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })
  }

  const [impressions, clicks, placementsJoined] = await Promise.all([
    prisma.impression.count({ where: { campaignId: campaign.id } }),
    prisma.click.count({ where: { campaignId: campaign.id } }),
    prisma.campaignPlacement.count({ where: { campaignId: campaign.id } }),
  ])

  return NextResponse.json({ campaign, stats: { impressions, clicks, placementsJoined } })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
  if (!campaign || campaign.advertiserId !== session.user.id) {
    return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const action = body.action

  if (action === 'pause' && campaign.status === 'ACTIVE') {
    const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: 'PAUSED' } })
    return NextResponse.json({ campaign: updated })
  }
  if (action === 'resume' && campaign.status === 'PAUSED') {
    const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: 'ACTIVE' } })
    return NextResponse.json({ campaign: updated })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
