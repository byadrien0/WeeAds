import { NextRequest } from 'next/server'
import { processAffiliateCommissions } from '@/lib/affiliate'
import { runCron } from '@/lib/cron'

export async function POST(req: NextRequest) {
  return runCron('commissions', req, async () => {
    // Run interval must match the caller's schedule (default: last 24h) to avoid double-crediting.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const commissionsCreated = await processAffiliateCommissions(since)
    return { commissionsCreated }
  })
}
