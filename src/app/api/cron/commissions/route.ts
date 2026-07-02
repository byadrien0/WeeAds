import { NextRequest, NextResponse } from 'next/server'
import { processAffiliateCommissions } from '@/lib/affiliate'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  // Run interval must match the caller's schedule (default: last 24h) to avoid double-crediting.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const commissionsCreated = await processAffiliateCommissions(since)
  return NextResponse.json({ ok: true, commissionsCreated })
}
