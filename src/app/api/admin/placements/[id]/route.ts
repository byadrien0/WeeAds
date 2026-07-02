import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireStaffApi } from '@/lib/admin-guard'
import { writeAuditLog } from '@/lib/audit'
import { notifyUser } from '@/lib/notifications'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const staff = await requireStaffApi()
  if ('error' in staff) return NextResponse.json({ error: staff.error }, { status: staff.status })

  const placement = await prisma.placement.findUnique({ where: { id: params.id } })
  if (!placement) return NextResponse.json({ error: 'Placement introuvable' }, { status: 404 })

  const body = await req.json().catch(() => ({}))
  const action = body.action as 'activate' | 'suspend'

  const status = action === 'activate' ? 'ACTIVE' : action === 'suspend' ? 'SUSPENDED' : null
  if (!status) return NextResponse.json({ error: 'Action invalide' }, { status: 400 })

  const updated = await prisma.placement.update({ where: { id: placement.id }, data: { status } })
  await notifyUser(placement.userId, `Ton placement « ${placement.name} » est maintenant ${status === 'ACTIVE' ? 'actif' : 'suspendu'}.`, status === 'ACTIVE' ? 'SUCCESS' : 'WARNING')
  await writeAuditLog({ actorId: staff.id, action: `placement.${action}`, targetType: 'Placement', targetId: placement.id })

  return NextResponse.json({ placement: { ...updated, apiKeyHash: undefined, webhookSecretEnc: undefined } })
}
