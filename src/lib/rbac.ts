import type { Role } from '@prisma/client'

const RANK: Record<Role, number> = {
  USER: 0,
  SUPPORT: 1,
  MODERATOR: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
}

export function hasRole(role: Role | undefined | null, minimum: Role): boolean {
  if (!role) return false
  return RANK[role] >= RANK[minimum]
}

export function isStaff(role: Role | undefined | null): boolean {
  return hasRole(role, 'SUPPORT')
}

export function isAdmin(role: Role | undefined | null): boolean {
  return hasRole(role, 'ADMIN')
}
