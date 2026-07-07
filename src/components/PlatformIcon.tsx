import * as Icons from 'lucide-react'
import { Plug } from 'lucide-react'
import {
  siDiscord,
  siTelegram,
  siTwitch,
  siWordpress,
  siUnity,
  siRoblox,
  siUnrealengine,
  siTeamspeak,
} from 'simple-icons'

type Brand = { path: string; hex: string }

/**
 * Icônes de marque authentiques (logos officiels via simple-icons) pour les
 * plateformes qui en disposent. Les autres (Minecraft, FiveM, Rust, Garry's Mod,
 * launcher…) retombent sur une icône lucide dans une tuile neutre — évite les
 * logos approximatifs ou soumis à trademark.
 */
const BRAND_BY_SLUG: Record<string, Brand> = {
  discord: siDiscord,
  telegram: siTelegram,
  twitch: siTwitch,
  wordpress: siWordpress,
  unity: siUnity,
  roblox: siRoblox,
  unreal: siUnrealengine,
  teamspeak: siTeamspeak,
}

/** Luminance approx : true si la couleur de marque est trop claire pour un fond. */
function isLight(hex: string): boolean {
  const n = parseInt(hex, 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 200
}

export function PlatformIcon({
  slug,
  lucide,
  tile = 44,
  glyph = 22,
  className = '',
}: {
  slug: string
  lucide: string
  tile?: number
  glyph?: number
  className?: string
}) {
  const brand = BRAND_BY_SLUG[slug]

  if (brand) {
    // Tuile aux couleurs de la marque (fond sombre si la marque est très claire).
    const background = isLight(brand.hex) ? '#0c110e' : `#${brand.hex}`
    return (
      <span
        className={`flex items-center justify-center rounded-control ${className}`}
        style={{ width: tile, height: tile, background }}
      >
        <svg role="img" viewBox="0 0 24 24" width={glyph} height={glyph} fill="#ffffff" aria-hidden="true">
          <path d={brand.path} />
        </svg>
      </span>
    )
  }

  const Cmp =
    (Icons as unknown as Record<string, React.ComponentType<{ size?: number; className?: string }>>)[lucide] ?? Plug
  return (
    <span
      className={`flex items-center justify-center rounded-control bg-mint-soft ${className}`}
      style={{ width: tile, height: tile }}
    >
      <Cmp size={glyph} className="text-deep" />
    </span>
  )
}
