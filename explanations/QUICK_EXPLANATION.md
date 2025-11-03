# Quick Explanation: How Your Tables Work Together 🎯

## The Big Picture

Your authentication system has **5 core tables** working together:

```
1. auth.users          → Authentication (built by Supabase)
2. user_profiles       → User data + role assignment
3. roles               → Role definitions with permissions
4. permissions         → Individual permissions (for future use)
5. role_permissions    → Links roles ↔ permissions (for future use)
```

---

## How User Addition Works (Step by Step)

### **Step 1: User is Created**
```typescript
// Admin calls: POST /api/users
const { email, password, name, role } = await request.json()
```

### **Step 2: Auth User Created**
```typescript
await supabase.auth.admin.createUser({
  email, password,
  user_metadata: { full_name: name },
  email_confirm: true
})
```
**Result:** Row inserted into `auth.users` table

### **Step 3: Trigger Fires Automatically**
```sql
-- Trigger: on_auth_user_created
-- Runs: handle_new_user() function
```
**What it does:**
- Looks at email pattern
- Assigns smart role (admin/manager/sales)
- Gets role_id from roles table
- Inserts into user_profiles

### **Step 4: Profile Created**
```sql
INSERT INTO user_profiles (user_id, email, name, role, role_id)
VALUES (auth_user.id, email, name, 'admin', role_uuid)
```
**Result:** Row inserted into `user_profiles`

### **Step 5: Backend Updates**
```typescript
// If admin specified different role
await supabase
  .from('user_profiles')
  .update({ role, name })
  .eq('user_id', user.id)
```

---

## How the Tables Relate

### **user_profiles → roles**
```sql
role_id UUID → roles(id)
```
- Every user has a `role` (text) AND `role_id` (UUID)
- `role_id` points to the `roles` table
- `role` is kept for backward compatibility

### **roles Table**
```sql
roles {
  id, name, display_name, hierarchy_level, permissions (JSONB)
}

Examples:
- { name: 'admin', hierarchy_level: 2, permissions: {...} }
- { name: 'manager', hierarchy_level: 1, permissions: {...} }
- { name: 'sales', hierarchy_level: 0, permissions: {...} }
```

### **permissions + role_permissions**
**Purpose:** For granular permission control (not used yet)

```sql
-- Individual permissions
permissions { id, name, display_name, category }

-- Links roles ↔ permissions
role_permissions { role_id, permission_id, granted }
```

**Currently:** Permissions are stored in `roles.permissions` JSONB  
**Future:** Can switch to junction table for finer control

---

## The View: user_profiles_with_roles

**What it is:**
```sql
CREATE VIEW user_profiles_with_roles AS
SELECT 
  up.*,
  up.role_id,
  r.display_name,
  r.hierarchy_level,
  r.permissions,
  r.color
FROM user_profiles up
LEFT JOIN roles r ON up.role_id = r.id
```

**Why it exists:**
- Single query gets all role details
- No need to JOIN in application code
- Used in frontend to display role info

**Access:** Granted to all authenticated users

---

## Security: Row Level Security (RLS)

### **user_profiles: Protected**
```sql
✅ Users can view own profile
✅ Users can update own profile
✅ Only admins can insert profiles
✅ Only admins can delete profiles
```

### **roles: Protected**
```sql
✅ Anyone can view active roles
✅ Only admins can modify roles
```

### **permissions: Protected** (Updated!)
```sql
✅ Only authenticated users can view
❌ No public access
```

### **Views: Inherited Security**
- Views inherit RLS from underlying tables
- user_profiles_with_roles is automatically secure

---

## Three Ways Users Get Added

### **1. Direct Creation** (POST /api/users)
```
Admin provides: email, password, name, role
→ User created immediately
→ Email already confirmed
→ Can login right away
```

### **2. Invitation** (POST /api/users/invite)
```
Admin provides: email, name, role (NO password)
→ User created in "pending" status
→ Invitation link sent
→ User sets own password
→ Account activated
```

### **3. Self-Signup**
```
User signs up via form
→ Smart role assignment by email pattern
→ Email confirmation required
→ Account activated
```

---

## Smart Role Assignment

The trigger automatically assigns roles based on email patterns:

```sql
IF email LIKE '%@beyondenergyco.com'
   OR email LIKE '%admin@%' 
   OR email LIKE '%owner@%'
  → role = 'admin'

ELSE IF email LIKE '%manager@%'
   OR email LIKE '%supervisor@%'
  → role = 'manager'

ELSE
  → role = 'sales' (default)
```

**Admin can override** by specifying a different role in the API call.

---

## Permission Checking Flow

### **In Backend API:**
```typescript
// 1. Get user's profile
const { data: profile } = await supabase
  .from('user_profiles')
  .select('role')
  .eq('user_id', user.id)
  .single()

// 2. Check permission
if (profile?.role !== 'admin') {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}
```

### **In Frontend:**
```typescript
// Get user from context
const { user } = useAuth()

// Check role
if (user?.role === 'admin') {
  // Show admin UI
}

// Or use helpers
import { isManagerOrAbove } from '@/lib/utils/role-helpers'
if (isManagerOrAbove(user?.role)) {
  // Show manager UI
}
```

### **Using Hierarchy:**
```typescript
// Instead of checking exact role
if (user.role === 'admin' || user.role === 'manager') { }

// Use hierarchy level
if (user.hierarchy_level >= 1) { }  // Manager or above
```

---

## Why Two Role Columns?

Your table has both:

```sql
role     TEXT  -- 'admin', 'sales', 'manager'
role_id  UUID  -- Points to roles table
```

**Reasons:**
1. **Backward compatibility** - Existing code uses text
2. **Performance** - Text comparison is faster
3. **Future flexibility** - UUID enables multi-role support later

---

## Data Flow Summary

```
Admin Action
    ↓
POST /api/users or /api/users/invite
    ↓
supabase.auth.admin.createUser()
    ↓
auth.users table (new row)
    ↓
on_auth_user_created trigger fires
    ↓
handle_new_user() function
    ├─ Smart role assignment
    ├─ Lookup role_id
    └─ Insert into user_profiles
    ↓
user_profiles table (new row)
    ├─ role: 'admin' (text)
    └─ role_id: UUID → roles.id
    ↓
Backend can override role if needed
    ↓
Frontend queries user_profiles_with_roles
    ├─ Gets all role details
    ├─ Gets permissions JSONB
    └─ Displays role-aware UI
```

---

## Key Takeaways

✅ **Auth table** (auth.users) is managed by Supabase  
✅ **Profile table** (user_profiles) stores role assignment  
✅ **Roles table** defines permissions and hierarchy  
✅ **Permissions tables** ready for future granular control  
✅ **View** simplifies queries  
✅ **Triggers** automate profile creation  
✅ **RLS** secures all tables  
✅ **Dual storage** (text + UUID) for compatibility and flexibility

---

## Need More Detail?

See `HOW_THE_SYSTEM_WORKS.md` for comprehensive explanation.

