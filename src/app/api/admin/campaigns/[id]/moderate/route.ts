import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireStaffApi } from '@/lib/admin-guard'
import { writeAuditLog } from '@/lib/audit'
import { notifyUser } from '@/lib/notifications'
import { dispatchWebhook } from '@/lib/webhooks'
import { getStripe } from '@/lib/stripe'
import { sendMail, brandedEmailHtml } from '@/lib/email'
import { invalidateServingCache } from '@/lib/serving-cache'

async function emailAdvertiser(userId: string, subject: string, title: string, body: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } })
  if (user?.email) await sendMail(user.email, subject, brandedEmailHtml(title, body)).catch(() => {})
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const staff = await requireStaffApi()
  if ('error' in staff) return NextResponse.json({ error: staff.error }, { status: staff.status })

  const campaign = await prisma.campaign.findUnique({ where: { id: params.id } })
  if (!campaign) return NextResponse.json({ error: 'Campagne introuvable' }, { status: 404 })

  const body = await req.json().catch(() => ({}))
  const action = body.action as 'approve' | 'reject'

  if (action === 'approve') {
    if (campaign.status !== 'PENDING_REVIEW') {
      return NextResponse.json({ error: 'Cette campagne n\'est pas en attente de modération.' }, { status: 400 })
    }
    const updated = await prisma.campaign.update({
      where: { id: campaign.id },
      data: { status: 'ACTIVE', startAt: campaign.startAt ?? new Date() },
    })
    invalidateServingCache()
    await notifyUser(campaign.advertiserId, `Ta campagne « ${campaign.name} » est maintenant active.`, 'SUCCESS')
    await emailAdvertiser(
      campaign.advertiserId,
      `Campagne approuvée — ${campaign.name}`,
      'Ta campagne est en ligne',
      `<p>Bonne nouvelle : « <strong>${campaign.name}</strong> » a passé la modération et est diffusée sur le réseau WeeAds.</p><p>Suis ses performances en temps réel depuis tes rapports.</p>`
    )
    await writeAuditLog({ actorId: staff.id, action: 'campaign.approved', targetType: 'Campaign', targetId: campaign.id })

    const eligiblePlacements = await prisma.placement.findMany({
      where: {
        status: 'ACTIVE',
        type: { in: updated.targetPlatformTypes },
        webhookUrl: { not: null },
      },
      take: 200,
    })
    await Promise.all(
      eligiblePlacements.map((p) =>
        p.webhookUrl
          ? dispatchWebhook(p.webhookUrl, p.webhookSecretEnc, 'campaign.available', { campaignId: updated.id })
          : Promise.resolve()
      )
    )

    return NextResponse.json({ campaign: updated })
  }

  if (action === 'reject') {
    const reason = typeof body.reason === 'string' ? body.reason.slice(0, 300) : 'Non conforme à la politique de contenu.'
    const updated = await prisma.campaign.update({
      where: { id: campaign.id },
      data: { status: 'REJECTED', rejectionReason: reason },
    })

    const purchase = await prisma.purchase.findFirst({ where: { campaignId: campaign.id, status: 'PAID' } })
    if (purchase?.stripePaymentIntentId) {
      // Flux historique : campagne payée directement via Stripe → remboursement Stripe.
      try {
        await getStripe().refunds.create({ payment_intent: purchase.stripePaymentIntentId })
        await prisma.purchase.update({ where: { id: purchase.id }, data: { status: 'REFUNDED' } })
      } catch {
        // Refund failures are surfaced via Stripe dashboard; do not block moderation.
      }
    } else {
      // Flux portefeuille unifié : le budget réservé retourne sur le wallet de l'annonceur.
      const reserved = await prisma.ledgerEntry.findFirst({
        where: { campaignId: campaign.id, type: 'CAMPAIGN_SPEND' },
      })
      const alreadyRefunded = await prisma.ledgerEntry.findFirst({
        where: { campaignId: campaign.id, type: 'CAMPAIGN_REFUND' },
      })
      if (reserved && !alreadyRefunded) {
        const refundCents = Math.abs(reserved.amountCents)
        await prisma.$transaction([
          prisma.wallet.update({
            where: { id: reserved.walletId },
            data: { balanceCents: { increment: refundCents } },
          }),
          prisma.ledgerEntry.create({
            data: {
              walletId: reserved.walletId,
              type: 'CAMPAIGN_REFUND',
              amountCents: refundCents,
              reason: `Remboursement — campagne « ${campaign.name} » refusée`,
              campaignId: campaign.id,
            },
          }),
        ])
      }
    }

    await notifyUser(campaign.advertiserId, `Ta campagne « ${campaign.name} » a été refusée : ${reason}`, 'ERROR')
    await emailAdvertiser(
      campaign.advertiserId,
      `Campagne refusée — ${campaign.name}`,
      'Ta campagne a été refusée',
      `<p>« <strong>${campaign.name}</strong> » n'a pas passé la modération.</p><p><strong>Motif :</strong> ${reason}</p><p>Le budget réservé a été remboursé sur ton portefeuille. Corrige la campagne puis soumets-la à nouveau.</p>`
    )
    await writeAuditLog({ actorId: staff.id, action: 'campaign.rejected', targetType: 'Campaign', targetId: campaign.id, meta: { reason } })

    return NextResponse.json({ campaign: updated })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
