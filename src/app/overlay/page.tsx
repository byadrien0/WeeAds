'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'

/**
 * Overlay stream (OBS / Twitch) — source navigateur transparente.
 * URL : /overlay?key=wa_live_…[&seconds=20][&every=600]
 *   seconds : durée d'affichage d'une pub (défaut 20 s)
 *   every   : intervalle entre deux pubs (défaut 600 s)
 * Fond transparent, bandeau bas centré, rotation des campagnes, impression
 * reportée à chaque affichage.
 */

interface OverlayAd {
  campaignId: string
  headline: string | null
  body: string | null
  ctaText: string | null
  trackedUrl: string
  creatives: { assetUrl: string | null }[]
}

function OverlayInner() {
  const params = useSearchParams()
  const apiKey = params.get('key') || ''
  const showSeconds = Math.max(5, parseInt(params.get('seconds') || '20', 10) || 20)
  const everySeconds = Math.max(60, parseInt(params.get('every') || '600', 10) || 600)

  const [ad, setAd] = useState<OverlayAd | null>(null)
  const [visible, setVisible] = useState(false)
  const campaignsRef = useRef<OverlayAd[]>([])
  const rotationRef = useRef(0)
  const refRef = useRef('')

  useEffect(() => {
    if (!apiKey.startsWith('wa_live_') && !apiKey.startsWith('adn_live_')) return
    refRef.current = `obs-${Math.random().toString(36).slice(2, 12)}`

    async function refresh() {
      try {
        const res = await fetch('/api/v1/campaigns', { headers: { Authorization: `Bearer ${apiKey}` } })
        if (!res.ok) return
        const data = await res.json()
        campaignsRef.current = data.campaigns ?? []
      } catch {
        // réseau instable : on garde la liste précédente
      }
    }

    function showNext() {
      const list = campaignsRef.current
      if (list.length === 0) return
      const next = list[rotationRef.current % list.length]
      rotationRef.current++
      setAd(next)
      setVisible(true)

      // Impression au moment de l'affichage réel.
      fetch('/api/v1/impressions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: [{ campaignId: next.campaignId, ref: refRef.current }] }),
      }).catch(() => {})

      setTimeout(() => setVisible(false), showSeconds * 1000)
    }

    // Heartbeat initial (active le placement) + première pub après 5 s.
    fetch('/api/v1/ping', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: 'obs-overlay' }),
    }).catch(() => {})

    refresh().then(() => setTimeout(showNext, 5000))
    const refreshInterval = setInterval(refresh, 60_000)
    const showInterval = setInterval(showNext, everySeconds * 1000)
    return () => {
      clearInterval(refreshInterval)
      clearInterval(showInterval)
    }
  }, [apiKey, showSeconds, everySeconds])

  const image = ad?.creatives?.find((c) => c.assetUrl)?.assetUrl ?? null

  return (
    <>
      {/* Fond transparent pour OBS : neutralise le fond du design system. */}
      <style>{`html, body { background: transparent !important; }`}</style>

      {!apiKey.startsWith('wa_live_') && !apiKey.startsWith('adn_live_') && (
        <div style={{ fontFamily: 'system-ui', background: '#fff', color: '#a32626', padding: 16, borderRadius: 12, maxWidth: 460, margin: '24px auto', fontSize: 14 }}>
          Paramètre <code>?key=wa_live_…</code> manquant — colle l&apos;URL complète fournie avec ton
          placement (type « Autre », catégorie Twitch) dans une source navigateur OBS.
        </div>
      )}

      {ad && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 24,
            transform: `translateX(-50%) translateY(${visible ? '0' : '140%'})`,
            transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            maxWidth: 640,
            padding: '12px 18px',
            borderRadius: 16,
            background: 'rgba(6, 17, 13, 0.92)',
            color: '#fff',
            fontFamily: 'system-ui, sans-serif',
            boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
          }}
        >
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 10, flex: 'none' }} />
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: '#2be4a0' }} />
              <span style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.55 }}>
                Sponsorisé · WeeAds
              </span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, marginTop: 3 }}>{ad.headline}</div>
            {ad.body && <div style={{ fontSize: 13, opacity: 0.75, marginTop: 2 }}>{ad.body}</div>}
            <div style={{ fontSize: 12.5, color: '#2be4a0', fontWeight: 600, marginTop: 4 }}>
              {ad.ctaText || 'En savoir plus'} → {ad.trackedUrl.replace(/^https?:\/\//, '').slice(0, 40)}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default function OverlayPage() {
  return (
    <Suspense fallback={null}>
      <OverlayInner />
    </Suspense>
  )
}
