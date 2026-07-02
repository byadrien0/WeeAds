import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getStripe } from '@/lib/stripe'
import { notifyUser } from '@/lib/notifications'
import { formatCents } from '@/lib/money'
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

    const purchase = await prisma.purchase.findUnique({ where: { stripeSessionId: session.id } })
    if (!purchase || purchase.status !== 'PENDING') {
      return NextResponse.json({ received: true })
    }

    const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : null

    if (session.metadata?.kind === 'wallet_topup') {
      // Dépôt de crédit publicitaire : crédite le portefeuille de l'annonceur.
      await prisma.$transaction(async (tx) => {
        await tx.purchase.update({
          where: { id: purchase.id },
          data: { status: 'PAID', stripePaymentIntentId: paymentIntentId },
        })
        const wallet = await tx.wallet.upsert({
          where: { userId: purchase.advertiserId },
          update: { balanceCents: { increment: purchase.amountCents } },
          create: { userId: purchase.advertiserId, balanceCents: purchase.amountCents },
        })
        await tx.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            type: 'DEPOSIT',
            amountCents: purchase.amountCents,
            reason: 'Dépôt de crédit publicitaire (Stripe)',
          },
        })
      })
      await notifyUser(
        purchase.advertiserId,
        `${formatCents(purchase.amountCents)} de crédit publicitaire ajoutés à ton portefeuille.`,
        'SUCCESS'
      )
      return NextResponse.json({ received: true })
    }

    // Flux historique (paiement direct d'une campagne) — conservé pour les
    // sessions créées avant l'unification du portefeuille.
    const campaignId = session.metadata?.campaignId
    await prisma.purchase.update({
      where: { id: purchase.id },
      data: { status: 'PAID', stripePaymentIntentId: paymentIntentId },
    })
    if (campaignId) {
      await prisma.campaign.update({ where: { id: campaignId }, data: { status: 'PENDING_REVIEW' } })
      await notifyUser(
        purchase.advertiserId,
        'Ta campagne est financée et en attente de modération. Elle sera diffusée dès validation.',
        'SUCCESS'
      )
    }
  }

  return NextResponse.json({ received: true })
}
