import { describe, it, expect } from 'vitest'
import { isHttpUrl, isObviouslyBlockedUrl, assertPublicHttpUrl } from './net-guard'

describe('isHttpUrl', () => {
  it('accepte http/https, refuse le reste', () => {
    expect(isHttpUrl('https://example.com')).toBe(true)
    expect(isHttpUrl('http://example.com/x')).toBe(true)
    expect(isHttpUrl('ftp://example.com')).toBe(false)
    expect(isHttpUrl('javascript:alert(1)')).toBe(false)
    expect(isHttpUrl('pas une url')).toBe(false)
  })
})

describe('isObviouslyBlockedUrl (SSRF, contrôle synchrone)', () => {
  it('bloque les schémas non http(s)', () => {
    expect(isObviouslyBlockedUrl('file:///etc/passwd')).toBe(true)
    expect(isObviouslyBlockedUrl('gopher://x')).toBe(true)
  })
  it('bloque localhost et hôtes internes', () => {
    expect(isObviouslyBlockedUrl('http://localhost/x')).toBe(true)
    expect(isObviouslyBlockedUrl('http://db.internal/x')).toBe(true)
    expect(isObviouslyBlockedUrl('http://printer.local/x')).toBe(true)
  })
  it('bloque les IP littérales privées / loopback / link-local', () => {
    expect(isObviouslyBlockedUrl('http://127.0.0.1/x')).toBe(true)
    expect(isObviouslyBlockedUrl('http://10.0.0.5/x')).toBe(true)
    expect(isObviouslyBlockedUrl('http://172.16.3.4/x')).toBe(true)
    expect(isObviouslyBlockedUrl('http://192.168.1.1/x')).toBe(true)
    expect(isObviouslyBlockedUrl('http://169.254.169.254/latest/meta-data')).toBe(true) // métadonnées cloud
    expect(isObviouslyBlockedUrl('http://[::1]/x')).toBe(true)
  })
  it('laisse passer les IP/hôtes publics', () => {
    expect(isObviouslyBlockedUrl('https://example.com/webhook')).toBe(false)
    expect(isObviouslyBlockedUrl('http://8.8.8.8/x')).toBe(false)
    expect(isObviouslyBlockedUrl('https://1.1.1.1/')).toBe(false)
  })
})

describe('assertPublicHttpUrl (résolution DNS)', () => {
  it('lève sur une IP littérale interne', async () => {
    await expect(assertPublicHttpUrl('http://169.254.169.254/')).rejects.toThrow()
    await expect(assertPublicHttpUrl('http://127.0.0.1:5432/')).rejects.toThrow()
  })
  it('lève sur un schéma non http(s)', async () => {
    await expect(assertPublicHttpUrl('file:///etc/passwd')).rejects.toThrow()
  })
  it('accepte une IP publique littérale', async () => {
    await expect(assertPublicHttpUrl('https://1.1.1.1/hook')).resolves.toBeUndefined()
  })
})
