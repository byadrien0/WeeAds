import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { registerSchema } from '@/lib/validation'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'
import { generateReferralCode } from '@/lib/crypto'
import { isDisposableEmail } from '@/lib/security'

export async function POST(req: NextRequest) {
  const ip = clientIpFromHeaders(req.headers)
  const allowed = await checkRateLimit(`register:${ip}`, 8, 60 * 60 * 1000)
  if (!allowed) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessaie plus tard.' }, { status: 429 })
  }

  const body = await req.json().catch(() => null)
  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Données invalides' }, { status: 400 })
  }

  const { name, email, password, referralCode } = parsed.data

  // Anti-comptes jetables : refuse les domaines d'emails temporaires.
  if (isDisposableEmail(email)) {
    return NextResponse.json(
      { error: 'Adresse email jetable non autorisée. Utilise une adresse permanente.' },
      { status: 400 }
    )
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    // Generic message: don't reveal whether the account exists (account enumeration).
    return NextResponse.json({ error: 'Impossible de créer ce compte.' }, { status: 400 })
  }

  let referredById: string | null = null
  if (referralCode) {
    const referrer = await prisma.user.findUnique({ where: { referralCode } })
    if (referrer) referredById = referrer.id
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      referralCode: generateReferralCode(name),
      referredById,
      wallet: { create: {} },
    },
  })

  return NextResponse.json({ ok: true, userId: user.id })
}
