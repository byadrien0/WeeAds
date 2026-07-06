import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { publisherDailySeries, advertiserDailySeries } from '@/lib/stats'

function csvEscape(value: string): string {
  if (/[",;\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

/**
 * Export CSV des rapports (agrégats DailyStat).
 * ?scope=publisher|advertiser&days=30
 */
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const scope = req.nextUrl.searchParams.get('scope') === 'advertiser' ? 'advertiser' : 'publisher'
  const days = Math.min(365, Math.max(1, parseInt(req.nextUrl.searchParams.get('days') || '30', 10) || 30))

  let header: string[]
  let lines: string[][]

  if (scope === 'publisher') {
    const { placements, stats } = await publisherDailySeries(session.user.id, days)
    const nameById = new Map(placements.map((p) => [p.id, p.name]))
    header = ['date', 'placement', 'impressions', 'clics', 'gains_eur']
    lines = stats.map((s) => [
      s.date.toISOString().slice(0, 10),
      nameById.get(s.placementId ?? '') ?? s.placementId ?? '',
      String(s.impressions),
      String(s.clicks),
      (s.earningsCents / 100).toFixed(2),
    ])
  } else {
    const { campaigns, stats } = await advertiserDailySeries(session.user.id, days)
    const nameById = new Map(campaigns.map((c) => [c.id, c.name]))
    header = ['date', 'campagne', 'impressions', 'clics', 'ctr', 'depense_eur']
    lines = stats.map((s) => [
      s.date.toISOString().slice(0, 10),
      nameById.get(s.campaignId ?? '') ?? s.campaignId ?? '',
      String(s.impressions),
      String(s.clicks),
      s.impressions > 0 ? (s.clicks / s.impressions).toFixed(4) : '0',
      (s.spendCents / 100).toFixed(2),
    ])
  }

  const csv = [header, ...lines].map((row) => row.map(csvEscape).join(';')).join('\n')

  return new NextResponse('﻿' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="weeads-rapport-${scope}-${days}j.csv"`,
    },
  })
}
