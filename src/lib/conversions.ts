import { hmacSha256Hex } from '@/lib/crypto'

/**
 * Token de postback de conversion : HMAC dérivé de la clé serveur, propre à
 * chaque campagne. Infalsifiable et sans secret annonceur à stocker.
 */
export function conversionToken(campaignId: string): string {
  const secret = process.env.ENCRYPTION_KEY || 'fallback-do-not-use-in-prod'
  return hmacSha256Hex(secret, `conv:${campaignId}`).slice(0, 32)
}

export function conversionPostbackUrl(campaignId: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
  return `${baseUrl}/api/v1/conversions?c=${campaignId}&t=${conversionToken(campaignId)}&ref={ID_COMMANDE}&value={MONTANT_EUROS}`
}
