# Migration Examples: Updating Your Code to Use Roles Table

This document shows you **how to update your existing code** to take advantage of the roles table while maintaining backward compatibility.

---

## 🔄 Before vs After

### **Pattern 1: API Route Role Checks**

#### ❌ **BEFORE** (Old Way)
```typescript
// app/api/users/route.ts
export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('user_id', user.id)
    .single()
  
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }
  
  // Continue...
}
```

#### ✅ **AFTER** (New Way - Option A: Minimal Change)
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
  
  // Continue...
}
```

#### ✅ **AFTER** (New Way - Option B: Use View)
```typescript
// app/api/users/route.ts
import { isAdmin } from '@/lib/utils/role-helpers'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  // Use the view to get role details in one query
  const { data: profile } = await supabase
    .from('user_profiles_with_roles')
    .select('role, hierarchy_level, permissions')
    .eq('user_id', user.id)
    .single()
  
  if (!isAdmin(profile?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }
  
  // Now you also have access to permissions!
  // You could check: hasPermission(profile.permissions, ['users', 'read'])
}
```

---

### **Pattern 2: Frontend Component Guards**

#### ❌ **BEFORE**
```typescript
// app/admin/users/page.tsx
export default function UserManagementDashboard() {
  const { user } = useAuth()
  
  if (user?.role !== 'admin') {
    return <div>Admin access required</div>
  }
  
  return <UserList />
}
```

#### ✅ **AFTER**
```typescript
// app/admin/users/page.tsx
import { useAuth } from '@/lib/auth-context'
import { isAdmin } from '@/lib/utils/role-helpers'

export default function UserManagementDashboard() {
  const { user } = useAuth()
  
  if (!isAdmin(user?.role)) {
    return <div>Admin access required</div>
  }
  
  return <UserList />
}
```

---

### **Pattern 3: Conditional Rendering**

#### ❌ **BEFORE**
```typescript
function Dashboard() {
  const { user } = useAuth()
  
  return (
    <div>
      {user?.role === 'admin' && <AdminPanel />}
      {(user?.role === 'admin' || user?.role === 'manager') && <Reports />}
      <RegularContent />
    </div>
  )
}
```

#### ✅ **AFTER**
```typescript
import { useAuth } from '@/lib/auth-context'
import { isAdmin, isManagerOrAbove } from '@/lib/utils/role-helpers'

function Dashboard() {
  const { user } = useAuth()
  
  return (
    <div>
      {isAdmin(user?.role) && <AdminPanel />}
      {isManagerOrAbove(user?.role) && <Reports />}
      <RegularContent />
    </div>
  )
}
```

---

### **Pattern 4: User Creation**

#### ❌ **BEFORE**
```typescript
// app/api/users/invite/route.ts
const { data: authData } = await supabase.auth.admin.createUser({
  email,
  password: tempPassword,
  user_metadata: { full_name: name }
})

await supabase
  .from('user_profiles')
  .insert({
    user_id: authData.user.id,
    email: email,
    name: name,
    role: role  // Just a string
  })
```

#### ✅ **AFTER** (Still Works!)
```typescript
// Your existing code STILL WORKS! The trigger handles role_id
const { data: authData } = await supabase.auth.admin.createUser({
  email,
  password: tempPassword,
  user_metadata: { full_name: name }
})

await supabase
  .from('user_profiles')
  .insert({
    user_id: authData.user.id,
    email: email,
    name: name,
    role: role  // Still works! Trigger sets role_id automatically
  })
```

#### ✅ **AFTER** (Explicit Role ID)
```typescript
// Or you can be explicit if you want:
const { data: roleData } = await supabase
  .from('roles')
  .select('id')
  .eq('name', role)
  .single()

await supabase
  .from('user_profiles')
  .insert({
    user_id: authData.user.id,
    email: email,
    name: name,
    role: role,  // Keep for backward compatibility
    role_id: roleData.id  // Add explicit FK
  })
```

---

### **Pattern 5: Fetching All Users with Roles**

#### ❌ **BEFORE**
```typescript
const { data: users } = await supabase
  .from('user_profiles')
  .select('*')
  .order('created_at', { ascending: false })

// Users only have: id, user_id, email, name, role, etc.
```

#### ✅ **AFTER**
```typescript
// Use the view to get role details too
const { data: users } = await supabase
  .from('user_profiles_with_roles')
  .select('*')
  .order('created_at', { ascending: false })

// Now users have: role_display_name, role_description, permissions, role_color, hierarchy_level
```

---

### **Pattern 6: Permission Checks**

#### ✅ **New Feature** (Using Permissions)
```typescript
import { hasPermission } from '@/lib/types/roles'

// In your component or API
const { user } = useAuth()

// Check specific permission
if (hasPermission(user.permissions, ['users', 'create'])) {
  return <InviteUserButton />
}

// Or use simpler helpers
import { canCreateUsers } from '@/lib/utils/role-helpers'

if (canCreateUsers(user?.role)) {
  return <InviteUserButton />
}
```

---

### **Pattern 7: Role Dropdown**

#### ❌ **BEFORE**
```typescript
<Select>
  <SelectItem value="sales">Sales Person</SelectItem>
  <SelectItem value="manager">Manager</SelectItem>
  <SelectItem value="admin">Administrator</SelectItem>
</Select>
```

#### ✅ **AFTER**
```typescript
// Fetch roles dynamically
const { data: roles } = await supabase
  .from('roles')
  .select('name, display_name, description')
  .eq('is_active', true)
  .order('hierarchy_level', { ascending: true })

<Select>
  {roles?.map(role => (
    <SelectItem key={role.name} value={role.name}>
      <div>
        <div>{role.display_name}</div>
        <div className="text-sm text-gray-500">{role.description}</div>
      </div>
    </SelectItem>
  ))}
</Select>
```

---

### **Pattern 8: Role Display with Badges**

#### ❌ **BEFORE**
```typescript
const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case 'admin': return 'bg-red-100 text-red-800'
    case 'manager': return 'bg-blue-100 text-blue-800'
    case 'sales': return 'bg-green-100 text-green-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

<Badge className={getRoleBadgeColor(user.role)}>
  {user.role}
</Badge>
```

#### ✅ **AFTER**
```typescript
import { getRoleColor, getRoleDisplayName } from '@/lib/utils/role-helpers'

<Badge className={getRoleColor(user.role)}>
  {getRoleDisplayName(user.role)}
</Badge>
```

---

### **Pattern 9: Adding New Role Checks**

#### ❌ **BEFORE** (Hard to extend)
```typescript
// Every time you need a new check, you write:
if (user?.role === 'admin' || user?.role === 'manager') {
  // Do something
}
```

#### ✅ **AFTER** (Easy to extend)
```typescript
// Already has helpers for common patterns:
if (isManagerOrAbove(user?.role)) {
  // Do something
}

// Or create custom ones in role-helpers.ts:
export const canAccessFinancials = (role: RoleName | undefined) => 
  isManagerOrAbove(role)
```

---

### **Pattern 10: Smart Roles API**

#### ❌ **BEFORE** (Needs update for each new role)
```typescript
// app/api/users/smart-roles/route.ts
if (emailDomain === 'beyondenergyco.com') {
  return 'admin'
} else if (emailDomain === 'manager.beyondenergyco.com') {
  return 'manager'
} else {
  return 'sales'
}
```

#### ✅ **AFTER** (Dynamic from database)
```typescript
// Fetch rules from database instead of hardcoding
const { data: roleRules } = await supabase
  .from('smart_role_rules')  // New table you'd create
  .select('*')

// Or check hierarchy directly
if (requiredLevel >= 2) {
  return 'admin'
} else if (requiredLevel >= 1) {
  return 'manager'
}
```

---

## 🎯 Migration Strategy

### **Phase 1: Add Roles Table (No Breaking Changes)**
1. ✅ Run `supabase-roles-migration.sql`
2. ✅ Existing code continues to work
3. ✅ No deployment changes needed

### **Phase 2: Gradual Updates (Optional)**
1. Import helpers in new features
2. Update existing code as you touch it
3. Use views for richer role data
4. Test thoroughly

### **Phase 3: Full Adoption (Later)**
1. All code uses `role_id` instead of `role`
2. Remove old `role` column
3. Full permission system in use
4. Dynamic role management UI

---

## 💡 Quick Wins

### **Immediate Benefits (No Code Changes)**
- ✅ Role metadata for UI
- ✅ Role hierarchy built in
- ✅ Permission JSONB ready
- ✅ Active/inactive flags

### **Easy Wins (Minimal Changes)**
1. Replace `=== 'admin'` with `isAdmin()` helper
2. Replace `=== 'admin' || === 'manager'` with `isManagerOrAbove()`
3. Use `getRoleDisplayName()` for UI
4. Use `getRoleColor()` for badges

### **Bigger Wins (More Changes)**
1. Use `user_profiles_with_roles` view
2. Implement permission checks
3. Dynamic role dropdowns
4. Role management UI

---

## 🚀 Next Steps

1. **Read** `ROLES_TABLE_GUIDE.md` for full documentation
2. **Review** `lib/utils/role-helpers.ts` for all available functions
3. **Start** with easy wins (helper functions)
4. **Gradually** adopt more features
5. **Share** feedback on what works/doesn't work

---

## ❓ Common Questions

### **Q: Do I have to migrate everything at once?**
**A:** No! The migration maintains backward compatibility. Update code gradually.

### **Q: Will my existing users break?**
**A:** No! The trigger automatically creates `role_id` for existing users.

### **Q: What if I don't want to use the roles table?**
**A:** That's fine! Keep using the simple text-based roles. The table is an enhancement, not a requirement.

### **Q: Can I remove the old `role` column?**
**A:** Only after all code uses `role_id`. Keep it for now.

### **Q: What about performance?**
**A:** The view and helper functions are fast. Indexes are in place for optimal queries.

---

## 📞 Need Help?

- Check examples in `lib/utils/role-helpers.ts`
- Review `ROLES_TABLE_GUIDE.md`
- Look at the migration SQL for database details
- Test in development first

Happy coding! 🎉

