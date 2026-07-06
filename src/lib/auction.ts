/**
 * Sélection d'annonce côté serving. Isolée ici (pur, sans I/O) pour être testable
 * et réutilisable entre les différents ponts (launcher, site, Discord…).
 */

/**
 * Tire une campagne au hasard, pondérée par le montant d'enchère :
 * P(campagne) ∝ bidAmountCents. Favorise les fortes enchères sans jamais
 * affamer les autres, et introduit une rotation (anti-fatigue publicitaire).
 *
 * @param rng générateur [0,1) injectable (déterminisme en test).
 */
export function pickWeightedByBid<T extends { bidAmountCents: number }>(
  list: T[],
  rng: () => number = Math.random
): T {
  const total = list.reduce((sum, c) => sum + Math.max(c.bidAmountCents, 1), 0)
  let r = rng() * total
  for (const c of list) {
    r -= Math.max(c.bidAmountCents, 1)
    if (r <= 0) return c
  }
  return list[list.length - 1]
}
