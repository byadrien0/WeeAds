import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isStaff, isAdmin } from '@/lib/rbac'
import type { Role } from '@prisma/client'

/**
 * Gardes des routes API admin. La 2FA est obligatoire pour tout le staff :
 * le panel manipule l'argent et les données des utilisateurs.
 */

async function requireTotp(userId: string): Promise<{ error: string; status: number } | null> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { totpEnabled: true } })
  if (!user?.totpEnabled) {
    return { error: 'Double authentification requise pour le staff — active-la dans Paramètres.', status: 403 }
  }
  return null
}

export async function requireStaffApi(): Promise<{ id: string; role: Role } | { error: string; status: number }> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { error: 'Non authentifié', status: 401 }
  if (!isStaff(session.user.role as Role)) return { error: 'Accès refusé', status: 403 }
  const totpError = await requireTotp(session.user.id)
  if (totpError) return totpError
  return { id: session.user.id, role: session.user.role as Role }
}

export async function requireAdminApi(): Promise<{ id: string; role: Role } | { error: string; status: number }> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { error: 'Non authentifié', status: 401 }
  if (!isAdmin(session.user.role as Role)) return { error: 'Accès refusé', status: 403 }
  const totpError = await requireTotp(session.user.id)
  if (totpError) return totpError
  return { id: session.user.id, role: session.user.role as Role }
}
