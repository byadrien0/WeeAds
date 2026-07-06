import { NextRequest } from 'next/server'
import { aggregateDay } from '@/lib/stats'
import { runCron } from '@/lib/cron'

/**
 * Agrégation DailyStat — à appeler toutes les heures (cron externe).
 * Recalcule aujourd'hui + hier (couvre les événements arrivés après minuit).
 */
export async function POST(req: NextRequest) {
  return runCron('stats', req, async () => {
    const today = new Date()
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const [cellsToday, cellsYesterday] = await Promise.all([aggregateDay(today), aggregateDay(yesterday)])
    return { cellsToday, cellsYesterday }
  })
}
