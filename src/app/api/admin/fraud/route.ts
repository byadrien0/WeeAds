import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireStaffApi } from '@/lib/admin-guard'
import { writeAuditLog } from '@/lib/audit'
import { notifyUser } from '@/lib/notifications'
import { formatCents } from '@/lib/money'

/**
 * Actions anti-fraude :
 * - resolve_signal { signalId }      → marque un signal comme traité
 * - release_entry { entryId }        → libère des gains en quarantaine (pending → balance)
 * - confiscate_entry { entryId }     → confisque des gains frauduleux (pending → ADJUSTMENT négatif)
 */
export async function POST(req: NextRequest) {
  const staff = await requireStaffApi()
  if ('error' in staff) return NextResponse.json({ error: staff.error }, { status: staff.status })

  const body = await req.json().catch(() => ({}))
  const action = body.action as 'resolve_signal' | 'release_entry' | 'confiscate_entry'

  if (action === 'resolve_signal' && typeof body.signalId === 'string') {
    const signal = await prisma.fraudSignal.update({
      where: { id: body.signalId },
      data: { resolvedAt: new Date(), resolvedBy: staff.id },
    })
    await writeAuditLog({ actorId: staff.id, action: 'fraud.signal_resolved', targetType: 'FraudSignal', targetId: signal.id })
    return NextResponse.json({ ok: true })
  }

  if ((action === 'release_entry' || action === 'confiscate_entry') && typeof body.entryId === 'string') {
    const entry = await prisma.ledgerEntry.findUnique({
      where: { id: body.entryId },
      include: { wallet: true },
    })
    if (!entry || !entry.held) {
      return NextResponse.json({ error: 'Écriture introuvable ou déjà traitée.' }, { status: 404 })
    }

    if (action === 'release_entry') {
      await prisma.$transaction([
        prisma.ledgerEntry.update({ where: { id: entry.id }, data: { held: false } }),
        prisma.wallet.update({
          where: { id: entry.walletId },
          data: {
            pendingCents: { decrement: entry.amountCents },
            balanceCents: { increment: entry.amountCents },
          },
        }),
      ])
      await notifyUser(
        entry.wallet.userId,
        `${formatCents(entry.amountCents)} de gains vérifiés et libérés sur ton solde.`,
        'SUCCESS'
      )
      await writeAuditLog({ actorId: staff.id, action: 'fraud.entry_released', targetType: 'LedgerEntry', targetId: entry.id })
      return NextResponse.json({ ok: true })
    }

    // Confiscation : les gains ne rejoignent jamais le solde ; trace ADJUSTMENT.
    await prisma.$transaction([
      prisma.ledgerEntry.update({ where: { id: entry.id }, data: { held: false } }),
      prisma.wallet.update({
        where: { id: entry.walletId },
        data: { pendingCents: { decrement: entry.amountCents } },
      }),
      prisma.ledgerEntry.create({
        data: {
          walletId: entry.walletId,
          type: 'ADJUSTMENT',
          amountCents: -entry.amountCents,
          reason: 'Gains confisqués — trafic frauduleux confirmé',
        },
      }),
    ])
    await notifyUser(
      entry.wallet.userId,
      `${formatCents(entry.amountCents)} de gains ont été confisqués après vérification (trafic invalide). Conteste via abuse@adnow.online.`,
      'ERROR'
    )
    await writeAuditLog({ actorId: staff.id, action: 'fraud.entry_confiscated', targetType: 'LedgerEntry', targetId: entry.id })
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
