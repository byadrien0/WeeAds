'use client'

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

export type ReportPoint = {
  date: string
  impressions: number
  clicks: number
  moneyCents: number
}

export function ReportChart({ points, moneyLabel }: { points: ReportPoint[]; moneyLabel: string }) {
  const data = points.map((p) => ({
    ...p,
    money: Math.round(p.moneyCents) / 100,
  }))

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="mintFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ec27f" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#0ec27f" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-subtle)' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: 'var(--text-subtle)' }} tickLine={false} axisLine={false} width={44} />
          <Tooltip
            formatter={(value: number, name: string) =>
              name === moneyLabel ? [`${value.toFixed(2)} €`, name] : [value.toLocaleString('fr-FR'), name]
            }
            contentStyle={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              fontSize: 12,
            }}
          />
          <Area type="monotone" dataKey="impressions" name="Impressions" stroke="#b8b0f8" fill="transparent" strokeWidth={2} />
          <Area type="monotone" dataKey="money" name={moneyLabel} stroke="#0ec27f" fill="url(#mintFill)" strokeWidth={2.5} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
