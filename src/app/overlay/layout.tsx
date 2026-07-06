import type { Metadata } from 'next'

// Source navigateur OBS : jamais indexée (l'URL contient la clé de placement).
export const metadata: Metadata = {
  title: 'Overlay WeeAds',
  robots: { index: false, follow: false },
}

export default function OverlayLayout({ children }: { children: React.ReactNode }) {
  return children
}
