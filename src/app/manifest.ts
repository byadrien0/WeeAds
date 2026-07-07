import type { MetadataRoute } from 'next'

/** Manifeste PWA — installe WeeAds comme app (écran d'accueil, plein écran). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'WeeAds — Régie publicitaire pour créateurs',
    short_name: 'WeeAds',
    description: 'Monétise ton serveur, ton site ou ton app, ou lance des campagnes sur le réseau de créateurs.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#fbfcfa',
    theme_color: '#06382c',
    lang: 'fr',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
