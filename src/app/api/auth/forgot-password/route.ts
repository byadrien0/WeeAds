import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { checkRateLimit, clientIpFromHeaders } from '@/lib/rate-limit'
import { sendMail, brandedEmailHtml } from '@/lib/email'

const PW_PREFIX = 'pwreset:'

/** POST { email } — envoie un lien de réinitialisation. Réponse identique que
 *  le compte existe ou non (anti-énumération). */
export async function POST(req: NextRequest) {
  const ip = clientIpFromHeaders(req.headers)
  const allowed = await checkRateLimit(`forgot:${ip}`, 5, 60 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de demandes — réessaie dans une heure.' }, { status: 429 })

  const body = await req.json().catch(() => null)
  const parsed = z.object({ email: z.string().trim().toLowerCase().email() }).safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Email invalide' }, { status: 400 })

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } })
  if (user?.passwordHash) {
    const token = randomBytes(32).toString('hex')
    await prisma.verificationToken.create({
      data: {
        identifier: PW_PREFIX + parsed.data.email,
        token,
        expires: new Date(Date.now() + 60 * 60 * 1000),
      },
    })
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'
    await sendMail(
      parsed.data.email,
      'Réinitialise ton mot de passe WeeAds',
      brandedEmailHtml(
        'Réinitialisation du mot de passe',
        '<p>Tu as demandé à réinitialiser ton mot de passe WeeAds. Ce lien expire dans 1 heure. Si tu n\'es pas à l\'origine de cette demande, ignore cet email.</p>',
        { label: 'Choisir un nouveau mot de passe', url: `${baseUrl}/reinitialiser?token=${token}` }
      )
    ).catch(() => {})
  }

  return NextResponse.json({ ok: true })
}

/** PUT { token, password } — applique le nouveau mot de passe. */
export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = z
    .object({
      token: z.string().min(32).max(128),
      password: z
        .string()
        .min(10, 'Le mot de passe doit contenir au moins 10 caractères')
        .max(128)
        .regex(/[A-Z]/, 'Doit contenir une majuscule')
        .regex(/[a-z]/, 'Doit contenir une minuscule')
        .regex(/[0-9]/, 'Doit contenir un chiffre'),
    })
    .safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Données invalides' }, { status: 400 })
  }

  const record = await prisma.verificationToken.findUnique({ where: { token: parsed.data.token } })
  if (!record || !record.identifier.startsWith(PW_PREFIX) || record.expires < new Date()) {
    return NextResponse.json({ error: 'Lien invalide ou expiré — refais une demande.' }, { status: 400 })
  }

  const email = record.identifier.slice(PW_PREFIX.length)
  const passwordHash = await bcrypt.hash(parsed.data.password, 12)

  await prisma.$transaction([
    prisma.user.updateMany({ where: { email }, data: { passwordHash } }),
    prisma.verificationToken.deleteMany({ where: { identifier: record.identifier } }),
  ])

  return NextResponse.json({ ok: true })
}
