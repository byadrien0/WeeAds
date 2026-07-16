import { NextRequest, NextResponse } from 'next/server'
import { processAffiliateCommissions } from '@/lib/affiliate'
import { runCron } from '@/lib/cron'

export async function POST(req: NextRequest) {
  return NextResponse.json({ error: 'Cron désactivé' }, { status: 410 })
}
