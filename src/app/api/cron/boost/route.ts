import { NextRequest, NextResponse } from 'next/server'
import { recomputeAllBoosts } from '@/lib/boost'

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const processed = await recomputeAllBoosts()
  return NextResponse.json({ ok: true, processed })
}
