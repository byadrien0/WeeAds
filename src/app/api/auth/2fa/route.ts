import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'
import QRCode from 'qrcode'
import { generateTotpSecret, verifyTotp, totpAuthUrl } from '@/lib/totp'
import { encryptSecret, decryptSecret, sha256Hex } from '@/lib/crypto'

/** 8 codes de récupération à usage unique (affichés une seule fois). */
function generateRecoveryCodes(): { codes: string[]; hashes: string[] } {
  const codes = Array.from({ length: 8 }, () => {
    const raw = crypto.randomBytes(4).toString('hex').toUpperCase()
    return `${raw.slice(0, 4)}-${raw.slice(4)}`
  })
  return { codes, hashes: codes.map((c) => sha256Hex(c)) }
}
import { totpCodeSchema } from '@/lib/validation'
import { checkRateLimit } from '@/lib/rate-limit'
import { writeAuditLog } from '@/lib/audit'

/**
 * Gestion de la double authentification TOTP.
 * POST { action: 'setup' }            → génère un secret (2FA pas encore active)
 * POST { action: 'enable', code }     → vérifie le code et active la 2FA
 * POST { action: 'disable', code }    → vérifie le code et désactive la 2FA
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const allowed = await checkRateLimit(`2fa:${session.user.id}`, 15, 15 * 60 * 1000)
  if (!allowed) return NextResponse.json({ error: 'Trop de tentatives.' }, { status: 429 })

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) return NextResponse.json({ error: 'Compte introuvable' }, { status: 404 })

  const body = await req.json().catch(() => ({}))
  const action = body.action as 'setup' | 'enable' | 'disable'

  if (action === 'setup') {
    if (user.totpEnabled) return NextResponse.json({ error: 'La 2FA est déjà active.' }, { status: 400 })
    const secret = generateTotpSecret()
    await prisma.user.update({
      where: { id: user.id },
      data: { totpSecretEnc: encryptSecret(secret), totpEnabled: false },
    })
    const otpauthUrl = totpAuthUrl(secret, user.email || user.name || 'compte')
    // QR code à scanner directement depuis l'app d'authentification (data URL PNG).
    const qrDataUrl = await QRCode.toDataURL(otpauthUrl, { margin: 1, width: 220 })
    return NextResponse.json({ secret, otpauthUrl, qrDataUrl })
  }

  if (action === 'enable') {
    if (!user.totpSecretEnc) return NextResponse.json({ error: 'Lance d\'abord la configuration.' }, { status: 400 })
    const parsed = totpCodeSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Code à 6 chiffres requis' }, { status: 400 })

    const secret = decryptSecret(user.totpSecretEnc)
    if (!verifyTotp(parsed.data.code, secret)) {
      return NextResponse.json({ error: 'Code invalide — vérifie l\'heure de ton téléphone.' }, { status: 400 })
    }

    const { codes, hashes } = generateRecoveryCodes()
    await prisma.user.update({
      where: { id: user.id },
      data: { totpEnabled: true, totpRecoveryHashes: hashes },
    })
    await writeAuditLog({ actorId: user.id, action: '2fa.enabled', targetType: 'User', targetId: user.id })
    // Les codes sont renvoyés UNE SEULE FOIS — seuls les hashes sont stockés.
    return NextResponse.json({ ok: true, recoveryCodes: codes })
  }

  if (action === 'disable') {
    if (!user.totpEnabled || !user.totpSecretEnc) {
      return NextResponse.json({ error: 'La 2FA n\'est pas active.' }, { status: 400 })
    }
    const parsed = totpCodeSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Code à 6 chiffres requis' }, { status: 400 })

    const secret = decryptSecret(user.totpSecretEnc)
    if (!verifyTotp(parsed.data.code, secret)) {
      return NextResponse.json({ error: 'Code invalide.' }, { status: 400 })
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { totpEnabled: false, totpSecretEnc: null, totpRecoveryHashes: [] },
    })
    await writeAuditLog({ actorId: user.id, action: '2fa.disabled', targetType: 'User', targetId: user.id })
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
