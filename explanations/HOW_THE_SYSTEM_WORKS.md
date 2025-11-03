# How Your Authentication & Authorization System Works 🔐

## 📊 Database Tables Overview

Your system uses **5 core tables** working together to manage users, roles, and permissions:

```
┌─────────────────┐
│ auth.users      │ ← Supabase built-in authentication table
└────────┬────────┘
         │ (triggers)
         ▼
┌─────────────────┐       ┌──────────────┐
│ user_profiles   │──────▶│ roles        │
│ (has role_id)   │       │ (parent)     │
└─────────────────┘       └──────┬───────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                          ▼
         ┌──────────────────────┐  ┌──────────────────────┐
         │ permissions          │  │ role_permissions     │
         │ (granular perms)     │◀─┤ (junction table)     │
         └──────────────────────┘  └──────────────────────┘
```

## 🗂️ Table Deep Dive

### 1️⃣ **auth.users** (Supabase Built-in)
**Purpose:** Stores user authentication data

**Key Columns:**
- `id` - UUID (primary key)
- `email` - User's email
- `encrypted_password` - Hashed password
- `email_confirmed_at` - When email was verified
- `user_metadata` - JSON with full_name, etc.

**How it's used:**
- Managed by Supabase Auth
- Created when user signs up
- Triggered by `handle_new_user()` function to create profile

---

### 2️⃣ **user_profiles** (Your Custom Table)
**Purpose:** Stores user profile information and role assignment

**Columns:**
```sql
id               UUID PRIMARY KEY
user_id          UUID → auth.users(id) [FK + CASCADE]
email            TEXT
name             TEXT
role             TEXT ('admin', 'sales', 'manager')
role_id          UUID → roles(id) [FK]
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

**Important Notes:**
- **Dual role storage:** Both `role` (text) AND `role_id` (UUID) exist for backward compatibility
- **Created automatically:** Trigger `on_auth_user_created` runs `handle_new_user()` on user signup
- **RLS enabled:** Row-level security policies control access

**How it's used:**
```typescript
// Your code currently queries by role (text)
const { data } = await supabase
  .from('user_profiles')
  .select('role')
  .eq('role', 'admin')  // ✅ Works with text column
```

---

### 3️⃣ **roles** (Role Definitions)
**Purpose:** Defines the three roles with their permissions

**Columns:**
```sql
id               UUID PRIMARY KEY
name             TEXT UNIQUE ('admin', 'sales', 'manager')
display_name     TEXT
description      TEXT
color            TEXT
hierarchy_level  INTEGER (0=sales, 1=manager, 2=admin)
is_active        BOOLEAN
permissions      JSONB  ← Full permission structure
created_at       TIMESTAMP
updated_at       TIMESTAMP
```

**Pre-populated Data:**
```json
[
  {
    "name": "admin",
    "display_name": "Administrator",
    "hierarchy_level": 2,
    "permissions": {
      "users": {"create": true, "read": true, "update": true, "delete": true},
      "data": {"read_all": true, "write_all": true, "delete_all": true},
      "settings": {"read": true, "update": true},
      "reports": {"read": true, "export": true}
    }
  },
  {
    "name": "manager",
    "display_name": "Manager",
    "hierarchy_level": 1,
    "permissions": {
      "users": {"create": false, "read": true, "update": false, "delete": false},
      "data": {"read_all": true, "write_all": true, "delete_all": false}
    }
  },
  {
    "name": "sales",
    "display_name": "Sales Person",
    "hierarchy_level": 0,
    "permissions": {
      "users": {"create": false, "read": false, "update": false, "delete": false},
      "data": {"read_all": false, "write_all": false, "delete_all": false}
    }
  }
]
```

---

### 4️⃣ **permissions** (Granular Permissions)
**Purpose:** Defines individual permissions that can be assigned

**Columns:**
```sql
id            UUID PRIMARY KEY
name          TEXT UNIQUE
display_name  TEXT
description   TEXT
category      TEXT  ← Groups permissions (e.g., 'users', 'data')
created_at    TIMESTAMP
```

**Why it exists:**
- Provides granular permission control beyond role JSONB
- Can create custom permissions like "edit_own_quote" or "view_team_dashboard"
- **Currently unused** but ready for future expansion

---

### 5️⃣ **role_permissions** (Junction Table)
**Purpose:** Links roles to individual permissions

**Columns:**
```sql
id             UUID PRIMARY KEY
role_id        UUID → roles(id) [FK + CASCADE]
permission_id  UUID → permissions(id) [FK + CASCADE]
granted        BOOLEAN (default: true)
```

**How it works:**
- Creates many-to-many relationship between roles and permissions
- `granted = true` means role HAS that permission
- `granted = false` means role was EXPLICITLY DENIED that permission
- **Currently unused** - permissions stored in roles.permissions JSONB instead

---

### 6️⃣ **user_profiles_with_roles** (View)
**Purpose:** Convenient view joining user_profiles + roles

**What it does:**
```sql
SELECT 
  up.id,
  up.user_id,
  up.email,
  up.name,
  up.role,                    -- Text role
  up.role_id,                 -- UUID role ID
  r.display_name as role_display_name,
  r.description as role_description,
  r.hierarchy_level,
  r.permissions,              -- Full permissions JSONB
  r.color as role_color,
  up.created_at,
  up.updated_at
FROM user_profiles up
LEFT JOIN roles r ON up.role_id = r.id
```

**Benefits:**
- Single query gets all role details
- Used in frontend to display role info
- Avoids multiple joins in application code

---

## 🔄 User Creation Flow

### **Scenario 1: Admin Creates User Directly**

```
1. Admin calls POST /api/users
   ├─ Input: { email, password, name, role }
   └─ Checks: Admin logged in?

2. Backend: supabase.auth.admin.createUser()
   └─ Creates row in auth.users table
   
3. Trigger: on_auth_user_created fires
   └─ Runs handle_new_user() function
   
4. handle_new_user() executes:
   ├─ Reads email pattern → assigns smart role
   ├─ Gets role_id from roles table
   └─ Inserts into user_profiles:
       {
         user_id: <auth_user.id>,
         email: <email>,
         name: <name>,
         role: 'admin',        ← Text
         role_id: <uuid>       ← Foreign key
       }

5. Backend updates profile:
   ├─ Overrides role assignment if admin specified
   └─ Returns user to frontend
```

**Code Example:**
```typescript:app/api/users/route.ts
// Line 84-89: Create auth user
const { data: authData } = await supabase.auth.admin.createUser({
  email, password,
  user_metadata: { full_name: name },
  email_confirm: true
})

// Line 97-108: Update profile
await supabase
  .from('user_profiles')
  .update({ name, role })  // Sets role text
  .eq('user_id', authData.user.id)
// role_id auto-set by trigger
```

---

### **Scenario 2: Admin Invites User**

```
1. Admin calls POST /api/users/invite
   ├─ Input: { email, name, role }
   └─ NO password provided

2. Backend: Generate temp password
   └─ Random secure string

3. Backend: supabase.auth.admin.createUser()
   ├─ email_confirm: false  ← User must set password
   └─ user_metadata: { invitation_status: 'pending' }

4. Trigger: on_auth_user_created fires
   └─ Creates profile with smart role

5. Backend: Create invitation link
   ├─ supabase.auth.admin.generateLink()
   └─ Link: /auth/setup-password?token=...

6. Backend: Returns invitation link
   └─ TODO: Send email with link

7. User clicks link:
   ├─ Lands on /auth/setup-password
   ├─ Enters new password
   └─ Account activated
```

---

### **Scenario 3: User Self-Signup**

```
1. User signs up via signup form
   └─ POST to Supabase Auth

2. Trigger: on_auth_user_created fires
   └─ handle_new_user() executes

3. Smart role assignment logic:
   IF email LIKE '%@beyondenergyco.com'
   → role = 'admin'
   
   ELSE IF email LIKE '%manager@%'
   → role = 'manager'
   
   ELSE
   → role = 'sales'  (default)
   
4. Profile created in user_profiles
   └─ Both role and role_id populated

5. User receives confirmation email
   └─ Must confirm before accessing
```

---

## 🔐 Permission Checking System

### **How Permissions Flow:**

```
user_profiles_with_roles view
         │
         ├─ role_id → roles
         │           ├─ hierarchy_level
         │           └─ permissions (JSONB)
         │
         └─ Used by frontend/backend
```

### **Checking Permissions:**

**Backend (API Routes):**
```typescript
// 1. Get user's role
const { data: profile } = await supabase
  .from('user_profiles')
  .select('role')
  .eq('user_id', user.id)
  .single()

// 2. Check role
if (profile?.role !== 'admin') {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}
```

**Frontend (React):**
```typescript
const { user } = useAuth()

// Check role
if (user?.role === 'admin') {
  // Show admin features
}

// Check hierarchy
import { isManagerOrAbove } from '@/lib/utils/role-helpers'
if (isManagerOrAbove(user?.role)) {
  // Show manager+ features
}
```

---

## 🚨 Important Security Considerations

### **Table Access Control:**

**`user_profiles` RLS Policies:**
```sql
-- Users can view own profile
FOR SELECT USING (auth.uid() = user_id)

-- Users can update own profile
FOR UPDATE USING (auth.uid() = user_id)

-- Only admins can insert profiles
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
)
```

**⚠️ ISSUE: No RLS on permissions/role_permissions tables!**

Your permissions and role_permissions tables have:
```sql
CREATE POLICY "Anyone can view permissions" ON permissions
  FOR SELECT USING (true);  ← ⚠️ PUBLIC READ ACCESS
```

**This means:**
- ❌ Anyone can read all permissions
- ❌ Anyone can query role_permissions junction table
- ✅ Safe for now (read-only, no PII)
- ⚠️ Should restrict to authenticated users only

**Recommended fix:**
```sql
DROP POLICY "Anyone can view permissions" ON permissions;
CREATE POLICY "Authenticated can view permissions" ON permissions
  FOR SELECT USING (auth.role() = 'authenticated');
```

---

## 📈 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ USER ADDITION PROCESS                                       │
└─────────────────────────────────────────────────────────────┘

Admin/User Action
        │
        ▼
POST /api/users (Direct)        POST /api/users/invite        User Signup
        │                               │                           │
        ├─────────┬─────────────────────┴──────────────────────────┤
                  ▼
        supabase.auth.admin.createUser()
                  │
                  ▼
        auth.users (new row inserted)
                  │
                  ▼ (triggered)
        on_auth_user_created trigger
                  │
                  ▼
        handle_new_user() function
                  │
                  ├─ Extracts email, name from metadata
                  ├─ Smart role assignment by email pattern
                  ├─ Looks up role_id from roles table
                  └─ Inserts into user_profiles
                          │
                          ▼
                  user_profiles (new row)
                    ├─ role: TEXT (admin/sales/manager)
                    ├─ role_id: UUID → roles.id
                    └─ Denormalized for performance
                          │
                          ▼
                  user_profiles_with_roles view
                    └─ JOINs roles table for full details
                          │
                          ▼
                   Frontend receives user data
                          │
                          ▼
                   React app shows user with role badge
```

---

## 🔍 Key Design Decisions

### **Why Dual Role Storage?**
```sql
role     TEXT  ──┐
role_id  UUID  ──┘── Both exist!
```
**Reasons:**
1. **Backward compatibility** - Existing code uses `role` text
2. **Performance** - Text comparison faster than JOIN
3. **Future-proof** - `role_id` enables future multi-role support

### **Why JSONB Permissions?**
```sql
permissions JSONB DEFAULT '{}'
```
**Benefits:**
- Fast permission lookups
- Flexible structure
- Can store nested permissions
- Easy to query with Postgres JSONB operators

**Alternative (not used yet):**
- Use `role_permissions` junction table
- More normalized approach
- Better for complex permission matrices

### **Why Triggers?**
**Automatic profile creation** ensures:
- No orphaned auth.users
- Consistent data
- Smart role assignment
- Centralized logic

---

## 🎯 Summary

**Your system uses:**
1. **auth.users** - Supabase-managed authentication
2. **user_profiles** - Profile + role assignment
3. **roles** - Role definitions with permissions
4. **permissions** - Granular permissions (ready for use)
5. **role_permissions** - Junction table (ready for use)
6. **user_profiles_with_roles** - Convenient view

**User flow:**
1. User created in auth.users
2. Trigger creates profile with smart role
3. Permissions checked from roles.permissions JSONB
4. Frontend displays role-aware UI

**Security:**
- ✅ RLS enabled on user_profiles and roles
- ⚠️ Permissions tables need authentication check
- ✅ Backend enforces role checks
- ✅ CASCADE deletes prevent orphaned data

