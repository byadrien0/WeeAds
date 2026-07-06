import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getStripe } from '@/lib/stripe'
import { notifyUser } from '@/lib/notifications'
import { formatCents } from '@/lib/money'
import { logger } from '@/lib/logger'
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

  // Idempotence : la garantie forte repose sur le passage conditionnel et
  // atomique PENDING→PAID ci-dessous (une seule transaction peut « réclamer »
  // la ligne PENDING). La table StripeEvent n'est qu'une trace best-effort
  // enregistrée APRÈS traitement — jamais avant, pour ne pas marquer « traité »
  // un événement dont le crédit aurait échoué (Stripe rejouerait alors sans
  // recréditer). Stripe livrant « au moins une fois », les rejeux retombent
  // sur un Purchase déjà PAID → aucun double-crédit.

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : null

    if (session.metadata?.kind === 'wallet_topup') {
      // Dépôt de crédit publicitaire : crédite le portefeuille de l'annonceur.
      // Le passage PENDING→PAID est conditionnel et atomique : seule la première
      // transaction qui « gagne » la ligne PENDING crédite le portefeuille.
      const advertiserId = await prisma.$transaction(async (tx) => {
        const claimed = await tx.purchase.updateMany({
          where: { stripeSessionId: session.id, status: 'PENDING' },
          data: { status: 'PAID', stripePaymentIntentId: paymentIntentId },
        })
        if (claimed.count !== 1) return null
        const purchase = await tx.purchase.findUnique({ where: { stripeSessionId: session.id } })
        if (!purchase) return null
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
        return { userId: purchase.advertiserId, amountCents: purchase.amountCents }
      })
      if (advertiserId) {
        await notifyUser(
          advertiserId.userId,
          `${formatCents(advertiserId.amountCents)} de crédit publicitaire ajoutés à ton portefeuille.`,
          'SUCCESS'
        )
      }
      return NextResponse.json({ received: true })
    }

    // Flux historique (paiement direct d'une campagne) — conservé pour les
    // sessions créées avant l'unification du portefeuille.
    const campaignId = session.metadata?.campaignId
    const claimed = await prisma.purchase.updateMany({
      where: { stripeSessionId: session.id, status: 'PENDING' },
      data: { status: 'PAID', stripePaymentIntentId: paymentIntentId },
    })
    if (claimed.count === 1 && campaignId) {
      const purchase = await prisma.purchase.findUnique({ where: { stripeSessionId: session.id } })
      await prisma.campaign.update({ where: { id: campaignId }, data: { status: 'PENDING_REVIEW' } })
      if (purchase) {
        await notifyUser(
          purchase.advertiserId,
          'Ta campagne est financée et en attente de modération. Elle sera diffusée dès validation.',
          'SUCCESS'
        )
      }
    }
  }

  // Trace best-effort (observabilité + dédup douce). N'échoue jamais la réponse.
  try {
    await prisma.stripeEvent.create({ data: { id: event.id, type: event.type } })
  } catch (err) {
    if (!(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')) {
      logger.error('stripe.event.record_failed', err, { eventId: event.id, type: event.type })
    }
  }

  return NextResponse.json({ received: true })
}
