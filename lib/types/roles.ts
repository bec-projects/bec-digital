// Type definitions for roles and permissions

export type RoleName = 'admin' | 'sales' | 'manager'

export interface Role {
  id: string
  name: RoleName
  display_name: string
  description: string
  color: string
  hierarchy_level: number
  is_active: boolean
  permissions: RolePermissions
  created_at: string
  updated_at: string
}

export interface RolePermissions {
  users?: {
    create?: boolean
    read?: boolean
    update?: boolean
    delete?: boolean
  }
  data?: {
    read_all?: boolean
    write_all?: boolean
    delete_all?: boolean
  }
  settings?: {
    read?: boolean
    update?: boolean
  }
  reports?: {
    read?: boolean
    export?: boolean
  }
}

export interface UserProfile {
  id: string
  user_id: string
  email: string
  name: string
  role: RoleName
  role_id: string
  role_display_name?: string
  role_description?: string
  hierarchy_level?: number
  permissions?: RolePermissions
  role_color?: string
  created_at: string
  updated_at: string
}

// Utility functions
export function hasPermission(
  userPermissions: RolePermissions | undefined,
  path: string[]
): boolean {
  if (!userPermissions) return false
  
  let current: any = userPermissions
  
  for (const segment of path) {
    if (current && typeof current === 'object') {
      current = current[segment]
    } else {
      return false
    }
  }
  
  return current === true
}

export function hasMinimumLevel(userLevel: number | undefined, requiredLevel: number): boolean {
  if (userLevel === undefined) return false
  return userLevel >= requiredLevel
}

// Role hierarchy levels
export const ROLE_LEVELS = {
  sales: 0,
  manager: 1,
  admin: 2
} as const

// Permission paths
export const PERMISSIONS = {
  users: {
    create: ['users', 'create'] as const,
    read: ['users', 'read'] as const,
    update: ['users', 'update'] as const,
    delete: ['users', 'delete'] as const,
  },
  data: {
    read_all: ['data', 'read_all'] as const,
    write_all: ['data', 'write_all'] as const,
    delete_all: ['data', 'delete_all'] as const,
  },
  settings: {
    read: ['settings', 'read'] as const,
    update: ['settings', 'update'] as const,
  },
  reports: {
    read: ['reports', 'read'] as const,
    export: ['reports', 'export'] as const,
  },
} as const

