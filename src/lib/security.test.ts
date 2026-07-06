import { describe, it, expect } from 'vitest'
import {
  isSelfDealing,
  earningsMustBeHeld,
  originAllowed,
  hostOf,
  isDisposableEmail,
  TRUST_RAMP_DAYS,
} from './security'

describe('isSelfDealing', () => {
  it('détecte un placement et une campagne du même compte', () => {
    expect(isSelfDealing('u1', 'u1')).toBe(true)
    expect(isSelfDealing('u1', 'u2')).toBe(false)
  })
})

describe('earningsMustBeHeld', () => {
  const old = new Date(Date.now() - (TRUST_RAMP_DAYS + 1) * 24 * 60 * 60 * 1000)
  const fresh = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)

  it('retient si signal de fraude', () => {
    expect(earningsMustBeHeld({ placementCreatedAt: old, ownerEmailVerified: true, quarantined: true }).hold).toBe(true)
  })
  it('retient si email non vérifié', () => {
    expect(earningsMustBeHeld({ placementCreatedAt: old, ownerEmailVerified: false, quarantined: false }).hold).toBe(true)
  })
  it('retient un placement en rodage', () => {
    expect(earningsMustBeHeld({ placementCreatedAt: fresh, ownerEmailVerified: true, quarantined: false }).hold).toBe(true)
  })
  it('libère un placement ancien, vérifié, sans signal', () => {
    expect(earningsMustBeHeld({ placementCreatedAt: old, ownerEmailVerified: true, quarantined: false }).hold).toBe(false)
  })
})

describe('hostOf', () => {
  it('extrait le host sans port/scheme', () => {
    expect(hostOf('https://example.com/page')).toBe('example.com')
    expect(hostOf('http://sub.example.com:8080')).toBe('sub.example.com')
    expect(hostOf('example.com')).toBe('example.com')
    expect(hostOf('')).toBe('')
  })
})

describe('originAllowed', () => {
  it('accepte tout si aucune origine configurée', () => {
    expect(originAllowed([], 'https://any.com', null)).toBe(true)
  })
  it('accepte une origine exacte', () => {
    expect(originAllowed(['example.com'], 'https://example.com', null)).toBe(true)
  })
  it('accepte un sous-domaine', () => {
    expect(originAllowed(['example.com'], 'https://blog.example.com', null)).toBe(true)
  })
  it('retombe sur le referer si pas d’origin', () => {
    expect(originAllowed(['example.com'], null, 'https://example.com/x')).toBe(true)
  })
  it('refuse une origine non listée', () => {
    expect(originAllowed(['example.com'], 'https://evil.com', null)).toBe(false)
  })
  it('refuse quand ni origin ni referer', () => {
    expect(originAllowed(['example.com'], null, null)).toBe(false)
  })
})

describe('isDisposableEmail', () => {
  it('bloque un domaine jetable connu', () => {
    expect(isDisposableEmail('bot@mailinator.com')).toBe(true)
    expect(isDisposableEmail('x@yopmail.com')).toBe(true)
  })
  it('laisse passer un domaine normal', () => {
    expect(isDisposableEmail('user@gmail.com')).toBe(false)
    expect(isDisposableEmail('pro@weestudio.com')).toBe(false)
  })
})
