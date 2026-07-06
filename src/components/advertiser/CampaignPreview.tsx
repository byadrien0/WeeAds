'use client'

/**
 * Préviews fidèles du rendu d'une campagne sur chaque plateforme.
 * Rendu purement visuel — aucune donnée n'est envoyée.
 */
export function CampaignPreview({
  platform,
  type,
  headline,
  body,
  ctaText,
  assetUrl,
}: {
  platform: 'GAME_SERVER' | 'DISCORD' | 'WEBSITE'
  type: string
  headline: string
  body: string
  ctaText: string
  assetUrl?: string
}) {
  const title = headline || 'Ton titre apparaîtra ici'
  const text = body || 'Ton message apparaîtra ici.'
  const cta = ctaText || 'En savoir plus'

  if (platform === 'GAME_SERVER') {
    return (
      <div className="overflow-hidden rounded-control border border-[var(--border)]">
        <div className="bg-[#1c1c1c] px-4 py-1.5 font-mono text-[11px] text-[#8a8a8a]">Chat Minecraft</div>
        <div className="space-y-1 bg-[#2e2e2e] p-4 font-mono text-[12.5px] leading-relaxed">
          <p className="text-[#aaaaaa]">
            <span className="text-[#55ff55]">Steve</span> a rejoint la partie
          </p>
          <p className="text-white">
            <span className="text-[#ffaa00]">[Pub]</span> <span className="text-[#55ffff]">{title}</span>
          </p>
          <p className="text-[#dddddd]">{text}</p>
          <p className="text-[#55ff55] underline">➜ {cta} : weeads.link/xxxx</p>
        </div>
      </div>
    )
  }

  if (platform === 'DISCORD') {
    return (
      <div className="overflow-hidden rounded-control border border-[var(--border)]">
        <div className="bg-[#2b2d31] px-4 py-1.5 text-[11px] font-semibold text-[#949ba4]"># annonces</div>
        <div className="bg-[#313338] p-4">
          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint font-bold text-deep">A</div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#5865f2]">
                WeeAds <span className="ml-1 rounded bg-[#5865f2] px-1 py-px text-[9px] font-bold uppercase text-white">app</span>
              </p>
              <div className="mt-1 rounded border-l-4 border-[#2be4a0] bg-[#2b2d31] p-3">
                {assetUrl && type !== 'TEXT' && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={assetUrl} alt="" className="mb-2 max-h-28 rounded object-cover" />
                )}
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-1 text-[13px] leading-snug text-[#dbdee1]">{text}</p>
                <p className="mt-2 text-[13px] font-medium text-[#00a8fc]">{cta} ↗</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-control border border-[var(--border)]">
      <div className="bg-[var(--card-hover)] px-4 py-1.5 text-[11px] font-semibold text-subtle">Bannière site web</div>
      <div className="bg-white p-4">
        <div className="flex items-center gap-4 rounded-xl border border-[#e5e5e5] p-4 shadow-sm">
          {assetUrl && type !== 'TEXT' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={assetUrl} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-mint-soft text-2xl">📣</div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#111]">{title}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-[#555]">{text}</p>
            <span className="mt-1.5 inline-block rounded-full bg-[#0c110e] px-3 py-1 text-[11px] font-semibold text-white">
              {cta}
            </span>
          </div>
          <span className="ml-auto shrink-0 self-start text-[9px] uppercase tracking-wide text-[#999]">Sponsorisé · WeeAds</span>
        </div>
      </div>
    </div>
  )
}
