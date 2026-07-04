import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { releaseExpiredHolds, scanCtrAnomalies } from '@/lib/fraud'

/**
 * Cron anti-fraude — à appeler quotidiennement.
 * 1. Libère les gains en quarantaine dont la période de vérification est écoulée.
 * 2. Scanne les anomalies de CTR des dernières 24 h et émet des signaux.
 * 3. Purge la table RateLimit (clés de fenêtres expirées + nonces launcher
 *    consommés) — sans purge, une ligne par impression launcher s'accumule
 *    pour toujours sur le chemin chaud de l'authentification API.
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000)
  const [released, signals, purged] = await Promise.all([
    releaseExpiredHolds(),
    scanCtrAnomalies(),
    prisma.rateLimit.deleteMany({ where: { windowStart: { lt: cutoff } } }),
  ])

  return NextResponse.json({ ok: true, released, signals, purged: purged.count })
}
