import { describe, it, expect } from 'vitest'
import {
  PUBLISHER_BASE_SHARE,
  computePublisherEarningCents,
  computeCpmImpressionCostCents,
} from './revenue'

describe('revenue', () => {
  it('reverse 70% de la dépense à l’éditeur sans boost', () => {
    expect(computePublisherEarningCents(1000, 1)).toBe(700)
    expect(PUBLISHER_BASE_SHARE).toBe(0.7)
  })

  it('applique le multiplicateur de boost', () => {
    expect(computePublisherEarningCents(1000, 1.32)).toBe(924)
    expect(computePublisherEarningCents(1000, 2)).toBe(1400)
  })

  it('arrondit le gain au centime', () => {
    expect(computePublisherEarningCents(333, 1)).toBe(233) // 333*0.7 = 233.1 -> 233
  })

  it('ne crédite rien pour un coût nul', () => {
    expect(computePublisherEarningCents(0, 3)).toBe(0)
  })

  it('calcule le coût CPM par impression (prix / 1000)', () => {
    expect(computeCpmImpressionCostCents(5000)).toBe(5)
    expect(computeCpmImpressionCostCents(1500)).toBe(1.5)
  })
})
