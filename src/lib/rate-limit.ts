import { prisma } from '@/lib/prisma'

/**
 * Fixed-window rate limiter backed by the RateLimit table.
 * Returns true if the call is allowed, false if the limit was exceeded.
 */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = new Date()

  const existing = await prisma.rateLimit.findUnique({ where: { key } })

  if (!existing || now.getTime() - existing.windowStart.getTime() > windowMs) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, windowStart: now },
      update: { count: 1, windowStart: now },
    })
    return true
  }

  if (existing.count >= limit) {
    return false
  }

  await prisma.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 } },
  })
  return true
}

export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return headers.get('x-real-ip') || '0.0.0.0'
}
