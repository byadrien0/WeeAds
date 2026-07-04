import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  return prisma.user.findUnique({
    where: { id: session.user.id },
    include: { wallet: true },
  })
}

export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect('/connexion')
  if (user.banned) redirect('/connexion?error=banned')
  return user
}

export async function requireStaff() {
  const user = await requireUser()
  const staffRoles = ['SUPPORT', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']
  if (!staffRoles.includes(user.role)) redirect('/dashboard')
  // La 2FA est obligatoire pour tout le staff : le panel manipule l'argent
  // et les données des utilisateurs.
  if (!user.totpEnabled) redirect('/dashboard/parametres?staff2fa=requis')
  return user
}
