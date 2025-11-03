# Role-Based Access Control with Roles Table

## 📋 Overview

This guide explains the enhanced RBAC system using a dedicated `roles` table in Supabase, providing more flexibility and maintainability than the simple text-based role system.

---

## 🆚 Current vs Enhanced System

### **Current System** (Simple)
```sql
role TEXT NOT NULL CHECK (role IN ('admin', 'sales', 'manager'))
```

**Limitations:**
- Hardcoded in database CHECK constraint
- No permissions metadata
- No role hierarchy
- Hard to add new roles without SQL migration
- No role descriptions or display names

### **Enhanced System** (Roles Table)
```sql
roles table with:
- Display names, descriptions, colors
- Hierarchy levels
- JSONB permissions
- Active/inactive flags
- Easy to add new roles
```

---

## 🗄️ Database Schema

### **Tables:**

1. **`roles`** - The master roles table
2. **`user_profiles`** - Now references `roles` table
3. **`permissions`** (optional) - For granular permission control
4. **`role_permissions`** (optional) - Junction table

### **Views:**
- **`user_profiles_with_roles`** - Simplified queries with role details

---

## 🚀 Migration Steps

### **Step 1: Run the Migration**
```bash
# In your Supabase SQL Editor, run:
supabase-roles-migration.sql
```

This will:
1. ✅ Create `roles` table
2. ✅ Insert 3 default roles
3. ✅ Add `role_id` FK to `user_profiles`
4. ✅ Backfill existing data
5. ✅ Create helper functions
6. ✅ Create view for easy queries
7. ✅ Update triggers

### **Step 2: Update TypeScript Types**
```bash
# Already created:
lib/types/roles.ts
lib/utils/role-helpers.ts
```

### **Step 3: Update API Routes**
Replace hardcoded role checks with helper functions.

---

## 📝 Usage Examples

### **1. TypeScript Helper Functions**

```typescript
import { isAdmin, isManagerOrAbove, getRoleDisplayName } from '@/lib/utils/role-helpers'

// Check if user is admin
if (isAdmin(user.role)) {
  // Show admin features
}

// Check if user is manager or above
if (isManagerOrAbove(user.role)) {
  // Show managerial features
}

// Get display name
const roleName = getRoleDisplayName(user.role) // "Administrator", "Manager", "Sales Person"
```

### **2. API Route Authorization**

**Before:**
```typescript
// ❌ Old way - hardcoded role check
if (profile?.role !== 'admin') {
  return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
}
```

**After:**
```typescript
// ✅ New way - using helper
import { isAdmin } from '@/lib/utils/role-helpers'

if (!isAdmin(profile?.role)) {
  return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
}
```

### **3. Database Queries with Roles**

**Simple Query:**
```typescript
const { data: users } = await supabase
  .from('user_profiles')
  .select('*')
```

**With Role Details (Using View):**
```typescript
const { data: users } = await supabase
  .from('user_profiles_with_roles')
  .select('*')
  
// Now you get: role_display_name, role_description, permissions, etc.
```

**Using Helper Function for Permissions:**
```typescript
// Check permission at database level
const { data } = await supabase.rpc('check_user_permission', {
  p_user_id: userId,
  p_permission_path: ['users', 'create']
})
```

### **4. Frontend Component Guards**

```typescript
import { useAuth } from '@/lib/auth-context'
import { isAdmin, isManagerOrAbove } from '@/lib/utils/role-helpers'

function Dashboard() {
  const { user } = useAuth()
  
  if (!isAdmin(user?.role)) {
    return <AccessDenied />
  }
  
  return <AdminDashboard />
}
```

### **5. Conditional Rendering**

```typescript
import { canCreateUsers, canReadAllData } from '@/lib/utils/role-helpers'

<div>
  {canCreateUsers(user?.role) && (
    <Button onClick={inviteUser}>Invite User</Button>
  )}
  
  {canReadAllData(user?.role) && (
    <DataDashboard />
  )}
</div>
```

---

## 🎯 Permission System

### **JSONB Permissions** (In roles table)

```json
{
  "users": {
    "create": true,
    "read": true,
    "update": true,
    "delete": true
  },
  "data": {
    "read_all": true,
    "write_all": true,
    "delete_all": true
  },
  "settings": {
    "read": true,
    "update": true
  },
  "reports": {
    "read": true,
    "export": true
  }
}
```

### **Check Permissions:**

```typescript
import { hasPermission } from '@/lib/types/roles'

if (hasPermission(user.permissions, ['users', 'create'])) {
  // User can create users
}
```

### **Granular Permissions** (Optional)

Use the `permissions` and `role_permissions` tables for:
- More complex permission structures
- Dynamic permission assignment
- Permission inheritance
- Audit trails

---

## 🆕 Adding New Roles

### **Via SQL:**
```sql
INSERT INTO roles (name, display_name, description, hierarchy_level, permissions)
VALUES (
  'support',
  'Support Staff',
  'Customer support team with limited data access',
  0,
  '{"users": {"create": false, "read": false, "update": false, "delete": false}, "data": {"read_all": false, "write_all": false}}'::jsonb
);
```

### **Via API** (to be implemented):
```typescript
// POST /api/roles
await fetch('/api/roles', {
  method: 'POST',
  body: JSON.stringify({
    name: 'support',
    display_name: 'Support Staff',
    description: 'Customer support team',
    hierarchy_level: 0,
    permissions: { ... }
  })
})
```

---

## 🔄 Backward Compatibility

The old `role` TEXT column is **kept** for backward compatibility. This means:

✅ **Old code still works** without changes  
✅ **Gradual migration** possible  
✅ **Zero downtime** deployment  

### **Migration Path:**

1. **Phase 1:** Add roles table (current state)
2. **Phase 2:** Update all code to use `role_id` instead of `role`
3. **Phase 3:** Remove the old `role` column

---

## 🎨 UI Integration

### **Role Badges:**

```typescript
import { getRoleColor } from '@/lib/utils/role-helpers'

<Badge className={getRoleColor(user.role)}>
  {user.role}
</Badge>
```

### **Role Display Names:**

```typescript
import { getRoleDisplayName } from '@/lib/utils/role-helpers'

<span>{getRoleDisplayName(user.role)}</span>
```

### **Role Selector:**

```typescript
const { data: roles } = await supabase
  .from('roles')
  .select('name, display_name, description')
  .eq('is_active', true)
  .order('hierarchy_level', { ascending: true })

// Use in dropdown
<Select>
  {roles.map(role => (
    <SelectItem key={role.name} value={role.name}>
      {role.display_name}
    </SelectItem>
  ))}
</Select>
```

---

## 🔐 Security Considerations

### **RLS Policies:**

✅ All tables have Row Level Security enabled  
✅ Users can view active roles (for dropdowns)  
✅ Only admins can manage roles  
✅ Permissions checked at both DB and app level  

### **Best Practices:**

1. ✅ Always validate roles on server-side
2. ✅ Use helper functions instead of string comparisons
3. ✅ Check hierarchy levels for "at least" scenarios
4. ✅ Never trust client-side role checks alone
5. ✅ Audit role changes

---

## 📊 Performance

### **Indexes:**
- `roles.name` - Fast role lookup
- `roles.hierarchy_level` - Hierarchy queries
- `user_profiles.role_id` - JOIN performance
- All foreign keys indexed

### **Optimizations:**
- View materialization available if needed
- Cached role lookups in frontend
- RLS policies use indexes efficiently

---

## 🧪 Testing

### **Test Role Checks:**

```typescript
describe('Role helpers', () => {
  it('should identify admin correctly', () => {
    expect(isAdmin('admin')).toBe(true)
    expect(isAdmin('sales')).toBe(false)
  })
  
  it('should check hierarchy correctly', () => {
    expect(isManagerOrAbove('manager')).toBe(true)
    expect(isManagerOrAbove('sales')).toBe(false)
  })
})
```

### **Test Permissions:**

```typescript
describe('Permissions', () => {
  const adminPermissions = {
    users: { create: true, read: true, update: true, delete: true },
    data: { read_all: true, write_all: true }
  }
  
  it('should grant admin permission', () => {
    expect(hasPermission(adminPermissions, ['users', 'create'])).toBe(true)
  })
})
```

---

## 🐛 Troubleshooting

### **Issue: "Role not found"**
- Check if role exists in `roles` table
- Verify `role_id` FK is set correctly
- Use the `get_role_id()` function

### **Issue: "Permission denied"**
- Check RLS policies
- Verify `hierarchy_level` is correct
- Check `is_active` flag on role

### **Issue: "Old role column conflicts"**
- Use `role_id` in queries
- Remove `role` column when ready
- Keep CHECK constraint until migration complete

---

## 📚 Further Reading

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [RBAC Best Practices](https://auth0.com/blog/what-is-and-how-does-role-based-access-control-rbac-work/)
- [PostgreSQL JSONB Guide](https://www.postgresql.org/docs/current/datatype-json.html)

---

## ✅ Checklist

- [x] Create migration SQL
- [x] Add TypeScript types
- [x] Create helper utilities
- [ ] Update API routes
- [ ] Update frontend components
- [ ] Add role management UI
- [ ] Write tests
- [ ] Update documentation
- [ ] Deploy to production
- [ ] Monitor performance

---

## 🎉 Benefits Achieved

✅ **Scalable** - Easy to add new roles  
✅ **Flexible** - JSONB permissions adapt to needs  
✅ **Maintainable** - Centralized role logic  
✅ **Secure** - RLS + app-level checks  
✅ **Fast** - Proper indexing  
✅ **Clear** - Display names and descriptions  
✅ **Hierarchical** - Level-based access  

---

Need help? Check the code examples in `lib/utils/role-helpers.ts`!

