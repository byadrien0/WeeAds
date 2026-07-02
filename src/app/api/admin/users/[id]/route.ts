import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminApi } from '@/lib/admin-guard'
import { writeAuditLog } from '@/lib/audit'

const ASSIGNABLE_ROLES = ['USER', 'SUPPORT', 'MODERATOR', 'ADMIN']

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdminApi()
  if ('error' in admin) return NextResponse.json({ error: admin.error }, { status: admin.status })

  const target = await prisma.user.findUnique({ where: { id: params.id } })
  if (!target) return NextResponse.json({ error: 'Utilisateur introuvable' }, { status: 404 })
  if (target.role === 'SUPER_ADMIN') return NextResponse.json({ error: 'Action non autorisée' }, { status: 403 })

  const body = await req.json().catch(() => ({}))
  const action = body.action as 'ban' | 'unban' | 'set_role' | 'kyc_verify' | 'kyc_reject'

  if (action === 'kyc_verify') {
    const updated = await prisma.user.update({
      where: { id: target.id },
      data: { kycStatus: 'VERIFIED', kycNote: null, kycUpdatedAt: new Date() },
    })
    await writeAuditLog({ actorId: admin.id, action: 'kyc.verified', targetType: 'User', targetId: target.id })
    return NextResponse.json({ user: { ...updated, passwordHash: undefined, kycDataEnc: undefined } })
  }

  if (action === 'kyc_reject') {
    const updated = await prisma.user.update({
      where: { id: target.id },
      data: { kycStatus: 'REJECTED', kycNote: body.reason?.slice(0, 300) || null, kycUpdatedAt: new Date() },
    })
    await writeAuditLog({ actorId: admin.id, action: 'kyc.rejected', targetType: 'User', targetId: target.id })
    return NextResponse.json({ user: { ...updated, passwordHash: undefined, kycDataEnc: undefined } })
  }

  if (action === 'ban') {
    const updated = await prisma.user.update({ where: { id: target.id }, data: { banned: true, bannedReason: body.reason?.slice(0, 200) || null } })
    await writeAuditLog({ actorId: admin.id, action: 'user.banned', targetType: 'User', targetId: target.id })
    return NextResponse.json({ user: { ...updated, passwordHash: undefined } })
  }

  if (action === 'unban') {
    const updated = await prisma.user.update({ where: { id: target.id }, data: { banned: false, bannedReason: null } })
    await writeAuditLog({ actorId: admin.id, action: 'user.unbanned', targetType: 'User', targetId: target.id })
    return NextResponse.json({ user: { ...updated, passwordHash: undefined } })
  }

  if (action === 'set_role' && ASSIGNABLE_ROLES.includes(body.role)) {
    const updated = await prisma.user.update({ where: { id: target.id }, data: { role: body.role } })
    await writeAuditLog({ actorId: admin.id, action: 'user.role_changed', targetType: 'User', targetId: target.id, meta: { role: body.role } })
    return NextResponse.json({ user: { ...updated, passwordHash: undefined } })
  }

  return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
}
