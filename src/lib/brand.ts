/**
 * Identité de marque centralisée. Un seul endroit à changer pour renommer le
 * produit ou basculer de domaine. Tout le reste du code référence ces constantes.
 */
export const BRAND_NAME = 'WeeAds'
export const BRAND_COMPANY = 'WeeStudio'

/** URL publique de base (surchargée par l'env en prod). */
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://adnow-production.up.railway.app'

/** Préfixe des clés API générées désormais. */
export const API_KEY_PREFIX = 'wa_live_'
/** Ancien préfixe — toujours accepté pour ne pas invalider les clés existantes. */
export const LEGACY_API_KEY_PREFIX = 'adn_live_'

/** Vrai si la clé porte un préfixe API reconnu (nouveau ou historique). */
export function hasValidKeyPrefix(key: string): boolean {
  return key.startsWith(API_KEY_PREFIX) || key.startsWith(LEGACY_API_KEY_PREFIX)
}
