import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateApiKey } from '@/lib/crypto'
import { writeAuditLog } from '@/lib/audit'

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const placement = await prisma.placement.findUnique({ where: { id: params.id } })
  if (!placement || placement.userId !== session.user.id) {
    return NextResponse.json({ error: 'Placement introuvable' }, { status: 404 })
  }

  const { fullKey, prefix, hash } = generateApiKey()

  await prisma.placement.update({
    where: { id: placement.id },
    data: { apiKeyPrefix: prefix, apiKeyHash: hash },
  })

  await writeAuditLog({ actorId: session.user.id, action: 'placement.key_regenerated', targetType: 'Placement', targetId: placement.id })

  return NextResponse.json({ apiKey: fullKey })
}
