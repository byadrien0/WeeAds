'use client'

import { useState } from 'react'
import { Coins, Megaphone } from 'lucide-react'

function eur(n: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}
function num(n: number) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n))
}

/** Deux simulateurs : gains éditeur & portée annonceur. Chiffres indicatifs. */
export function PricingSimulator() {
  // Éditeur
  const [dailyViews, setDailyViews] = useState(2000)
  const [cpm, setCpm] = useState(2.5)
  const [boost, setBoost] = useState(1.2)
  const monthlyImpr = dailyViews * 30
  const publisherMonthly = (monthlyImpr / 1000) * cpm * 0.7 * boost

  // Annonceur
  const [budget, setBudget] = useState(200)
  const [advCpm, setAdvCpm] = useState(2.5)
  const impressions = (budget / advCpm) * 1000
  const estClicks = impressions * 0.012 // CTR indicatif 1,2%

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Éditeur */}
      <div className="card p-7">
        <div className="flex items-center gap-2">
          <Coins size={18} className="text-deep" />
          <span className="section-title">Simulateur de gains éditeur</span>
        </div>

        <div className="mt-5 space-y-4">
          <Range label="Vues / jour sur ta plateforme" value={dailyViews} min={100} max={100000} step={100} onChange={setDailyViews} display={num(dailyViews)} />
          <Range label="CPM moyen des campagnes (€)" value={cpm} min={0.5} max={10} step={0.1} onChange={setCpm} display={`${cpm.toFixed(2)} €`} />
          <Range label="Ton multiplicateur de boost" value={boost} min={1} max={1.5} step={0.05} onChange={setBoost} display={`×${boost.toFixed(2)}`} />
        </div>

        <div className="mt-6 rounded-panel bg-mint-soft p-5 text-center">
          <div className="text-xs uppercase tracking-wide text-deep/70">Revenu mensuel estimé</div>
          <div className="metric-value mt-1 text-deep">{eur(publisherMonthly)}</div>
          <div className="mt-1 text-xs text-deep/70">{num(monthlyImpr)} impressions / mois · part éditeur 70 % × boost</div>
        </div>
      </div>

      {/* Annonceur */}
      <div className="card p-7">
        <div className="flex items-center gap-2">
          <Megaphone size={18} className="text-deep" />
          <span className="section-title">Simulateur de portée annonceur</span>
        </div>

        <div className="mt-5 space-y-4">
          <Range label="Budget de campagne (€)" value={budget} min={20} max={5000} step={10} onChange={setBudget} display={eur(budget)} />
          <Range label="Enchère CPM (€)" value={advCpm} min={0.5} max={10} step={0.1} onChange={setAdvCpm} display={`${advCpm.toFixed(2)} €`} />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-panel bg-lilac-soft p-5 text-center">
            <div className="text-xs uppercase tracking-wide text-[#4f46a5]">Impressions</div>
            <div className="metric-value mt-1 text-[#332a7a]">{num(impressions)}</div>
          </div>
          <div className="rounded-panel bg-lilac-soft p-5 text-center">
            <div className="text-xs uppercase tracking-wide text-[#4f46a5]">Clics estimés</div>
            <div className="metric-value mt-1 text-[#332a7a]">{num(estClicks)}</div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-subtle">Estimation indicative (CTR moyen 1,2 %). Résultats réels selon le ciblage.</p>
      </div>
    </div>
  )
}

function Range({
  label, value, min, max, step, onChange, display,
}: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; display: string
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-semibold text-[var(--text)]">{display}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </div>
  )
}
