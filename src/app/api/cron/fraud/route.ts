import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { releaseExpiredHolds, scanCtrAnomalies } from '@/lib/fraud'
import { runCron } from '@/lib/cron'

/**
 * Cron anti-fraude — à appeler quotidiennement.
 * 1. Libère les gains en quarantaine dont la période de vérification est écoulée.
 * 2. Scanne les anomalies de CTR des dernières 24 h et émet des signaux.
 * 3. Purge la table RateLimit (clés de fenêtres expirées + nonces launcher
 *    consommés) — sans purge, une ligne par impression launcher s'accumule
 *    pour toujours sur le chemin chaud de l'authentification API.
 */
export async function POST(req: NextRequest) {
  return runCron('fraud', req, async () => {
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000)
    const [released, signals, purged] = await Promise.all([
      releaseExpiredHolds(),
      scanCtrAnomalies(),
      prisma.rateLimit.deleteMany({ where: { windowStart: { lt: cutoff } } }),
    ])
    return { released, signals, purged: purged.count }
  })
}
