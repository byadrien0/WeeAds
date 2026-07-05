import type { MetadataRoute } from 'next'
import { INTEGRATIONS } from '@/lib/integrations-catalog'

const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || 'https://adnow.online').replace(/\/+$/, '')

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticPaths: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
    { path: '', priority: 1.0, freq: 'weekly' },
    { path: '/editeurs', priority: 0.9, freq: 'monthly' },
    { path: '/annonceurs', priority: 0.9, freq: 'monthly' },
    { path: '/plateformes', priority: 0.85, freq: 'weekly' },
    { path: '/tarifs', priority: 0.8, freq: 'monthly' },
    { path: '/affiliation', priority: 0.7, freq: 'monthly' },
    { path: '/developpeurs', priority: 0.7, freq: 'monthly' },
    { path: '/faq', priority: 0.6, freq: 'monthly' },
    { path: '/contact', priority: 0.5, freq: 'yearly' },
    { path: '/transparence', priority: 0.5, freq: 'daily' },
    { path: '/legal/cgu', priority: 0.3, freq: 'yearly' },
    { path: '/legal/cgv', priority: 0.3, freq: 'yearly' },
    { path: '/legal/confidentialite', priority: 0.3, freq: 'yearly' },
    { path: '/legal/cookies', priority: 0.3, freq: 'yearly' },
    { path: '/legal/mentions-legales', priority: 0.3, freq: 'yearly' },
    { path: '/legal/contenu-publicitaire', priority: 0.3, freq: 'yearly' },
    { path: '/legal/affiliation', priority: 0.3, freq: 'yearly' },
  ]

  return [
    ...staticPaths.map((s) => ({
      url: `${BASE_URL}${s.path}`,
      lastModified: now,
      changeFrequency: s.freq,
      priority: s.priority,
    })),
    ...INTEGRATIONS.map((i) => ({
      url: `${BASE_URL}/plateformes/${i.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
