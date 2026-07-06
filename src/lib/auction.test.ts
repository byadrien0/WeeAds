import { describe, it, expect } from 'vitest'
import { pickWeightedByBid } from './auction'

describe('pickWeightedByBid', () => {
  const camps = [
    { id: 'a', bidAmountCents: 100 },
    { id: 'b', bidAmountCents: 300 },
    { id: 'c', bidAmountCents: 600 },
  ]

  it('renvoie la campagne dont la tranche pondérée contient le tirage', () => {
    // total = 1000. rng=0 -> premier ; ~0.05 -> a (0..100) ; 0.5 -> b (100..400) ; 0.9 -> c (400..1000)
    expect(pickWeightedByBid(camps, () => 0.05).id).toBe('a')
    expect(pickWeightedByBid(camps, () => 0.2).id).toBe('b')
    expect(pickWeightedByBid(camps, () => 0.9).id).toBe('c')
  })

  it('favorise statistiquement les fortes enchères sans affamer les faibles', () => {
    const counts: Record<string, number> = { a: 0, b: 0, c: 0 }
    let seed = 1
    const rng = () => {
      // LCG déterministe pour un test reproductible.
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      return seed / 0x7fffffff
    }
    for (let i = 0; i < 6000; i++) counts[pickWeightedByBid(camps, rng).id]++
    // Toutes servies (pas de famine), et ordre c > b > a respecté.
    expect(counts.a).toBeGreaterThan(0)
    expect(counts.b).toBeGreaterThan(counts.a)
    expect(counts.c).toBeGreaterThan(counts.b)
  })

  it('gère les enchères nulles (poids plancher de 1)', () => {
    const zero = [{ id: 'x', bidAmountCents: 0 }]
    expect(pickWeightedByBid(zero, () => 0.99).id).toBe('x')
  })
})
