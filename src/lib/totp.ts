import { createHmac, randomBytes, timingSafeEqual } from 'crypto'

/**
 * TOTP (RFC 6238) sans dépendance externe — HMAC-SHA1, période 30 s, 6 chiffres.
 * Compatible Google Authenticator, Authy, 1Password, Bitwarden…
 */

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const PERIOD_SECONDS = 30
const DIGITS = 6

export function generateTotpSecret(): string {
  const bytes = randomBytes(20)
  let bits = 0
  let value = 0
  let output = ''
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i]
    bits += 8
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  return output
}

function base32Decode(secret: string): Buffer {
  const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, '')
  let bits = 0
  let value = 0
  const bytes: number[] = []
  for (let i = 0; i < clean.length; i++) {
    value = (value << 5) | BASE32_ALPHABET.indexOf(clean[i])
    bits += 5
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return Buffer.from(bytes)
}

function hotp(key: Buffer, counter: number): string {
  const counterBuf = Buffer.alloc(8)
  counterBuf.writeBigUInt64BE(BigInt(counter))
  const hmac = createHmac('sha1', key).update(counterBuf).digest()
  const offset = hmac[hmac.length - 1] & 0x0f
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  return String(code % 10 ** DIGITS).padStart(DIGITS, '0')
}

/** Vérifie un code TOTP avec une fenêtre de tolérance de ±1 période (dérive d'horloge). */
export function verifyTotp(code: string, secret: string): boolean {
  if (!/^\d{6}$/.test(code)) return false
  const key = base32Decode(secret)
  const counter = Math.floor(Date.now() / 1000 / PERIOD_SECONDS)
  for (const drift of [-1, 0, 1]) {
    const expected = hotp(key, counter + drift)
    if (
      expected.length === code.length &&
      timingSafeEqual(Buffer.from(expected), Buffer.from(code))
    ) {
      return true
    }
  }
  return false
}

export function totpAuthUrl(secret: string, accountLabel: string): string {
  const issuer = 'WeeAds'
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountLabel)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&period=${PERIOD_SECONDS}&digits=${DIGITS}`
}
