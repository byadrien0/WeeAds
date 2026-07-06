import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'WeeAds — la régie publicitaire des créateurs gaming'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: '#fbfcfa',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: '#06382c', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2be4a0', fontSize: 34, fontWeight: 800 }}>
            ⚡
          </div>
          <div style={{ fontSize: 40, fontWeight: 800, color: '#0c110e' }}>WeeAds</div>
        </div>
        <div style={{ fontSize: 68, fontWeight: 800, color: '#0c110e', lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>
          Ton audience vaut de l&apos;argent.{' '}
          <span style={{ background: '#2be4a0', color: '#06382c', padding: '0 12px', borderRadius: 12 }}>Encaisse-la.</span>
        </div>
        <div style={{ fontSize: 30, color: '#59615c', marginTop: 32, maxWidth: 820 }}>
          La régie publicitaire pour serveurs de jeux, sites, apps et communautés Discord.
        </div>
      </div>
    ),
    size
  )
}
