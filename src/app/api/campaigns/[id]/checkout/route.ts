import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripe } from '@/lib/stripe'

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
  if (!campaign || campaign.advertiserId !== session.user.id) {
    return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })
  }
  if (campaign.status !== 'DRAFT') {
    return NextResponse.json({ error: 'Cette campagne a déjà été financée.' }, { status: 400 })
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
          product_data: { name: `Campagne Adnow — ${campaign.name}` },
          unit_amount: campaign.budgetCents,
        },
        quantity: 1,
      },
    ],
    success_url: `${baseUrl}/dashboard/campagnes/${campaign.id}?paiement=succes`,
    cancel_url: `${baseUrl}/dashboard/campagnes/${campaign.id}?paiement=annule`,
    client_reference_id: campaign.id,
    metadata: { campaignId: campaign.id, advertiserId: session.user.id },
  })

  await prisma.purchase.create({
    data: {
      advertiserId: session.user.id,
      campaignId: campaign.id,
      amountCents: campaign.budgetCents,
      status: 'PENDING',
      stripeSessionId: checkoutSession.id,
    },
  })

  return NextResponse.json({ url: checkoutSession.url })
}
