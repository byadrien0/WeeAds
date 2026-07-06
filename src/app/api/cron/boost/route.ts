import { NextRequest } from 'next/server'
import { recomputeAllBoosts } from '@/lib/boost'
import { runCron } from '@/lib/cron'

export async function POST(req: NextRequest) {
  return runCron('boost', req, async () => {
    const processed = await recomputeAllBoosts()
    return { processed }
  })
}
