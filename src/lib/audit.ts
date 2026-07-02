import { prisma } from '@/lib/prisma'

export async function writeAuditLog(params: {
  actorId?: string | null
  action: string
  targetType?: string
  targetId?: string
  meta?: Record<string, unknown>
}) {
  await prisma.auditLog.create({
    data: {
      actorId: params.actorId || null,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      meta: params.meta ? JSON.parse(JSON.stringify(params.meta)) : undefined,
    },
  })
}
