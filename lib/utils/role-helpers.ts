// Utility functions for role-based access control

import { RoleName, ROLE_LEVELS, PERMISSIONS } from '@/lib/types/roles'

/**
 * Check if a user has a specific role
 */
export function hasRole(userRole: RoleName | undefined, requiredRole: RoleName): boolean {
  if (!userRole) return false
  return userRole === requiredRole
}

/**
 * Check if user is an admin
 */
export function isAdmin(userRole: RoleName | undefined): boolean {
  return hasRole(userRole, 'admin')
}

/**
 * Check if user is a manager or higher
 */
export function isManagerOrAbove(userRole: RoleName | undefined): boolean {
  if (!userRole) return false
  const userLevel = ROLE_LEVELS[userRole] ?? -1
  return userLevel >= ROLE_LEVELS.manager
}

/**
 * Check if user is a sales person
 */
export function isSalesPerson(userRole: RoleName | undefined): boolean {
  return hasRole(userRole, 'sales')
}

/**
 * Get the display name for a role
 */
export function getRoleDisplayName(role: RoleName): string {
  const roleNames: Record<RoleName, string> = {
    admin: 'Administrator',
    manager: 'Manager',
    sales: 'Sales Person'
  }
  return roleNames[role] || role
}

/**
 * Get the color for a role badge
 */
export function getRoleColor(role: RoleName): string {
  const roleColors: Record<RoleName, string> = {
    admin: 'bg-red-100 text-red-800',
    manager: 'bg-blue-100 text-blue-800',
    sales: 'bg-green-100 text-green-800'
  }
  return roleColors[role] || 'bg-gray-100 text-gray-800'
}

/**
 * Check if user can perform an action based on hierarchy level
 */
export function canPerformAction(
  userLevel: number | undefined,
  requiredLevel: number
): boolean {
  if (userLevel === undefined) return false
  return userLevel >= requiredLevel
}

/**
 * Check multiple role requirements (all must pass)
 */
export function requireAllRoles(
  userRole: RoleName | undefined,
  ...requiredRoles: RoleName[]
): boolean {
  if (!userRole) return false
  return requiredRoles.every(role => role === userRole)
}

/**
 * Check multiple role requirements (at least one must pass)
 */
export function requireAnyRole(
  userRole: RoleName | undefined,
  ...requiredRoles: RoleName[]
): boolean {
  if (!userRole) return false
  return requiredRoles.some(role => role === userRole)
}

// Export permission checks for easy use
export const canCreateUsers = (role: RoleName | undefined) => isAdmin(role)
export const canReadUsers = (role: RoleName | undefined) => isManagerOrAbove(role)
export const canUpdateUsers = (role: RoleName | undefined) => isAdmin(role)
export const canDeleteUsers = (role: RoleName | undefined) => isAdmin(role)

export const canReadAllData = (role: RoleName | undefined) => isManagerOrAbove(role)
export const canWriteAllData = (role: RoleName | undefined) => isManagerOrAbove(role)
export const canDeleteAllData = (role: RoleName | undefined) => isAdmin(role)

export const canReadSettings = (role: RoleName | undefined) => isAdmin(role)
export const canUpdateSettings = (role: RoleName | undefined) => isAdmin(role)

export const canReadReports = (role: RoleName | undefined) => isManagerOrAbove(role)
export const canExportReports = (role: RoleName | undefined) => isManagerOrAbove(role)

