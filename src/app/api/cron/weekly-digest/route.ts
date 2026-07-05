import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendMail, brandedEmailHtml } from '@/lib/email'
import { formatCents } from '@/lib/money'

/**
 * Digest hebdomadaire éditeur — « le moment de paie ».
 * À appeler une fois par semaine (ex. lundi matin) : envoie à chaque éditeur
 * ayant gagné de l'argent sur 7 jours un récapitulatif de ses gains.
 */
export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret')
  if (!secret || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://adnow.online'

  // Gains par wallet sur 7 jours (hors quarantaine non libérée).
  const earnings = await prisma.ledgerEntry.groupBy({
    by: ['walletId'],
    where: { type: 'EARNING', held: false, createdAt: { gte: since } },
    _sum: { amountCents: true },
    _count: { id: true },
  })

  let sent = 0
  for (const row of earnings) {
    const total = row._sum.amountCents ?? 0
    if (total <= 0) continue

    const wallet = await prisma.wallet.findUnique({
      where: { id: row.walletId },
      include: { user: { select: { email: true, emailVerified: true, name: true, emailDigest: true } } },
    })
    if (!wallet?.user.email || !wallet.user.emailVerified || !wallet.user.emailDigest) continue

    const ok = await sendMail(
      wallet.user.email,
      `Tu as gagné ${formatCents(total)} cette semaine sur Adnow 💸`,
      brandedEmailHtml(
        `${formatCents(total)} gagnés cette semaine`,
        `<p>Salut ${wallet.user.name ?? ''} 👋</p>
         <p>Tes placements t'ont rapporté <strong>${formatCents(total)}</strong> sur les 7 derniers jours
         (${row._count.id} crédit${row._count.id > 1 ? 's' : ''}).</p>
         <p>Ton solde actuel : <strong>${formatCents(wallet.balanceCents)}</strong>.</p>`,
        { label: 'Voir mes rapports', url: `${baseUrl}/dashboard/rapports` }
      )
    ).catch(() => false)
    if (ok) sent++
  }

  return NextResponse.json({ ok: true, eligible: earnings.length, sent })
}
