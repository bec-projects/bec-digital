# How the Roles & Permissions System Works 📚

## Overview

Your codebase now has a **TypeScript-first** role-based access control system that can work with or without the database roles table.

---

## 📖 Step-by-Step Explanation

### **Part 1: Type Definitions** (`lib/types/roles.ts`)

#### **Step 1: Define the Role Types**
```typescript
export type RoleName = 'admin' | 'sales' | 'manager'
```
**What this does:**
- Creates a TypeScript type for the 3 allowed roles
- Prevents typos: `'administrator'` won't work, `'admin'` will
- Provides autocomplete in your IDE

**Example:**
```typescript
const userRole: RoleName = 'admin'  // ✅ Valid
const badRole: RoleName = 'superuser'  // ❌ TypeScript error
```

---

#### **Step 2: Define the Role Structure**
```typescript
export interface Role {
  id: string                    // UUID from database
  name: RoleName                // 'admin', 'sales', or 'manager'
  display_name: string          // 'Administrator', 'Sales Person', etc.
  description: string           // Full description
  color: string                 // '#FF0000' for badge colors
  hierarchy_level: number       // 0=sales, 1=manager, 2=admin
  is_active: boolean            // Can disable roles
  permissions: RolePermissions  // JSON permissions structure
  created_at: string
  updated_at: string
}
```
**What this does:**
- Defines the shape of a role object from the database
- Contains metadata (display name, color, description)
- Contains permissions structure
- Has hierarchy levels for "at least X" checks

---

#### **Step 3: Define Permissions Structure**
```typescript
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
```
**What this does:**
- Defines a nested permission structure
- Each category has specific actions
- All fields are optional (only truthy ones grant access)
- Maps to the JSONB in the database

**Example in Database:**
```json
{
  "users": {"create": true, "read": true, "update": true, "delete": true},
  "data": {"read_all": true, "write_all": true, "delete_all": true},
  "settings": {"read": true, "update": true},
  "reports": {"read": true, "export": true}
}
```

---

#### **Step 4: Define User Profile with Role Data**
```typescript
export interface UserProfile {
  id: string
  user_id: string
  email: string
  name: string
  role: RoleName                          // Original role text
  role_id: string                         // FK to roles table
  role_display_name?: string              // 'Administrator'
  role_description?: string               // Full description
  hierarchy_level?: number                // 0, 1, or 2
  permissions?: RolePermissions           // JSON permissions
  role_color?: string                     // Badge color
  created_at: string
  updated_at: string
}
```
**What this does:**
- Represents a user with their role information
- Includes both old `role` (for compatibility) and new `role_id`
- Has optional fields from the joined roles table
- Can be used in views like `user_profiles_with_roles`

---

#### **Step 5: Permission Checking Function**
```typescript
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
```
**What this does:**
- Takes a permissions object and a path array
- Navigates through nested JSON structure
- Returns `true` only if the final value is explicitly `true`

**Example Usage:**
```typescript
const adminPerms = {
  users: { create: true },
  data: { read_all: true }
}

hasPermission(adminPerms, ['users', 'create'])  // true
hasPermission(adminPerms, ['users', 'delete'])  // false (undefined)
hasPermission(adminPerms, ['data', 'read_all']) // true
```

---

#### **Step 6: Hierarchy Checking Function**
```typescript
export function hasMinimumLevel(
  userLevel: number | undefined, 
  requiredLevel: number
): boolean {
  if (userLevel === undefined) return false
  return userLevel >= requiredLevel
}
```
**What this does:**
- Checks if user's hierarchy level meets minimum requirement
- Sales (0) < Manager (1) < Admin (2)
- Useful for "is at least manager?" checks

**Example:**
```typescript
hasMinimumLevel(2, 1)  // true (admin >= manager)
hasMinimumLevel(1, 1)  // true (manager >= manager)
hasMinimumLevel(0, 1)  // false (sales < manager)
```

---

#### **Step 7: Define Role Hierarchy Constants**
```typescript
export const ROLE_LEVELS = {
  sales: 0,
  manager: 1,
  admin: 2
} as const
```
**What this does:**
- Maps role names to their hierarchy levels
- Used for level comparisons
- Prevents magic numbers in code

**Example:**
```typescript
const userLevel = ROLE_LEVELS[user.role]  // 0, 1, or 2
if (userLevel >= ROLE_LEVELS.manager) {
  // Show manager features
}
```

---

#### **Step 8: Define Permission Path Constants**
```typescript
export const PERMISSIONS = {
  users: {
    create: ['users', 'create'] as const,
    read: ['users', 'read'] as const,
    update: ['users', 'update'] as const,
    delete: ['users', 'delete'] as const,
  },
  // ... more categories
} as const
```
**What this does:**
- Pre-defined permission paths
- Prevents typos and provides autocomplete
- Makes permission checks consistent

**Example:**
```typescript
// Instead of typing paths manually:
hasPermission(perms, ['users', 'create'])  // ❌ Easy to typo

// Use constants:
hasPermission(perms, PERMISSIONS.users.create)  // ✅ Safe
```

---

## 🔄 How It All Works Together

### **Flow 1: Simple Role Check**

```typescript
import { isAdmin, isManagerOrAbove } from '@/lib/utils/role-helpers'

// In your component
const { user } = useAuth()

if (isAdmin(user?.role)) {
  // User is admin, show admin features
}

if (isManagerOrAbove(user?.role)) {
  // User is manager or admin, show manager features
}
```

**What happens:**
1. User logs in, role stored in context
2. Helper checks role name
3. Returns true/false
4. Component conditionally renders

---

### **Flow 2: Permission-Based Check**

```typescript
import { hasPermission } from '@/lib/types/roles'

// In your component
const { user } = useAuth()

if (hasPermission(user.permissions, PERMISSIONS.users.create)) {
  return <InviteUserButton />
}
```

**What happens:**
1. User logs in, permissions stored from database
2. `hasPermission` navigates JSON path
3. Checks if final value is true
4. Returns true/false
5. Component conditionally renders

---

### **Flow 3: Database Query with View**

```typescript
const { data: users } = await supabase
  .from('user_profiles_with_roles')
  .select('*')
```

**What happens:**
1. Query the view (not the table)
2. View joins `user_profiles` + `roles`
3. Returns enriched data with role details
4. TypeScript recognizes `UserProfile` shape
5. All role data available (display name, permissions, etc.)

---

### **Flow 4: Database Permission Check**

```typescript
const { data } = await supabase.rpc('check_user_permission', {
  p_user_id: userId,
  p_permission_path: ['users', 'create']
})
// Returns: true or false
```

**What happens:**
1. Call database function
2. Function gets user's role from profiles
3. Function gets permissions from roles table
4. Function navigates JSON path
5. Returns boolean result
6. All done at database level (faster, more secure)

---

## 🎯 Common Use Cases

### **Use Case 1: Page Access Guard**

```typescript
// app/admin/users/page.tsx
import { isAdmin } from '@/lib/utils/role-helpers'

export default function UserManagement() {
  const { user } = useAuth()
  
  if (!isAdmin(user?.role)) {
    return <AccessDenied />
  }
  
  return <UserManagementDashboard />
}
```

---

### **Use Case 2: Conditional Button**

```typescript
// components/user-invite.tsx
import { canCreateUsers } from '@/lib/utils/role-helpers'

export function InviteButton() {
  const { user } = useAuth()
  
  if (!canCreateUsers(user?.role)) {
    return null  // Don't show button
  }
  
  return <Button onClick={inviteUser}>Invite User</Button>
}
```

---

### **Use Case 3: Data Filtering**

```typescript
// lib/data/data-service.ts
export const getCustomers = async (userId?: string, userRole?: UserRole) => {
  let customers = allCustomers
  
  // Sales people only see their assigned customers
  if (userRole === 'sales' && userId) {
    const assignments = userAssignments[userId]
    customers = customers.filter(c => 
      assignments.customers.includes(c.id)
    )
  }
  // Manager/Admin see all
  return customers
}
```

---

### **Use Case 4: API Route Authorization**

```typescript
// app/api/users/route.ts
import { isAdmin } from '@/lib/utils/role-helpers'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('user_id', user.id)
    .single()
  
  if (!isAdmin(profile?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }
  
  // Continue with admin-only logic
}
```

---

## 🔗 How It Connects to Database

### **Without Roles Table (Current Setup)**
```
User → auth.users
       ↓
Profile → user_profiles {role: TEXT}
       ↓
TypeScript helpers check role name
```

### **With Roles Table (After Migration)**
```
User → auth.users
       ↓
Profile → user_profiles {role: TEXT, role_id: UUID}
       ↓              ↓
       ↓       Roles → roles {name, permissions, ...}
       ↓              ↓
       ↓        View: user_profiles_with_roles
       ↓              ↓
TypeScript types + helpers check
```

---

## 🎨 UI Examples

### **Display Role Badge**
```typescript
import { getRoleDisplayName, getRoleColor } from '@/lib/utils/role-helpers'

<Badge className={getRoleColor(user.role)}>
  {getRoleDisplayName(user.role)}
</Badge>
```

**Output:**
- Sales: Green badge "Sales Person"
- Manager: Blue badge "Manager"
- Admin: Red badge "Administrator"

---

### **Role Dropdown**
```typescript
const { data: roles } = await supabase
  .from('roles')
  .select('name, display_name')
  .eq('is_active', true)

<Select>
  {roles.map(role => (
    <SelectItem value={role.name}>
      {role.display_name}
    </SelectItem>
  ))}
</Select>
```

**Output:**
- "Administrator"
- "Manager"
- "Sales Person"

---

## 🔐 Security Layers

### **Layer 1: TypeScript (Compile-time)**
- Prevents invalid roles
- Autocomplete catches typos
- Type safety

### **Layer 2: Helper Functions (Runtime)**
- Consistent checks
- Easy to change logic
- Readable code

### **Layer 3: Database (Server-side)**
- RLS policies
- Foreign key constraints
- Permission checks at DB level

### **Layer 4: API Routes (Server-side)**
- Always verify on server
- Never trust client
- Return 403 if unauthorized

---

## 📊 Data Flow Diagram

```
┌─────────────────┐
│   User Login    │
└────────┬────────┘
         ↓
┌─────────────────────────────┐
│  Supabase Auth + Profile    │
│  user_profiles {role, ...}  │
└────────┬───────────┬────────┘
         ↓           ↓
┌────────────────┐   │
│ Auth Context   │   │
│ user.role      │   │
└────────┬───────┘   │
         ↓            ↓
┌─────────────────────────────┐
│  Helper Functions Check     │
│  isAdmin()? isManager()?    │
└────────┬────────────────────┘
         ↓
┌─────────────────────────────┐
│  Component Conditionally    │
│  Renders Based on Role      │
└─────────────────────────────┘

         OR (with roles table)

         ↓            ↓
┌────────────────┐   ↓
│ Roles Table    │   ↓
│ {permissions}  │   ↓
└────────┬───────┘   ↓
         ↓            ↓
┌───────────────────────────┐
│ View: user_profiles +     │
│ roles (joined)            │
└────────┬──────────────────┘
         ↓
┌───────────────────────────┐
│ Full Data: role + perms   │
└───────────────────────────┘
```

---

## 🎯 Summary

**The system provides:**

1. ✅ **Type Safety** - TypeScript prevents errors
2. ✅ **Consistency** - Same checks everywhere
3. ✅ **Flexibility** - Works with/without roles table
4. ✅ **Scalability** - Easy to add roles/permissions
5. ✅ **Security** - Multiple layers of protection
6. ✅ **Maintainability** - Helper functions centralize logic
7. ✅ **Usability** - Simple, readable code

**All the complexity is hidden behind simple functions!**

```typescript
// Instead of:
if (user?.role === 'admin' || user?.role === 'manager') { }

// Just write:
if (isManagerOrAbove(user?.role)) { }
```

**That's it!** 🎉

