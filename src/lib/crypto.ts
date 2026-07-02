import crypto from 'crypto'

const ALGO = 'aes-256-gcm'

function getEncryptionKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY
  if (!hex || hex.length !== 64) {
    throw new Error('ENCRYPTION_KEY must be a 64-char hex string (32 bytes). Generate one with `openssl rand -hex 32`.')
  }
  return Buffer.from(hex, 'hex')
}

/**
 * Encrypts a secret (API tokens, withdrawal destinations, webhook secrets) for at-rest storage.
 * Output format: base64(iv).base64(authTag).base64(ciphertext)
 */
export function encryptSecret(plainText: string): string {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv(ALGO, key, iv)
  const ciphertext = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()
  return [iv.toString('base64'), authTag.toString('base64'), ciphertext.toString('base64')].join('.')
}

export function decryptSecret(payload: string): string {
  const key = getEncryptionKey()
  const [ivB64, tagB64, dataB64] = payload.split('.')
  if (!ivB64 || !tagB64 || !dataB64) throw new Error('Invalid encrypted payload')
  const iv = Buffer.from(ivB64, 'base64')
  const authTag = Buffer.from(tagB64, 'base64')
  const data = Buffer.from(dataB64, 'base64')
  const decipher = crypto.createDecipheriv(ALGO, key, iv)
  decipher.setAuthTag(authTag)
  const plain = Buffer.concat([decipher.update(data), decipher.final()])
  return plain.toString('utf8')
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex')
}

export function hmacSha256Hex(secret: string, payload: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex')
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex')
  const bufB = Buffer.from(b, 'hex')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

/** Generates a publisher API key. Returns the full key (shown once) + its prefix + hash to persist. */
export function generateApiKey(): { fullKey: string; prefix: string; hash: string } {
  const raw = crypto.randomBytes(24).toString('base64url')
  const prefix = `adn_live_${raw.slice(0, 6)}`
  const fullKey = `${prefix}_${raw}`
  const hash = sha256Hex(fullKey)
  return { fullKey, prefix, hash }
}

export function generateReferralCode(seed?: string): string {
  const base = (seed || crypto.randomBytes(6).toString('hex')).replace(/[^a-zA-Z0-9]/g, '')
  const suffix = crypto.randomBytes(3).toString('hex')
  return `${base.slice(0, 10).toLowerCase()}${suffix}`
}

export function generateLinkCode(): string {
  return crypto.randomBytes(16).toString('hex')
}

export function hashIp(ip: string): string {
  const key = process.env.ENCRYPTION_KEY || 'fallback-do-not-use-in-prod'
  return crypto.createHash('sha256').update(`${key}:${ip}`).digest('hex').slice(0, 32)
}
