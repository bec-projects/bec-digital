# Visual Guide: Roles & Permissions 🎨

## 🎯 Quick Reference

### **What Each File Does**

```
lib/
├── types/
│   └── roles.ts          ← 📋 Type definitions & utilities
└── utils/
    └── role-helpers.ts   ← 🛠️ Helper functions
```

---

## 📊 The Complete Picture

### **Before (Simple)**
```
┌─────────────────────────────────────────┐
│         User Logs In                    │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│    user_profiles {role: 'admin'}        │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Check in Code                   │
│     if (user.role === 'admin')          │
└─────────────────────────────────────────┘
```

### **After (With Helpers)**
```
┌─────────────────────────────────────────┐
│         User Logs In                    │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│    user_profiles {role: 'admin'}        │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│     Use Helper Function                 │
│     if (isAdmin(user?.role))            │
│     ✅ Cleaner, safer, consistent       │
└─────────────────────────────────────────┘
```

### **With Roles Table (Optional)**
```
┌─────────────────────────────────────────┐
│         User Logs In                    │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│    user_profiles                        │
│    {role: 'admin', role_id: 'uuid'}     │
└────┬────────────────┬───────────────────┘
     ↓                ↓
     │    ┌─────────────────────────┐
     │    │   roles                 │
     │    │   {name: 'admin',       │
     │    │    permissions: {...},  │
     │    │    hierarchy: 2}        │
     │    └─────────────────────────┘
     ↓                ↓
┌─────────────────────────────────────────┐
│    View: user_profiles_with_roles       │
│    {all fields + role metadata}         │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│     Rich Data Available                 │
│     user.role_display_name              │
│     user.permissions                    │
│     user.hierarchy_level                │
└─────────────────────────────────────────┘
```

---

## 🔐 Permission Checking Flow

```
┌─────────────────────────────────────────┐
│  User Permissions Object                │
│  {                                      │
│    users: {create: true, read: true},  │
│    data: {read_all: true}              │
│  }                                      │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│  Check Path: ['users', 'create']        │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│  Navigate: users → create               │
│  Result: true                           │
└─────────────────┬───────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│  Permission Granted ✅                   │
└─────────────────────────────────────────┘
```

---

## 🎨 Role Hierarchy

```
┌─────────────────────────────────────────┐
│  Role Levels                            │
│                                         │
│  ┌─────────────┐                        │
│  │ Sales: 0    │  🟢 Can see own data   │
│  └─────────────┘                        │
│         │                                │
│         ↓ (level >= 1)                   │
│  ┌─────────────┐                        │
│  │ Manager: 1  │  🔵 Can see all data   │
│  └─────────────┘                        │
│         │                                │
│         ↓ (level >= 2)                   │
│  ┌─────────────┐                        │
│  │ Admin: 2    │  🔴 Can manage users   │
│  └─────────────┘                        │
│                                         │
│  Each level includes all below it       │
└─────────────────────────────────────────┘
```

---

## 💻 Code Examples Visual

### **Before: Verbose Checks**
```typescript
if (user?.role === 'admin') {
  // Show admin panel
}

if (user?.role === 'manager' || user?.role === 'admin') {
  // Show manager panel
}

switch (user?.role) {
  case 'admin':
    color = 'red'
    label = 'Administrator'
    break
  case 'manager':
    color = 'blue'
    label = 'Manager'
    break
  case 'sales':
    color = 'green'
    label = 'Sales Person'
    break
}
```

### **After: Clean & Simple**
```typescript
if (isAdmin(user?.role)) {
  // Show admin panel
}

if (isManagerOrAbove(user?.role)) {
  // Show manager panel
}

// Auto-handled by helpers
const color = getRoleColor(user.role)        // 'bg-red-100 text-red-800'
const label = getRoleDisplayName(user.role)  // 'Administrator'
```

**Lines of code: 20+ → 5** ✅

---

## 🔄 Data Flow Diagrams

### **1. User Authentication**
```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       ↓ login
┌─────────────┐
│    API      │ /api/auth/login
└──────┬──────┘
       ↓
┌─────────────┐
│  Supabase   │ Auth + Profile
└──────┬──────┘
       ↓
┌─────────────┐
│   Context   │ user {role, ...}
└──────┬──────┘
       ↓
┌─────────────┐
│ Components  │ Use user.role
└─────────────┘
```

### **2. Role Check in Component**
```
┌──────────────────┐
│  UserDashboard   │
└────────┬─────────┘
         ↓
┌──────────────────┐
│ useAuth()        │ Get user
└────────┬─────────┘
         ↓
┌──────────────────────────────────┐
│  isAdmin(user?.role)?            │
│  Yes → Show Admin Panel          │
│  No  → Show Regular Panel        │
└──────────────────────────────────┘
```

### **3. Permission Check**
```
┌──────────────────┐
│  Has Permission? │
└────────┬─────────┘
         ↓
┌─────────────────────────────┐
│  hasPermission(perms, path) │
└────────┬────────────────────┘
         ↓
┌─────────────────────────────┐
│  Navigate JSON:             │
│  perms.users.create?        │
└────────┬────────────────────┘
         ↓
┌─────────────────────────────┐
│  Return: true/false         │
└─────────────────────────────┘
```

---

## 🎯 Use Case Examples

### **Example 1: Page Guard**
```
┌─────────────────────────────────────┐
│  User tries to access /admin/users  │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  Check: isAdmin(user?.role)?        │
└──────────────┬──────────────────────┘
               ↓
         ┌─────┴─────┐
         ↓           ↓
    ┌─────────┐ ┌──────────────┐
    │  TRUE   │ │    FALSE     │
    └────┬────┘ └────┬─────────┘
         ↓           ↓
    ┌─────────┐ ┌──────────────┐
    │  Show   │ │  Show        │
    │  Admin  │ │  Access      │
    │  Page   │ │  Denied      │
    └─────────┘ └──────────────┘
```

### **Example 2: Button Visibility**
```
┌─────────────────────────────────────┐
│  Render Invite Button?              │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  Check: canCreateUsers(user?.role)? │
└──────────────┬──────────────────────┘
               ↓
         ┌─────┴─────┐
         ↓           ↓
    ┌─────────┐ ┌─────────┐
    │  TRUE   │ │  FALSE  │
    └────┬────┘ └────┬────┘
         ↓           ↓
    ┌─────────┐ ┌─────────┐
    │  Show   │ │  Hide   │
    │ Button  │ │ Button  │
    └─────────┘ └─────────┘
```

### **Example 3: Data Filtering**
```
┌─────────────────────────────────────┐
│  Get Customers API Call             │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  user.role = 'sales'?               │
└──────────────┬──────────────────────┘
               ↓
         ┌─────┴─────┐
         ↓           ↓
    ┌─────────┐ ┌──────────────┐
    │  TRUE   │ │    FALSE     │
    └────┬────┘ └────┬─────────┘
         ↓           ↓
    ┌─────────┐ ┌──────────────┐
    │ Return  │ │ Return All   │
    │ Assigned│ │ Customers    │
    │ Only    │ │ (Manager/    │
    │         │ │  Admin)      │
    └─────────┘ └──────────────┘
```

---

## 🗄️ Database Structure

```
┌─────────────────────────────────────────┐
│  auth.users (Supabase)                  │
│  ┌──────────┐                          │
│  │ id       │                          │
│  │ email    │                          │
│  └────┬─────┘                          │
└───────┼────────────────────────────────┘
        ↓
┌─────────────────────────────────────────┐
│  user_profiles                          │
│  ┌──────────────┐  ┌───────────────┐  │
│  │ id           │  │ role (TEXT)   │  │
│  │ user_id ─────┼──┤ role_id (FK)  │  │
│  │ email        │  │ name          │  │
│  │ name         │  │ created_at    │  │
│  └──────────────┘  └───────┬───────┘  │
└────────────────────────────┼──────────┘
                             ↓
                    ┌────────────────────────┐
                    │ roles                  │
                    │ ┌──────────────┐      │
                    │ │ id           │◄─────┘
                    │ │ name         │
                    │ │ display_name │
                    │ │ permissions  │
                    │ │ hierarchy    │
                    │ └──────────────┘
                    └────────────────────────┘
```

---

## 🎨 Role Colors Visual

```
┌─────────────────────────────────────────┐
│  Role Badges                            │
│                                         │
│  ┌───────────────┐                      │
│  │  Administrator│  🔴 Red              │
│  └───────────────┘                      │
│                                         │
│  ┌───────────────┐                      │
│  │    Manager    │  🔵 Blue             │
│  └───────────────┘                      │
│                                         │
│  ┌───────────────┐                      │
│  │ Sales Person  │  🟢 Green            │
│  └───────────────┘                      │
│                                         │
│  Auto-colored by getRoleColor()         │
└─────────────────────────────────────────┘
```

---

## 📚 File Organization

```
Your Project/
│
├── lib/
│   ├── types/
│   │   └── roles.ts           ← 📋 Types
│   └── utils/
│       └── role-helpers.ts    ← 🛠️ Helpers
│
├── app/api/
│   └── auth/
│       └── me/route.ts        ← 🔐 Get user + role
│
├── components/
│   └── protected-component.tsx ← 🛡️ Check roles
│
├── supabase-roles-migration.sql ← 🗄️ DB migration
│
└── Docs/
    ├── HOW_IT_WORKS.md        ← This file
    ├── VISUAL_GUIDE.md        ← Visual guide
    ├── QUICK_REFERENCE.md     ← Quick start
    └── MIGRATION_FIXED.md     ← Migration info
```

---

## ✅ Quick Decision Tree

```
┌──────────────────────────────────┐
│  Need to check user permissions? │
└────────────┬─────────────────────┘
             ↓
      ┌──────┴──────┐
      ↓             ↓
  Need exact?   Need minimum?
      ↓             ↓
  isAdmin()?   isManagerOrAbove()?
      ↓             ↓
  Specific    Hierarchy check
```

---

## 🎉 Summary

**Three main pieces:**

1. **Types** (`roles.ts`) - Define structures
2. **Helpers** (`role-helpers.ts`) - Simple functions
3. **Migration** (SQL) - Optional database table

**Usage pattern:**

```typescript
// Import
import { isAdmin, getRoleColor } from '@/lib/utils/role-helpers'

// Use
if (isAdmin(user?.role)) { /* admin stuff */ }
const color = getRoleColor(user.role)
```

**That's it!** Clean, simple, powerful. 🚀

