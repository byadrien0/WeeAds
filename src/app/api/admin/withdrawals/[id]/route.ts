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

  if (action === 'approve' && withdrawal.status === 'PENDING') {
    const updated = await prisma.withdrawal.update({ where: { id: withdrawal.id }, data: { status: 'APPROVED' } })
    await writeAuditLog({ actorId: staff.id, action: 'withdrawal.approved', targetType: 'Withdrawal', targetId: withdrawal.id })
    return NextResponse.json({ withdrawal: { ...updated, destinationEnc: undefined } })
  }

  if (action === 'mark_paid') {
    const updated = await prisma.withdrawal.update({
      where: { id: withdrawal.id },
      data: { status: 'PAID', processedAt: new Date() },
    })
    await prisma.wallet.update({ where: { id: wallet.id }, data: { pendingCents: { decrement: withdrawal.amountCents } } })
    await notifyUser(withdrawal.userId, `Ton retrait de ${(withdrawal.amountCents / 100).toFixed(2)} € a été payé.`, 'SUCCESS')
    await emailUser(
      withdrawal.userId,
      'Ton retrait WeeAds a été payé 🎉',
      'Retrait payé',
      `<p>Ton retrait de <strong>${formatCents(withdrawal.amountCents)}</strong> vient d'être envoyé vers ta destination ${withdrawal.method} (…${withdrawal.destinationHint ?? ''}).</p><p>Selon le moyen de paiement, la réception peut prendre 1 à 3 jours ouvrés.</p>`
    )
    await writeAuditLog({ actorId: staff.id, action: 'withdrawal.paid', targetType: 'Withdrawal', targetId: withdrawal.id })
    return NextResponse.json({ withdrawal: { ...updated, destinationEnc: undefined } })
  }

  if (action === 'reject') {
    const updated = await prisma.withdrawal.update({ where: { id: withdrawal.id }, data: { status: 'REJECTED' } })
    await prisma.wallet.update({
      where: { id: wallet.id },
      data: { balanceCents: { increment: withdrawal.amountCents }, pendingCents: { decrement: withdrawal.amountCents } },
    })
    await prisma.ledgerEntry.create({
      data: {
        walletId: wallet.id,
        type: 'ADJUSTMENT',
        amountCents: withdrawal.amountCents,
        reason: 'Retrait refusé — remboursement du solde',
        withdrawalId: withdrawal.id,
      },
    })
    await notifyUser(withdrawal.userId, 'Ta demande de retrait a été refusée, le solde a été recrédité.', 'WARNING')
    await emailUser(
      withdrawal.userId,
      'Ta demande de retrait WeeAds a été refusée',
      'Retrait refusé',
      `<p>Ta demande de retrait de <strong>${formatCents(withdrawal.amountCents)}</strong> a été refusée et le montant a été recrédité sur ton solde.</p><p>Vérifie ta destination de paiement puis refais une demande, ou contacte le support si besoin.</p>`
    )
    await writeAuditLog({ actorId: staff.id, action: 'withdrawal.rejected', targetType: 'Withdrawal', targetId: withdrawal.id })
    return NextResponse.json({ withdrawal: { ...updated, destinationEnc: undefined } })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
