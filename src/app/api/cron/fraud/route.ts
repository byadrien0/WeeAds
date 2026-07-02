import { NextRequest, NextResponse } from 'next/server'
import { releaseExpiredHolds, scanCtrAnomalies } from '@/lib/fraud'

/**
 * Cron anti-fraude — à appeler quotidiennement.
 * 1. Libère les gains en quarantaine dont la période de vérification est écoulée.
 * 2. Scanne les anomalies de CTR des dernières 24 h et émet des signaux.
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const [released, signals] = await Promise.all([releaseExpiredHolds(), scanCtrAnomalies()])

  return NextResponse.json({ ok: true, released, signals })
}
