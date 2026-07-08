import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createPlacementSchema } from '@/lib/validation'
import { generateApiKey } from '@/lib/crypto'
import { writeAuditLog } from '@/lib/audit'
import { checkRateLimit } from '@/lib/rate-limit'
import { assertPublicHttpUrl } from '@/lib/net-guard'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const placements = await prisma.placement.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: { boostProfile: true },
  })

  return NextResponse.json({
    placements: placements.map((p) => ({ ...p, apiKeyHash: undefined, webhookSecretEnc: undefined })),
  })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const allowed = await checkRateLimit(`create-placement:${session.user.id}`, 20, 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de placements créés récemment.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  const parsed = createPlacementSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Données invalides' }, { status: 400 })
  }

  // Anti-SSRF : un webhook fourni ne doit pas viser le réseau interne.
  if (parsed.data.webhookUrl) {
    try {
      await assertPublicHttpUrl(parsed.data.webhookUrl)
    } catch {
      return NextResponse.json(
        { error: 'URL de webhook invalide : elle doit être une adresse http(s) publique.' },
        { status: 400 }
      )
    }
  }

  const { fullKey, prefix, hash } = generateApiKey()

  const placement = await prisma.placement.create({
    data: {
      userId: session.user.id,
      name: parsed.data.name,
      type: parsed.data.type,
      category: parsed.data.category || null,
      countryCode: parsed.data.countryCode || null,
      language: parsed.data.language || 'fr',
      webhookUrl: parsed.data.webhookUrl || null,
      apiKeyPrefix: prefix,
      apiKeyHash: hash,
      status: 'PENDING',
      boostProfile: { create: {} },
    },
  })

  await writeAuditLog({
    actorId: session.user.id,
    action: 'placement.created',
    targetType: 'Placement',
    targetId: placement.id,
  })

  return NextResponse.json({ placement: { ...placement, apiKeyHash: undefined }, apiKey: fullKey })
}
