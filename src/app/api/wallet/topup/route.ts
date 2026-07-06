import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripe } from '@/lib/stripe'
import { walletTopupSchema } from '@/lib/validation'
import { checkRateLimit } from '@/lib/rate-limit'

/**
 * Crédite le portefeuille annonceur via Stripe Checkout.
 * Le webhook Stripe (kind=wallet_topup) créditera le wallet à la confirmation.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const allowed = await checkRateLimit(`topup:${session.user.id}`, 10, 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de tentatives récentes.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  const parsed = walletTopupSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Montant invalide' }, { status: 400 })
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
  const stripe = getStripe()

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'eur',
          product_data: { name: 'Crédit publicitaire WeeAds' },
          unit_amount: parsed.data.amountCents,
        },
        quantity: 1,
      },
    ],
    success_url: `${baseUrl}/advertiser/facturation?paiement=succes`,
    cancel_url: `${baseUrl}/advertiser/facturation?paiement=annule`,
    metadata: { kind: 'wallet_topup', userId: session.user.id },
  })

  await prisma.purchase.create({
    data: {
      advertiserId: session.user.id,
      amountCents: parsed.data.amountCents,
      status: 'PENDING',
      stripeSessionId: checkoutSession.id,
    },
  })

  return NextResponse.json({ url: checkoutSession.url })
}
