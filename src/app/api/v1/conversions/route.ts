import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { timingSafeEqualHex, hashIp } from '@/lib/crypto'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'
import { conversionToken } from '@/lib/conversions'

/**
 * Postback de conversion S2S — l'annonceur notifie une conversion (achat,
 * inscription…) après un clic Adnow. URL signée par campagne, affichée sur
 * la page de la campagne :
 *   POST/GET /api/v1/conversions?c=<campaignId>&t=<token>&ref=<id>&value=<euros>
 */
async function handle(req: NextRequest) {
  const ip = clientIpFromHeaders(req.headers)
  const allowed = await checkRateLimit(`conv:${ip}`, 120, 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de requêtes.' }, { status: 429 })

  const q = req.nextUrl.searchParams
  const campaignId = q.get('c')
  const token = q.get('t')
  if (!campaignId || !token || !/^[a-f0-9]{32}$/.test(token)) {
    return NextResponse.json({ error: 'Paramètres c et t requis.' }, { status: 400 })
  }

  if (!timingSafeEqualHex(token, conversionToken(campaignId))) {
    return NextResponse.json({ error: 'Token invalide.' }, { status: 403 })
  }

  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId }, select: { id: true } })
  if (!campaign) return NextResponse.json({ error: 'Campagne introuvable.' }, { status: 404 })

  const ref = q.get('ref')?.slice(0, 120) || null
  const valueEuros = parseFloat(q.get('value') || '')
  const valueCents = Number.isFinite(valueEuros) && valueEuros >= 0 ? Math.round(valueEuros * 100) : null

  // Déduplication forte par ref via la contrainte unique (campaignId, ref) :
  // deux postbacks concurrents portant le même ref ne créent qu'une conversion.
  try {
    await prisma.conversion.create({
      data: { campaignId, ref, valueCents, ipHash: hashIp(ip) },
    })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return NextResponse.json({ ok: true, duplicate: true })
    }
    throw err
  }

  return NextResponse.json({ ok: true })
}

export async function POST(req: NextRequest) {
  return handle(req)
}

export async function GET(req: NextRequest) {
  return handle(req)
}
