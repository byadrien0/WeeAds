import Image from 'next/image'
import { BRAND_NAME } from '@/lib/brand'

/**
 * Marque WeeAds (le pictogramme officiel). Le PNG contient déjà le fond arrondi,
 * on l'affiche donc tel quel. Remplace l'ancien pictogramme Zap générique.
 */
export function BrandLogo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt={BRAND_NAME}
      width={size}
      height={size}
      className={`rounded-[10px] ${className}`}
      priority
    />
  )
}
