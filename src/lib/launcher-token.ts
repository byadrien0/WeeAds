import crypto from 'crypto'
import { hmacSha256Hex, timingSafeEqualHex } from '@/lib/crypto'
import { prisma } from '@/lib/prisma'

/**
 * Jeton d'impression signé pour le pont launcher (LaunchAura & autres).
 *
 * Anti-faux-chiffres : WeeAds signe côté serveur un jeton liant
 * (campagne, placement, nonce, expiration). Le client (WebView du launcher)
 * ne peut ni forger (HMAC secret serveur), ni rejouer (nonce à usage unique),
 * ni antidater (TTL court). Une impression n'est créditée que sur présentation
 * d'un jeton valide et jamais consommé.
 */

const TOKEN_TTL_MS = 3 * 60 * 1000 // 3 minutes : temps large pour un écran de démarrage.

function secret(): string {
  return process.env.ENCRYPTION_KEY || 'fallback-do-not-use-in-prod'
}

interface TokenPayload {
  c: string // campaignId
  p: string // placementId
  n: string // nonce
  e: number // expiration (ms epoch)
}

export function signImpressionToken(campaignId: string, placementId: string): string {
  const payload: TokenPayload = {
    c: campaignId,
    p: placementId,
    n: crypto.randomBytes(12).toString('hex'),
    e: Date.now() + TOKEN_TTL_MS,
  }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = hmacSha256Hex(secret(), body)
  return `${body}.${sig}`
}

export type VerifyResult =
  | { ok: true; campaignId: string; placementId: string; nonce: string }
  | { ok: false; reason: string }

/** Vérifie la signature, l'expiration puis consomme le nonce (usage unique). */
export async function verifyAndConsumeToken(token: string): Promise<VerifyResult> {
  const [body, sig] = token.split('.')
  if (!body || !sig) return { ok: false, reason: 'Jeton malformé' }

  const expected = hmacSha256Hex(secret(), body)
  if (!timingSafeEqualHex(sig, expected)) return { ok: false, reason: 'Signature invalide' }

  let payload: TokenPayload
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
  } catch {
    return { ok: false, reason: 'Charge utile illisible' }
  }

  if (!payload.c || !payload.p || !payload.n || !payload.e) return { ok: false, reason: 'Jeton incomplet' }
  if (Date.now() > payload.e) return { ok: false, reason: 'Jeton expiré' }

  // Consommation atomique du nonce : la contrainte unique de RateLimit.key
  // garantit qu'un même jeton ne peut être crédité deux fois (anti-replay).
  try {
    await prisma.rateLimit.create({ data: { key: `lnonce:${payload.n}` } })
  } catch {
    return { ok: false, reason: 'Jeton déjà utilisé' }
  }

  return { ok: true, campaignId: payload.c, placementId: payload.p, nonce: payload.n }
}
