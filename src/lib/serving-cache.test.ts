import { describe, it, expect } from 'vitest'
import { withinServingHours } from './serving-cache'

function at(hourUtc: number) {
  const d = new Date()
  d.setUTCHours(hourUtc, 0, 0, 0)
  return d
}

describe('withinServingHours', () => {
  it('diffuse toujours sans plage définie', () => {
    expect(withinServingHours(null, null, at(3))).toBe(true)
    expect(withinServingHours(8, 8, at(3))).toBe(true)
  })

  it('respecte une plage classique 8→18', () => {
    expect(withinServingHours(8, 18, at(12))).toBe(true)
    expect(withinServingHours(8, 18, at(8))).toBe(true)
    expect(withinServingHours(8, 18, at(18))).toBe(false)
    expect(withinServingHours(8, 18, at(7))).toBe(false)
  })

  it('gère une plage passant minuit 22→6', () => {
    expect(withinServingHours(22, 6, at(23))).toBe(true)
    expect(withinServingHours(22, 6, at(2))).toBe(true)
    expect(withinServingHours(22, 6, at(12))).toBe(false)
  })
})
