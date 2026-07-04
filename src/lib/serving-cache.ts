/**
 * Cache mémoire du serving de campagnes (/api/v1/campaigns).
 * TTL 60 s par placement + version globale : toute action qui change l'état
 * de diffusion (modération, pause, reprise, annulation) invalide instantanément
 * l'ensemble du cache en incrémentant la version.
 * NB : cache par instance — suffisant en single-instance Railway.
 */

const TTL_MS = 60_000

let version = 0
const cache = new Map<string, { expiresAt: number; version: number; payload: unknown }>()

export function getCached(placementId: string): unknown | null {
  const entry = cache.get(placementId)
  if (!entry) return null
  if (entry.version !== version || entry.expiresAt <= Date.now()) {
    cache.delete(placementId)
    return null
  }
  return entry.payload
}

export function setCached(placementId: string, payload: unknown): void {
  cache.set(placementId, { expiresAt: Date.now() + TTL_MS, version, payload })

  // Purge opportuniste pour borner la taille.
  if (cache.size > 5000) {
    const now = Date.now()
    Array.from(cache.entries()).forEach(([key, value]) => {
      if (value.expiresAt <= now || value.version !== version) cache.delete(key)
    })
  }
}

/** Invalide tout le cache (appelé à chaque changement d'état de campagne). */
export function invalidateServingCache(): void {
  version++
}

/**
 * Ciblage horaire : true si la campagne est diffusable à l'heure UTC courante.
 * Gère les plages passant minuit (ex. 22 → 6). Sans plage définie : toujours.
 */
export function withinServingHours(hourStart: number | null, hourEnd: number | null, now = new Date()): boolean {
  if (hourStart == null || hourEnd == null || hourStart === hourEnd) return true
  const h = now.getUTCHours()
  return hourStart < hourEnd ? h >= hourStart && h < hourEnd : h >= hourStart || h < hourEnd
}
