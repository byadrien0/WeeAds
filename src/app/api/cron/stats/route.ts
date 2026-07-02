import { NextRequest, NextResponse } from 'next/server'
import { aggregateDay } from '@/lib/stats'

/**
 * Agrégation DailyStat — à appeler toutes les heures (cron externe).
 * Recalcule aujourd'hui + hier (couvre les événements arrivés après minuit).
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const today = new Date()
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)

  const [cellsToday, cellsYesterday] = await Promise.all([aggregateDay(today), aggregateDay(yesterday)])

  return NextResponse.json({ ok: true, cellsToday, cellsYesterday })
}
