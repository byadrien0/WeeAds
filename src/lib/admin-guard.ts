import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isStaff, isAdmin } from '@/lib/rbac'
import type { Role } from '@prisma/client'

export async function requireStaffApi(): Promise<{ id: string; role: Role } | { error: string; status: number }> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { error: 'Non authentifié', status: 401 }
  if (!isStaff(session.user.role as Role)) return { error: 'Accès refusé', status: 403 }
  return { id: session.user.id, role: session.user.role as Role }
}

export async function requireAdminApi(): Promise<{ id: string; role: Role } | { error: string; status: number }> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { error: 'Non authentifié', status: 401 }
  if (!isAdmin(session.user.role as Role)) return { error: 'Accès refusé', status: 403 }
  return { id: session.user.id, role: session.user.role as Role }
}
