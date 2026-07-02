import { prisma } from '@/lib/prisma'
import type { NotificationLevel } from '@prisma/client'

export async function notifyUser(userId: string, message: string, level: NotificationLevel = 'INFO') {
  await prisma.notification.create({
    data: { userId, message, level },
  })
}
