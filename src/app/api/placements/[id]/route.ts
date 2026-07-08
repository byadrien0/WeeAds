import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeAuditLog } from '@/lib/audit'
import { assertPublicHttpUrl } from '@/lib/net-guard'
import { hostOf } from '@/lib/security'

async function getOwnedPlacement(id: string, userId: string) {
  const placement = await prisma.placement.findUnique({ where: { id } })
  if (!placement || placement.userId !== userId) return null
  return placement
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const placement = await prisma.placement.findUnique({
    where: { id: params.id },
    include: {
      boostProfile: true,
      campaignPlacements: { include: { campaign: true }, orderBy: { joinedAt: 'desc' } },
    },
  })

  if (!placement || placement.userId !== session.user.id) {
    return NextResponse.json({ error: 'Placement introuvable' }, { status: 404 })
  }

  const [impressions, clicks] = await Promise.all([
    prisma.impression.count({ where: { placementId: placement.id } }),
    prisma.click.count({ where: { placementId: placement.id } }),
  ])

  return NextResponse.json({
    placement: { ...placement, apiKeyHash: undefined, webhookSecretEnc: undefined },
    stats: { impressions, clicks },
  })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const placement = await getOwnedPlacement(params.id, session.user.id)
  if (!placement) return NextResponse.json({ error: 'Placement introuvable' }, { status: 404 })

  const body = await req.json().catch(() => ({}))
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : undefined
  const webhookUrl = typeof body.webhookUrl === 'string' ? body.webhookUrl.trim().slice(0, 300) : undefined
  const autoFillEnabled = typeof body.autoFillEnabled === 'boolean' ? body.autoFillEnabled : undefined
  const autoFillMinBidCents =
    body.autoFillMinBidCents === null
      ? null
      : typeof body.autoFillMinBidCents === 'number'
        ? Math.max(0, Math.min(1_000_000, Math.round(body.autoFillMinBidCents)))
        : undefined

  // Anti-SSRF : un webhook non vide ne doit pas viser le réseau interne.
  if (webhookUrl) {
    try {
      await assertPublicHttpUrl(webhookUrl)
    } catch {
      return NextResponse.json(
        { error: 'URL de webhook invalide : elle doit être une adresse http(s) publique.' },
        { status: 400 }
      )
    }
  }

  // Domaines autorisés (placements Site web) : liste de hosts nettoyés, max 20.
  let allowedOrigins: string[] | undefined
  if (Array.isArray(body.allowedOrigins)) {
    const cleaned = (body.allowedOrigins as unknown[])
      .filter((o): o is string => typeof o === 'string')
      .map((o) => hostOf(o.trim()) || o.trim().toLowerCase())
      .filter((h) => h.length > 0 && h.length <= 100)
    allowedOrigins = Array.from(new Set<string>(cleaned)).slice(0, 20)
  }

  const updated = await prisma.placement.update({
    where: { id: placement.id },
    data: {
      ...(name ? { name } : {}),
      ...(webhookUrl !== undefined ? { webhookUrl: webhookUrl || null } : {}),
      ...(autoFillEnabled !== undefined ? { autoFillEnabled } : {}),
      ...(autoFillMinBidCents !== undefined ? { autoFillMinBidCents } : {}),
      ...(allowedOrigins !== undefined ? { allowedOrigins } : {}),
    },
  })

  return NextResponse.json({ placement: { ...updated, apiKeyHash: undefined, webhookSecretEnc: undefined } })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const placement = await getOwnedPlacement(params.id, session.user.id)
  if (!placement) return NextResponse.json({ error: 'Placement introuvable' }, { status: 404 })

  await prisma.placement.delete({ where: { id: placement.id } })
  await writeAuditLog({ actorId: session.user.id, action: 'placement.deleted', targetType: 'Placement', targetId: placement.id })

  return NextResponse.json({ ok: true })
}
