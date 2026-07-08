import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  stripeConfigured,
  createConnectAccount,
  createConnectOnboardingLink,
  isConnectPayoutReady,
} from '@/lib/stripe'
import { checkRateLimit } from '@/lib/rate-limit'
import { logger } from '@/lib/logger'

/**
 * GET  — état du compte Stripe Connect de l'éditeur (rafraîchi depuis Stripe).
 * POST — crée le compte Connect si besoin et renvoie un lien d'onboarding.
 */
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  if (!stripeConfigured()) return NextResponse.json({ configured: false, ready: false, hasAccount: false })

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user?.stripeConnectId) return NextResponse.json({ configured: true, ready: false, hasAccount: false })

  let ready = user.stripeConnectReady
  try {
    ready = await isConnectPayoutReady(user.stripeConnectId)
    if (ready !== user.stripeConnectReady) {
      await prisma.user.update({ where: { id: user.id }, data: { stripeConnectReady: ready } })
    }
  } catch (err) {
    logger.error('stripe.connect.status_failed', err, { userId: user.id })
  }

  return NextResponse.json({ configured: true, ready, hasAccount: true })
}

export async function POST() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  if (!stripeConfigured()) {
    return NextResponse.json({ error: 'Les paiements ne sont pas encore configurés.' }, { status: 503 })
  }

  const allowed = await checkRateLimit(`connect:${session.user.id}`, 10, 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de tentatives récentes.' }, { status: 429 })

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) return NextResponse.json({ error: 'Compte introuvable' }, { status: 404 })

  try {
    let accountId = user.stripeConnectId
    if (!accountId) {
      accountId = await createConnectAccount(user.email)
      await prisma.user.update({ where: { id: user.id }, data: { stripeConnectId: accountId } })
    }
    const url = await createConnectOnboardingLink(accountId)
    return NextResponse.json({ url })
  } catch (err) {
    logger.error('stripe.connect.onboarding_failed', err, { userId: user.id })
    return NextResponse.json(
      { error: "Impossible de démarrer la configuration Stripe. Réessaie ou contacte le support." },
      { status: 500 }
    )
  }
}
