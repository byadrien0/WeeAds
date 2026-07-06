import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const LEDGER_LABELS: Record<string, string> = {
  EARNING: 'Gain',
  WITHDRAWAL: 'Retrait',
  ADJUSTMENT: 'Ajustement',
  BONUS: 'Bonus',
  REFERRAL_COMMISSION: 'Commission affiliation',
  CAMPAIGN_SPEND: 'Dépense campagne',
  CAMPAIGN_REFUND: 'Remboursement campagne',
  DEPOSIT: 'Dépôt',
}

function csvEscape(v: string): string {
  return /[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

/** Export CSV complet du grand livre (comptabilité éditeur/annonceur). */
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const wallet = await prisma.wallet.findUnique({ where: { userId: session.user.id } })
  if (!wallet) return NextResponse.json({ error: 'Portefeuille introuvable' }, { status: 404 })

  const entries = await prisma.ledgerEntry.findMany({
    where: { walletId: wallet.id },
    orderBy: { createdAt: 'desc' },
    take: 5000,
  })

  const header = ['date', 'type', 'libelle', 'montant_eur', 'en_attente']
  const lines = entries.map((e) => [
    e.createdAt.toISOString(),
    LEDGER_LABELS[e.type] ?? e.type,
    e.reason,
    (e.amountCents / 100).toFixed(2),
    e.held ? 'oui' : 'non',
  ])

  const csv = [header, ...lines].map((r) => r.map(csvEscape).join(';')).join('\n')

  return new NextResponse('﻿' + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="weeads-portefeuille.csv"',
    },
  })
}
