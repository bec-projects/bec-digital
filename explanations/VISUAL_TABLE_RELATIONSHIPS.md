# Visual Guide: Table Relationships & Data Flow 🗺️

## 📊 Complete Table Relationship Map

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         DATABASE SCHEMA MAP                              │
└─────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────┐
│                       SUPABASE AUTH LAYER                               │
├────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────┐                          │
│  │  auth.users (Built by Supabase Auth)    │                          │
│  ├─────────────────────────────────────────┤                          │
│  │  id              UUID (PK)              │                          │
│  │  email           TEXT                   │                          │
│  │  encrypted_pwd   TEXT                   │                          │
│  │  email_confirmed TIMESTAMP              │                          │
│  │  user_metadata   JSONB                  │                          │
│  │  created_at      TIMESTAMP              │                          │
│  └─────────────────────────────────────────┘                          │
│                    │                                                  │
│                    │ user_id (FK)                                     │
│                    │ ON DELETE CASCADE                                │
│                    ▼                                                  │
└────────────────────────────────────────────────────────────────────────┘


┌────────────────────────────────────────────────────────────────────────┐
│                    YOUR APPLICATION LAYER                               │
├────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐  │
│  │  user_profiles (Main user profile table)                       │  │
│  ├─────────────────────────────────────────────────────────────────┤  │
│  │  id              UUID (PK)                                     │  │
│  │  user_id         UUID → auth.users(id) [FK + CASCADE]          │  │
│  │  email           TEXT                                          │  │
│  │  name            TEXT                                          │  │
│  │  role            TEXT ('admin','sales','manager')              │  │
│  │  role_id         UUID → roles(id) [FK] ← NEW!                 │  │
│  │  created_at      TIMESTAMP                                     │  │
│  │  updated_at      TIMESTAMP                                     │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                    │                                                  │
│                    │ role_id (FK)                                    │
│                    │                                                 │
│        ┌───────────┴───────────┐                                    │
│        ▼                       ▼                                    │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  roles (Role definitions)                                   │   │
│  ├─────────────────────────────────────────────────────────────┤   │
│  │  id              UUID (PK)                                 │   │
│  │  name            TEXT UNIQUE                               │   │
│  │  display_name    TEXT                                      │   │
│  │  description     TEXT                                      │   │
│  │  color           TEXT                                      │   │
│  │  hierarchy_level INTEGER                                   │   │
│  │  is_active       BOOLEAN                                   │   │
│  │  permissions     JSONB      ← Permission structure        │   │
│  │  created_at      TIMESTAMP                                 │   │
│  │  updated_at      TIMESTAMP                                 │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                        │
│                           OPTIONAL TABLES (Future Use)                 │
│                                                                        │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  permissions (Granular permissions)                         │   │
│  ├─────────────────────────────────────────────────────────────┤   │
│  │  id              UUID (PK)                                 │   │
│  │  name            TEXT UNIQUE                               │   │
│  │  display_name    TEXT                                      │   │
│  │  description     TEXT                                      │   │
│  │  category        TEXT                                      │   │
│  │  created_at      TIMESTAMP                                 │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                │                                     │
│                                │ permission_id (FK)                 │
│                                ▼                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  role_permissions (Junction table)                          │   │
│  ├─────────────────────────────────────────────────────────────┤   │
│  │  id              UUID (PK)                                 │   │
│  │  role_id         UUID → roles(id) [FK + CASCADE]          │   │
│  │  permission_id   UUID → permissions(id) [FK + CASCADE]    │   │
│  │  granted         BOOLEAN                                   │   │
│  │  UNIQUE(role_id, permission_id)                            │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                        │
│                             CONVENIENCE VIEW                           │
│                                                                        │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  user_profiles_with_roles (VIEW)                           │   │
│  ├─────────────────────────────────────────────────────────────┤   │
│  │  SELECT up.*, r.display_name, r.permissions,               │   │
│  │         r.hierarchy_level, r.color                          │   │
│  │  FROM user_profiles up                                      │   │
│  │  LEFT JOIN roles r ON up.role_id = r.id                     │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 User Creation Flow Diagram

```
┌────────────────────────────────────────────────────────────────────────────┐
│                     USER CREATION FLOW                                     │
└────────────────────────────────────────────────────────────────────────────┘

TRIGGER START: User Creation Request
│
├─── METHOD 1: Direct Creation ─────────────────────────────────────────
│    POST /api/users
│    { email, password, name, role }
│    │
│    ┌─────────────────────────────────────────┐
│    │ Backend: Check admin authorization      │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ supabase.auth.admin.createUser()        │
│    │ - email_confirm: true                   │
│    │ - user_metadata: { full_name }          │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ TRIGGER: on_auth_user_created FIRES     │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ FUNCTION: handle_new_user()             │
│    │ - Extract name from metadata            │
│    │ - Smart role assignment by email        │
│    │ - Lookup role_id from roles table       │
│    │ - Insert into user_profiles             │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ Backend: Update role if specified       │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ USER ACTIVE: Can login immediately      │
│    └─────────────────────────────────────────┘
│
├─── METHOD 2: Invitation ──────────────────────────────────────────────
│    POST /api/users/invite
│    { email, name, role }
│    │
│    ┌─────────────────────────────────────────┐
│    │ Backend: Check admin authorization      │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ Backend: Generate temp password         │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ supabase.auth.admin.createUser()        │
│    │ - email_confirm: false                  │
│    │ - user_metadata: { invited_by }         │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ TRIGGER: on_auth_user_created FIRES     │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ FUNCTION: handle_new_user()             │
│    │ - Create profile with smart role        │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ Backend: Generate invitation link       │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ USER PENDING: Must set password         │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ User clicks link → Sets password        │
│    └─────────────────────────────────────────┘
│    │
│    ┌─────────────────────────────────────────┐
│    │ USER ACTIVE: Can now login              │
│    └─────────────────────────────────────────┘
│
└─── METHOD 3: Self-Signup ─────────────────────────────────────────────
     User Signup Form
     │
     ┌─────────────────────────────────────────┐
     │ POST to Supabase Auth                   │
     └─────────────────────────────────────────┘
     │
     ┌─────────────────────────────────────────┐
     │ TRIGGER: on_auth_user_created FIRES     │
     └─────────────────────────────────────────┘
     │
     ┌─────────────────────────────────────────┐
     │ FUNCTION: handle_new_user()             │
     │ - Extract name from metadata            │
     │ - Smart role assignment:                │
     │   • @beyondenergyco.com → admin         │
     │   • manager@ → manager                  │
     │   • else → sales                        │
     │ - Lookup role_id                        │
     │ - Insert into user_profiles             │
     └─────────────────────────────────────────┘
     │
     ┌─────────────────────────────────────────┐
     │ Email confirmation required             │
     └─────────────────────────────────────────┘
     │
     ┌─────────────────────────────────────────┐
     │ User confirms email                     │
     └─────────────────────────────────────────┘
     │
     ┌─────────────────────────────────────────┐
     │ USER ACTIVE: Can now login              │
     └─────────────────────────────────────────┘
```

---

## 🔐 Smart Role Assignment Logic

```
┌──────────────────────────────────────────────────────────────────────┐
│              handle_new_user() FUNCTION FLOW                         │
└──────────────────────────────────────────────────────────────────────┘

NEW USER CREATED IN auth.users
│
┌────────────────────────────────────────────┐
│ Extract user_name from metadata or email   │
└────────────────────────────────────────────┘
│
┌────────────────────────────────────────────┐
│ CHECK: Email Pattern Matching             │
├────────────────────────────────────────────┤
│                                            │
├─ IF email LIKE '%@beyondenergyco.com'       │
│  OR email LIKE '%admin@%'                   │
│  OR email LIKE '%owner@%'                   │
│     └─ ASSIGN: role = 'admin'              │
│                                              │
├─ ELSE IF email LIKE '%manager@%'            │
│  OR email LIKE '%@manager.beyondenergyco.com'│
│  OR email LIKE '%supervisor@%'              │
│     └─ ASSIGN: role = 'manager'            │
│                                              │
└─ ELSE                                       │
   └─ ASSIGN: role = 'sales' (default)       │
│
┌────────────────────────────────────────────┐
│ Query roles table for role_id              │
│ WHERE name = assigned_role                 │
└────────────────────────────────────────────┘
│
┌────────────────────────────────────────────┐
│ INSERT INTO user_profiles                  │
│ VALUES (                                   │
│   user_id,                                 │
│   email,                                   │
│   user_name,                               │
│   role,        ← Text (backward compat)   │
│   role_id     ← UUID (future-proof)       │
│ )                                          │
└────────────────────────────────────────────┘
│
┌────────────────────────────────────────────┐
│ RETURN NEW → Trigger complete              │
└────────────────────────────────────────────┘
```

---

## 🔍 Permission Checking Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                  PERMISSION CHECKING FLOW                            │
└──────────────────────────────────────────────────────────────────────┘

USER ATTEMPTS ACTION
│
┌────────────────────────────────────────────┐
│ BACKEND: Get User Session                 │
│ auth.getUser()                            │
└────────────────────────────────────────────┘
│
┌────────────────────────────────────────────┐
│ BACKEND: Get User Profile                 │
│ FROM user_profiles                        │
│ WHERE user_id = auth.uid()                │
└────────────────────────────────────────────┘
│
            ┌───────────────────────┐
            │   CHECK METHOD        │
            └───────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ ROLE CHECK  │ │ HIERARCHY   │ │ PERMISSION  │
│             │ │ CHECK       │ │ CHECK       │
├─────────────┤ ├─────────────┤ ├─────────────┤
│ if (role === │ │ if (level >=│ │ Query roles │
│  'admin')   │ │  required)  │ │ table:      │
│             │ │             │ │ permissions │
│ ✅ Exact    │ │ ✅ Flexible │ │ JSONB       │
│ match       │ │ hierarchy   │ │             │
└─────────────┘ └─────────────┘ └─────────────┘
        │           │           │
        └───────────┼───────────┘
                    │
        ┌───────────▼───────────┐
        │   PERMISSION GRANTED? │
        └───────────────────────┘
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
┌─────────────┐         ┌─────────────┐
│   ALLOW     │         │   DENY      │
│   ✅        │         │   ❌ 403    │
└─────────────┘         └─────────────┘
```

---

## 📊 Data Relationships Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                  RELATIONSHIP MAPPING                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  auth.users ──────── 1:1 ────────> user_profiles               │
│    (id)                           (user_id)                    │
│                                     ║                           │
│                                     ║ role_id                   │
│                                     ▼                           │
│  user_profiles ─── many:1 ──────── roles                       │
│  (role_id)                           (id)                       │
│                                     ║                           │
│                                     ║ role_id                   │
│                                     ▼                           │
│  roles ──────────── 1:many ─────── role_permissions            │
│  (id)                           (role_id)                       │
│                                     ║                           │
│                                     ║ permission_id             │
│                                     ▼                           │
│  role_permissions ─ many:1 ──────── permissions                │
│  (permission_id)                       (id)                     │
│                                                                 │
│  VIEW: user_profiles_with_roles                                │
│    JOIN: user_profiles ↔ roles                                  │
│    Returns: Combined data in single query                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Query Examples

### Example 1: Get User with Full Role Details
```sql
SELECT * FROM user_profiles_with_roles
WHERE user_id = auth.uid();
```

**Returns:**
```json
{
  "id": "user-uuid",
  "user_id": "auth-uuid",
  "email": "admin@example.com",
  "name": "Admin User",
  "role": "admin",
  "role_id": "role-uuid",
  "role_display_name": "Administrator",
  "role_description": "Full system access",
  "hierarchy_level": 2,
  "permissions": {
    "users": {"create": true, "read": true, "update": true, "delete": true},
    "data": {"read_all": true, "write_all": true, "delete_all": true}
  },
  "role_color": "#DC2626",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Example 2: Check User Permission (Backend)
```sql
SELECT check_user_permission(
  auth.uid(),
  ARRAY['users', 'create']::TEXT[]
);
```

**Returns:** `true` or `false`

### Example 3: Get All Users with Roles
```sql
SELECT 
  up.name,
  up.email,
  r.display_name,
  r.color
FROM user_profiles up
JOIN roles r ON up.role_id = r.id
WHERE r.is_active = true
ORDER BY r.hierarchy_level DESC, up.name;
```

---

## 🔒 RLS Policy Map

```
┌─────────────────────────────────────────────────────────────────┐
│               ROW LEVEL SECURITY POLICIES                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  user_profiles                                                 │
│  ├─ SELECT: auth.uid() = user_id (own profile)                 │
│  ├─ UPDATE: auth.uid() = user_id (own profile)                 │
│  ├─ INSERT: admin only                                         │
│  └─ DELETE: admin only                                         │
│                                                                 │
│  roles                                                          │
│  ├─ SELECT: is_active = true (anyone)                          │
│  └─ ALL: admin only                                            │
│                                                                 │
│  permissions                                                    │
│  ├─ SELECT: authenticated users only                           │
│  └─ MODIFY: admin only (future)                                │
│                                                                 │
│  role_permissions                                               │
│  ├─ SELECT: authenticated users only                           │
│  └─ MODIFY: admin only (future)                                │
│                                                                 │
│  user_profiles_with_roles                                      │
│  └─ Inherits from user_profiles + roles                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Reference

**Main Tables:**
- `auth.users` - Authentication (Supabase managed)
- `user_profiles` - User data + role assignment
- `roles` - Role definitions
- `permissions` - Granular permissions (future)
- `role_permissions` - Junction table (future)

**View:**
- `user_profiles_with_roles` - Convenient query view

**Functions:**
- `handle_new_user()` - Auto-create profiles
- `check_user_permission()` - Check permissions
- `get_role_id()` - Helper function
- `update_updated_at_column()` - Timestamp trigger

**Triggers:**
- `on_auth_user_created` - Creates profile on signup
- `update_roles_updated_at` - Updates timestamp
- `update_user_profiles_updated_at` - Updates timestamp

