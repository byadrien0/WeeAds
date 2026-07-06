import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticatePlacement } from '@/lib/api-auth'

/**
 * Résumé de monétisation d'un placement launcher — consommé par LaunchAura
 * pour afficher un petit visuel de stats (les stats détaillées restent sur WeeAds).
 */
export async function GET(req: NextRequest) {
  const auth = await authenticatePlacement(req)
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const { placement } = auth
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const [impr30, imprTotal, earnAgg, wallet] = await Promise.all([
    prisma.impression.count({ where: { placementId: placement.id, suspectFraud: false, createdAt: { gte: since } } }),
    prisma.impression.count({ where: { placementId: placement.id, suspectFraud: false } }),
    prisma.ledgerEntry.aggregate({
      where: { wallet: { userId: placement.userId }, type: 'EARNING', reason: { contains: 'launcher' } },
      _sum: { amountCents: true },
    }),
    prisma.wallet.findUnique({ where: { userId: placement.userId } }),
  ])

  return NextResponse.json({
    placementName: placement.name,
    status: placement.status,
    impressions30d: impr30,
    impressionsTotal: imprTotal,
    earningsTotalCents: earnAgg._sum.amountCents ?? 0,
    walletBalanceCents: wallet?.balanceCents ?? 0,
    currency: wallet?.currency ?? 'EUR',
  })
}
