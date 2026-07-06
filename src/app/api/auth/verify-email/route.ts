import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { checkRateLimit } from '@/lib/rate-limit'
import { sendMail, verificationEmailHtml } from '@/lib/email'

/** POST — (ré)envoie l'email de vérification à l'utilisateur connecté. */
export async function POST() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user?.email) return NextResponse.json({ error: 'Compte sans email' }, { status: 400 })
  if (user.emailVerified) return NextResponse.json({ ok: true, alreadyVerified: true })

  const allowed = await checkRateLimit(`verify-email:${user.id}`, 3, 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de demandes — réessaie dans une heure.' }, { status: 429 })

  const token = randomBytes(32).toString('hex')
  await prisma.verificationToken.create({
    data: {
      identifier: user.email,
      token,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  })

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
  const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${token}`
  const sent = await sendMail(user.email, 'Vérifie ton adresse email — WeeAds', verificationEmailHtml(verifyUrl))

  return NextResponse.json({ ok: true, sent })
}

/** GET — lien cliqué dans l'email : valide le token et marque l'email vérifié. */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'

  if (!token) return NextResponse.redirect(`${baseUrl}/dashboard/parametres?email=invalide`)

  const record = await prisma.verificationToken.findUnique({ where: { token } })
  if (!record || record.expires < new Date()) {
    return NextResponse.redirect(`${baseUrl}/dashboard/parametres?email=expire`)
  }

  await prisma.$transaction([
    prisma.user.updateMany({ where: { email: record.identifier }, data: { emailVerified: new Date() } }),
    prisma.verificationToken.deleteMany({ where: { identifier: record.identifier } }),
  ])

  return NextResponse.redirect(`${baseUrl}/dashboard/parametres?email=verifie`)
}
