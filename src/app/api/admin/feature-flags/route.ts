import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminApi } from '@/lib/admin-guard'
import { writeAuditLog } from '@/lib/audit'

export async function POST(req: NextRequest) {
  const admin = await requireAdminApi()
  if ('error' in admin) return NextResponse.json({ error: admin.error }, { status: admin.status })

  const body = await req.json().catch(() => ({}))
  const key = typeof body.key === 'string' ? body.key.trim().slice(0, 60) : null
  if (!key) return NextResponse.json({ error: 'Clé requise' }, { status: 400 })

  const flag = await prisma.featureFlag.upsert({
    where: { key },
    create: { key, enabled: Boolean(body.enabled), rolloutPercent: Number(body.rolloutPercent) || 0, description: body.description || null },
    update: { enabled: Boolean(body.enabled), rolloutPercent: Number(body.rolloutPercent) || 0 },
  })

  await writeAuditLog({ actorId: admin.id, action: 'feature_flag.updated', targetType: 'FeatureFlag', targetId: flag.id })

  return NextResponse.json({ flag })
}
