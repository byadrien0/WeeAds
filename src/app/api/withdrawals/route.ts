import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createWithdrawalSchema } from '@/lib/validation'
import { encryptSecret } from '@/lib/crypto'
import { writeAuditLog } from '@/lib/audit'
import { checkRateLimit } from '@/lib/rate-limit'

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

  const destinationEnc = encryptSecret(parsed.data.destination)
  const destinationHint = parsed.data.destination.slice(-4)

  const [withdrawal] = await prisma.$transaction([
    prisma.withdrawal.create({
      data: {
        userId: session.user.id,
        amountCents: parsed.data.amountCents,
        method: parsed.data.method,
        destinationEnc,
        destinationHint,
      },
    }),
    prisma.wallet.update({
      where: { userId: session.user.id },
      data: { balanceCents: { decrement: parsed.data.amountCents }, pendingCents: { increment: parsed.data.amountCents } },
    }),
  ])

  await prisma.ledgerEntry.create({
    data: {
      walletId: wallet.id,
      type: 'WITHDRAWAL',
      amountCents: -parsed.data.amountCents,
      reason: 'Demande de retrait en attente de traitement',
      withdrawalId: withdrawal.id,
    },
  })

  await writeAuditLog({ actorId: session.user.id, action: 'withdrawal.requested', targetType: 'Withdrawal', targetId: withdrawal.id })

  return NextResponse.json({ withdrawal: { ...withdrawal, destinationEnc: undefined } })
}
