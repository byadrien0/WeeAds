import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getStripe } from '@/lib/stripe'
import { notifyUser } from '@/lib/notifications'
import type Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const signature = req.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: 'Webhook non configuré' }, { status: 400 })
  }

  const rawBody = await req.text()

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch {
    return NextResponse.json({ error: 'Signature invalide' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const campaignId = session.metadata?.campaignId

    const purchase = await prisma.purchase.findUnique({ where: { stripeSessionId: session.id } })
    if (purchase && purchase.status === 'PENDING') {
      await prisma.purchase.update({
        where: { id: purchase.id },
        data: {
          status: 'PAID',
          stripePaymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : null,
        },
      })

      if (campaignId) {
        await prisma.campaign.update({
          where: { id: campaignId },
          data: { status: 'PENDING_REVIEW' },
        })
        await notifyUser(
          purchase.advertiserId,
          'Ta campagne est financée et en attente de modération. Elle sera diffusée dès validation.',
          'SUCCESS'
        )
      }
    }
  }

  return NextResponse.json({ received: true })
}
