import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { kycSubmitSchema } from '@/lib/validation'
import { encryptSecret } from '@/lib/crypto'
import { checkRateLimit } from '@/lib/rate-limit'
import { writeAuditLog } from '@/lib/audit'

/**
 * Soumission KYC (vérification d'identité déclarative, revue manuellement
 * par l'équipe). Requise avant tout retrait cumulé supérieur à 100 €.
 * Les données sont chiffrées AES-256-GCM au repos.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const allowed = await checkRateLimit(`kyc:${session.user.id}`, 3, 24 * 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de soumissions — réessaie demain.' }, { status: 429 })

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) return NextResponse.json({ error: 'Compte introuvable' }, { status: 404 })
  if (user.kycStatus === 'VERIFIED') return NextResponse.json({ error: 'Identité déjà vérifiée.' }, { status: 400 })
  if (user.kycStatus === 'PENDING') return NextResponse.json({ error: 'Une vérification est déjà en cours.' }, { status: 400 })

  const body = await req.json().catch(() => null)
  const parsed = kycSubmitSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Données invalides' }, { status: 400 })
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      kycStatus: 'PENDING',
      kycDataEnc: encryptSecret(JSON.stringify(parsed.data)),
      kycNote: null,
      kycUpdatedAt: new Date(),
    },
  })

  await writeAuditLog({ actorId: user.id, action: 'kyc.submitted', targetType: 'User', targetId: user.id })

  return NextResponse.json({ ok: true, status: 'PENDING' })
}
