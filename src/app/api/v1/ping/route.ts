import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'
import { apiPingSchema } from '@/lib/validation'

export async function POST(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const body = await req.json().catch(() => ({}))
  const parsed = apiPingSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Payload invalide' }, { status: 400 })
  }

  const existingMeta = (auth.placement.metadata as Record<string, unknown>) || {}

  const updated = await prisma.placement.update({
    where: { id: auth.placement.id },
    data: {
      lastSeenAt: new Date(),
      status: auth.placement.status === 'PENDING' ? 'ACTIVE' : auth.placement.status,
      metadata: {
        ...existingMeta,
        ...(parsed.data.playerCount !== undefined ? { playerCount: parsed.data.playerCount } : {}),
        ...(parsed.data.version ? { version: parsed.data.version } : {}),
        ...(parsed.data.ip ? { ip: parsed.data.ip } : {}),
        ...(parsed.data.port ? { port: parsed.data.port } : {}),
      },
    },
  })

  return NextResponse.json({ ok: true, status: updated.status })
}
