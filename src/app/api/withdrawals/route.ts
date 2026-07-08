import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createWithdrawalSchema } from '@/lib/validation'
import { encryptSecret } from '@/lib/crypto'
import { writeAuditLog } from '@/lib/audit'
import { checkRateLimit } from '@/lib/rate-limit'
import { isConnectPayoutReady, transferToConnect } from '@/lib/stripe'
import { notifyUser } from '@/lib/notifications'
import { formatCents } from '@/lib/money'
import { logger } from '@/lib/logger'

const MIN_WITHDRAWAL_CENTS = 1000

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const withdrawals = await prisma.withdrawal.findMany({
    where: { userId: session.user.id },
    orderBy: { requestedAt: 'desc' },
  })

  return NextResponse.json({ withdrawals: withdrawals.map((w) => ({ ...w, destinationEnc: undefined })) })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const allowed = await checkRateLimit(`withdrawal:${session.user.id}`, 5, 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de demandes récentes.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  const parsed = createWithdrawalSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Données invalides' }, { status: 400 })
  }

  if (parsed.data.amountCents < MIN_WITHDRAWAL_CENTS) {
    return NextResponse.json({ error: 'Retrait minimum : 10 €' }, { status: 400 })
  }

  // Portes de conformité : email vérifié toujours ; KYC dès que le cumul
  // (retraits passés + demande) dépasse 100 €.
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user?.emailVerified) {
    return NextResponse.json(
      { error: 'Vérifie ton adresse email avant de demander un retrait (Paramètres).', code: 'EMAIL_NOT_VERIFIED' },
      { status: 403 }
    )
  }
  const KYC_FREE_ALLOWANCE_CENTS = 10000
  if (user.kycStatus !== 'VERIFIED') {
    const lifetime = await prisma.withdrawal.aggregate({
      where: { userId: user.id, status: { in: ['PENDING', 'APPROVED', 'PAID'] } },
      _sum: { amountCents: true },
    })
    if ((lifetime._sum.amountCents ?? 0) + parsed.data.amountCents > KYC_FREE_ALLOWANCE_CENTS) {
      return NextResponse.json(
        {
          error: 'Vérification d\'identité requise au-delà de 100 € de retraits cumulés (Paramètres → Identité).',
          code: 'KYC_REQUIRED',
        },
        { status: 403 }
      )
    }
  }

  // Blocage anti-fraude : aucun retrait tant qu'un signal de fraude HIGH non
  // résolu pèse sur l'un des placements du compte (le staff doit lever le doute).
  const ownedPlacements = await prisma.placement.findMany({
    where: { userId: user.id },
    select: { id: true },
  })
  if (ownedPlacements.length > 0) {
    const activeSignal = await prisma.fraudSignal.findFirst({
      where: { placementId: { in: ownedPlacements.map((p) => p.id) }, severity: 'HIGH', resolvedAt: null },
    })
    if (activeSignal) {
      return NextResponse.json(
        {
          error: 'Retrait temporairement bloqué : une vérification anti-fraude est en cours sur ton compte.',
          code: 'FRAUD_HOLD',
        },
        { status: 403 }
      )
    }
  }

  const wallet = await prisma.wallet.findUnique({ where: { userId: session.user.id } })
  if (!wallet || wallet.balanceCents < parsed.data.amountCents) {
    return NextResponse.json({ error: 'Solde insuffisant.' }, { status: 400 })
  }

  const amount = parsed.data.amountCents
  const method = parsed.data.method
  const isStripe = method === 'STRIPE_CONNECT'

  // Destination : compte Stripe Connect (auto) ou destination manuelle (héritage).
  let destinationValue: string
  if (isStripe) {
    if (!user.stripeConnectId) {
      return NextResponse.json(
        { error: 'Connecte ton compte Stripe pour être payé (Portefeuille → Connecter Stripe).', code: 'CONNECT_REQUIRED' },
        { status: 400 }
      )
    }
    // Re-vérifie en direct que le compte peut recevoir des virements.
    let ready = false
    try {
      ready = await isConnectPayoutReady(user.stripeConnectId)
    } catch {
      ready = false
    }
    if (!ready) {
      await prisma.user.update({ where: { id: user.id }, data: { stripeConnectReady: false } })
      return NextResponse.json(
        { error: 'Termine la configuration de ton compte Stripe avant de retirer.', code: 'CONNECT_INCOMPLETE' },
        { status: 400 }
      )
    }
    destinationValue = user.stripeConnectId
  } else {
    if (!parsed.data.destination || parsed.data.destination.length < 3) {
      return NextResponse.json({ error: 'Destination requise pour cette méthode.' }, { status: 400 })
    }
    destinationValue = parsed.data.destination
  }

  // Réservation atomique des fonds (solde → en attente) + création du retrait.
  const withdrawal = await prisma.$transaction(async (tx) => {
    const claimed = await tx.wallet.updateMany({
      where: { id: wallet.id, balanceCents: { gte: amount } },
      data: { balanceCents: { decrement: amount }, pendingCents: { increment: amount } },
    })
    if (claimed.count === 0) throw new Error('BALANCE_RACE')
    const w = await tx.withdrawal.create({
      data: {
        userId: session.user.id,
        amountCents: amount,
        method,
        destinationEnc: encryptSecret(destinationValue),
        destinationHint: destinationValue.slice(-4),
      },
    })
    await tx.ledgerEntry.create({
      data: {
        walletId: wallet.id,
        type: 'WITHDRAWAL',
        amountCents: -amount,
        reason: 'Demande de retrait en attente de traitement',
        withdrawalId: w.id,
      },
    })
    return w
  })

  await writeAuditLog({ actorId: session.user.id, action: 'withdrawal.requested', targetType: 'Withdrawal', targetId: withdrawal.id })

  // Stripe Connect : virement automatique immédiat vers l'éditeur.
  let autoPaid = false
  if (isStripe) {
    try {
      await transferToConnect(user.stripeConnectId!, amount, withdrawal.id)
      await prisma.$transaction([
        prisma.withdrawal.updateMany({
          where: { id: withdrawal.id, status: 'PENDING' },
          data: { status: 'PAID', processedAt: new Date() },
        }),
        prisma.wallet.update({ where: { id: wallet.id }, data: { pendingCents: { decrement: amount } } }),
      ])
      autoPaid = true
      await notifyUser(user.id, `Ton retrait de ${formatCents(amount)} a été envoyé sur ton compte Stripe.`, 'SUCCESS')
    } catch (err) {
      // Échec du virement : le retrait reste PENDING (les fonds restent en
      // quarantaine), le staff peut réessayer. On n'annule pas la demande.
      logger.error('stripe.transfer_failed', err, { userId: user.id, withdrawalId: withdrawal.id })
    }
  }

  return NextResponse.json({ withdrawal: { ...withdrawal, destinationEnc: undefined, status: autoPaid ? 'PAID' : withdrawal.status } })
}
