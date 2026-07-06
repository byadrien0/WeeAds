/**
 * Couche anti-fraude / anti-abus centralisée (fonctions pures, testables).
 *
 * Objectif : rendre la monétisation « fermée par défaut » — un éditeur ou un
 * annonceur ne peut pas se créditer lui-même, fabriquer du trafic, encaisser
 * immédiatement depuis un compte frais, ni réutiliser une clé publique volée.
 */

/**
 * Période de rodage d'un nouveau placement : ses gains sont retenus
 * (pendingCents / held) jusqu'à cette ancienneté, même sans signal de fraude.
 * Bloque le cash-out instantané des comptes créés pour frauder.
 */
export const TRUST_RAMP_DAYS = 14

/**
 * Auto-dealing : un éditeur ne peut pas gagner d'argent en diffusant SA PROPRE
 * campagne sur SON PROPRE placement (blanchiment du crédit déposé). On ne sert
 * pas et on ne crédite jamais dans ce cas.
 */
export function isSelfDealing(placementOwnerId: string, campaignAdvertiserId: string): boolean {
  return placementOwnerId === campaignAdvertiserId
}

/**
 * Décide si les gains d'un placement doivent être retenus (quarantaine douce),
 * en dehors de tout signal de fraude explicite :
 *  - placement en rodage (trop récent),
 *  - propriétaire dont l'email n'est pas vérifié,
 *  - signal de fraude actif (quarantaine dure).
 */
export function earningsMustBeHeld(opts: {
  placementCreatedAt: Date
  ownerEmailVerified: boolean
  quarantined: boolean
  now?: Date
}): { hold: boolean; reason: string } {
  const now = opts.now ?? new Date()
  if (opts.quarantined) return { hold: true, reason: 'signal de fraude actif' }
  if (!opts.ownerEmailVerified) return { hold: true, reason: 'email non vérifié' }
  const ageMs = now.getTime() - opts.placementCreatedAt.getTime()
  if (ageMs < TRUST_RAMP_DAYS * 24 * 60 * 60 * 1000) return { hold: true, reason: 'placement en rodage' }
  return { hold: false, reason: '' }
}

/**
 * Domaines d'emails jetables les plus courants — bloqués à l'inscription pour
 * freiner la création de comptes en masse (fraude, faux trafic).
 */
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'yopmail.com',
  'guerrillamail.com',
  'sharklasers.com',
  '10minutemail.com',
  'temp-mail.org',
  'tempmail.com',
  'trashmail.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc',
  'throwawaymail.com',
  'fakeinbox.com',
  'mohmal.com',
  'emailondeck.com',
])

/** Vrai si l'email utilise un domaine jetable connu. */
export function isDisposableEmail(email: string): boolean {
  const domain = email.toLowerCase().trim().split('@')[1] ?? ''
  return DISPOSABLE_EMAIL_DOMAINS.has(domain)
}

/** Extrait le host (sans port) d'une URL/Origin. Renvoie '' si illisible. */
export function hostOf(value: string | null | undefined): string {
  if (!value) return ''
  try {
    return new URL(value).host.toLowerCase().replace(/:\d+$/, '')
  } catch {
    // Origin peut être un simple host déjà.
    return value.toLowerCase().trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '')
  }
}

/**
 * Vérifie qu'une requête d'impression web provient d'une origine autorisée.
 * - Si aucune origine n'est configurée : accepté (placement pas encore verrouillé).
 * - Sinon : le host de l'Origin (ou du Referer en repli) doit figurer dans la
 *   liste (correspondance exacte ou sous-domaine).
 */
export function originAllowed(
  allowedOrigins: string[],
  origin: string | null,
  referer: string | null
): boolean {
  if (!allowedOrigins || allowedOrigins.length === 0) return true
  const reqHost = hostOf(origin) || hostOf(referer)
  if (!reqHost) return false
  return allowedOrigins.some((allowed) => {
    const a = hostOf(allowed) || allowed.toLowerCase().trim()
    return reqHost === a || reqHost.endsWith(`.${a}`)
  })
}
