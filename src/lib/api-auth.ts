import { NextRequest } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { sha256Hex } from '@/lib/crypto'
import { checkRateLimit } from '@/lib/rate-limit'
import { hasValidKeyPrefix } from '@/lib/brand'

/** Placement + infos de confiance du propriétaire (ban, email vérifié). */
export type AuthedPlacement = Prisma.PlacementGetPayload<{
  include: { user: { select: { id: true; banned: true; emailVerified: true } } }
}>

/**
 * Authenticates an external client (game server plugin, Discord bot, website SDK…) using its
 * WeeAds API key (Authorization: Bearer wa_live_...). Rate-limited per key to prevent brute force
 * and abuse. Rejette aussi les placements suspendus et les comptes bannis.
 * Returns the Placement (with owner trust info) on success, or an error on failure.
 */
export async function authenticatePlacement(
  req: NextRequest
): Promise<{ placement: AuthedPlacement } | { error: string; status: number }> {
  const authHeader = req.headers.get('authorization') || ''
  const key = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null

  if (!key || !hasValidKeyPrefix(key)) {
    return { error: 'Clé API manquante ou invalide (Authorization: Bearer wa_live_...)', status: 401 }
  }

  const allowed = await checkRateLimit(`api:${sha256Hex(key)}`, 120, 60 * 1000)
  if (!allowed) {
    return { error: 'Trop de requêtes. Limite : 120 req/min par clé API.', status: 429 }
  }

  const hash = sha256Hex(key)
  const placement = await prisma.placement.findUnique({
    where: { apiKeyHash: hash },
    include: { user: { select: { id: true, banned: true, emailVerified: true } } },
  })

  if (!placement) {
    return { error: 'Clé API inconnue.', status: 401 }
  }
  if (placement.user.banned) {
    return { error: 'Compte suspendu.', status: 403 }
  }
  if (placement.status === 'SUSPENDED' || placement.status === 'REJECTED') {
    return { error: 'Ce placement est suspendu.', status: 403 }
  }

  return { placement }
}
