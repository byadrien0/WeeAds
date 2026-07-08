import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireStaffApi } from '@/lib/admin-guard'
import { writeAuditLog } from '@/lib/audit'
import { notifyUser } from '@/lib/notifications'
import { sendMail, brandedEmailHtml } from '@/lib/email'
import { formatCents } from '@/lib/money'

async function emailUser(userId: string, subject: string, title: string, body: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } })
  if (user?.email) await sendMail(user.email, subject, brandedEmailHtml(title, body)).catch(() => {})
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const staff = await requireStaffApi()
  if ('error' in staff) return NextResponse.json({ error: staff.error }, { status: staff.status })

  const withdrawal = await prisma.withdrawal.findUnique({ where: { id: params.id } })
  if (!withdrawal) return NextResponse.json({ error: 'Retrait introuvable' }, { status: 404 })
  if (withdrawal.status !== 'PENDING' && withdrawal.status !== 'APPROVED') {
    return NextResponse.json({ error: 'Ce retrait a déjà été traité.' }, { status: 400 })
  }

  const body = await req.json().catch(() => ({}))
  const action = body.action as 'approve' | 'reject' | 'mark_paid'
  const wallet = await prisma.wallet.findUnique({ where: { userId: withdrawal.userId } })
  if (!wallet) return NextResponse.json({ error: 'Portefeuille introuvable' }, { status: 404 })

  // Transitions atomiques et conditionnelles : deux clics concurrents (ou une
  // double-soumission) ne peuvent pas payer/rembourser deux fois — seule la
  // première transition qui « réclame » le statut courant réussit.
  const AMOUNT = withdrawal.amountCents

  if (action === 'approve') {
    const res = await prisma.withdrawal.updateMany({
      where: { id: withdrawal.id, status: 'PENDING' },
      data: { status: 'APPROVED' },
    })
    if (res.count === 0) return NextResponse.json({ error: 'Ce retrait a déjà été traité.' }, { status: 409 })
    await writeAuditLog({ actorId: staff.id, action: 'withdrawal.approved', targetType: 'Withdrawal', targetId: withdrawal.id })
    return NextResponse.json({ ok: true, status: 'APPROVED' })
  }

  if (action === 'mark_paid') {
    const done = await prisma.$transaction(async (tx) => {
      const res = await tx.withdrawal.updateMany({
        where: { id: withdrawal.id, status: { in: ['PENDING', 'APPROVED'] } },
        data: { status: 'PAID', processedAt: new Date() },
      })
      if (res.count === 0) return false
      await tx.wallet.update({ where: { id: wallet.id }, data: { pendingCents: { decrement: AMOUNT } } })
      return true
    })
    if (!done) return NextResponse.json({ error: 'Ce retrait a déjà été traité.' }, { status: 409 })
    await notifyUser(withdrawal.userId, `Ton retrait de ${formatCents(AMOUNT)} a été payé.`, 'SUCCESS')
    await emailUser(
      withdrawal.userId,
      'Ton retrait WeeAds a été payé 🎉',
      'Retrait payé',
      `<p>Ton retrait de <strong>${formatCents(AMOUNT)}</strong> vient d'être envoyé vers ta destination ${withdrawal.method} (…${withdrawal.destinationHint ?? ''}).</p><p>Selon le moyen de paiement, la réception peut prendre 1 à 3 jours ouvrés.</p>`
    )
    await writeAuditLog({ actorId: staff.id, action: 'withdrawal.paid', targetType: 'Withdrawal', targetId: withdrawal.id })
    return NextResponse.json({ ok: true, status: 'PAID' })
  }

  if (action === 'reject') {
    const done = await prisma.$transaction(async (tx) => {
      const res = await tx.withdrawal.updateMany({
        where: { id: withdrawal.id, status: { in: ['PENDING', 'APPROVED'] } },
        data: { status: 'REJECTED' },
      })
      if (res.count === 0) return false
      await tx.wallet.update({
        where: { id: wallet.id },
        data: { balanceCents: { increment: AMOUNT }, pendingCents: { decrement: AMOUNT } },
      })
      await tx.ledgerEntry.create({
        data: {
          walletId: wallet.id,
          type: 'ADJUSTMENT',
          amountCents: AMOUNT,
          reason: 'Retrait refusé — remboursement du solde',
          withdrawalId: withdrawal.id,
        },
      })
      return true
    })
    if (!done) return NextResponse.json({ error: 'Ce retrait a déjà été traité.' }, { status: 409 })
    await notifyUser(withdrawal.userId, 'Ta demande de retrait a été refusée, le solde a été recrédité.', 'WARNING')
    await emailUser(
      withdrawal.userId,
      'Ta demande de retrait WeeAds a été refusée',
      'Retrait refusé',
      `<p>Ta demande de retrait de <strong>${formatCents(AMOUNT)}</strong> a été refusée et le montant a été recrédité sur ton solde.</p><p>Vérifie ta destination de paiement puis refais une demande, ou contacte le support si besoin.</p>`
    )
    await writeAuditLog({ actorId: staff.id, action: 'withdrawal.rejected', targetType: 'Withdrawal', targetId: withdrawal.id })
    return NextResponse.json({ ok: true, status: 'REJECTED' })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
