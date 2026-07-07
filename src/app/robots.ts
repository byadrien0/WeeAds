import type { MetadataRoute } from 'next'

const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || 'https://adnow-production.up.railway.app').replace(/\/+$/, '')

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Surfaces privées / techniques : jamais indexées.
      disallow: ['/dashboard', '/advertiser', '/admin', '/api', '/overlay', '/r/', '/reinitialiser'],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  }
}
