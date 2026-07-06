import { describe, it, expect } from 'vitest'
import { centsToEuros, eurosToCents, formatCents, formatPercent } from './money'

describe('money', () => {
  it('convertit euros <-> centimes sans dérive de flottant', () => {
    expect(eurosToCents(19.99)).toBe(1999)
    expect(eurosToCents(0.1)).toBe(10)
    expect(centsToEuros(1999)).toBe(19.99)
  })

  it('arrondit les centimes fractionnaires', () => {
    expect(eurosToCents(0.005)).toBe(1)
    expect(centsToEuros(1050.6)).toBe(10.51)
  })

  it('formate en devise française', () => {
    // Espace insécable inclus par Intl — on vérifie les fragments stables.
    const s = formatCents(123456)
    expect(s).toContain('1')
    expect(s).toContain('234')
    expect(s).toContain('56')
    expect(s).toContain('€')
  })

  it('formate les pourcentages', () => {
    expect(formatPercent(0.1234)).toBe('12.3 %')
    expect(formatPercent(0.5, 0)).toBe('50 %')
  })
})
