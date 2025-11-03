# Actual Migration Commands ✨

## 🎯 Clarification

The migration file **DOES use `ALTER TABLE`** - it does NOT recreate your table!

Here are the ACTUAL commands it runs:

---

## 📋 Exact Migration Steps

### **Step 1: Create Roles Table**
```sql
-- Creates NEW table (doesn't touch user_profiles)
CREATE TABLE IF NOT EXISTS roles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (name IN ('admin', 'sales', 'manager')),
  display_name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#6B7280',
  hierarchy_level INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  permissions JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **Step 2: Insert Roles**
```sql
-- Inserts data into NEW roles table
INSERT INTO roles (name, display_name, description, hierarchy_level, permissions) VALUES
('admin', 'Administrator', 'Full system access...', 2, '{"users": {...}}'::jsonb),
('manager', 'Manager', 'Can view and manage...', 1, '{"users": {...}}'::jsonb),
('sales', 'Sales Person', 'Limited access...', 0, '{"users": {...}}'::jsonb)
ON CONFLICT (name) DO NOTHING;
```

### **Step 3: ALTER user_profiles Table** ⭐
```sql
-- ⭐ THIS IS THE KEY COMMAND - Uses ALTER, not CREATE! ⭐

-- Add the new column (nullable first)
ALTER TABLE user_profiles 
  ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES roles(id);

-- Backfill the column with data
UPDATE user_profiles 
SET role_id = roles.id 
FROM roles 
WHERE user_profiles.role = roles.name;

-- Make it required (after backfill)
ALTER TABLE user_profiles 
  ALTER COLUMN role_id SET NOT NULL;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_role_id ON user_profiles(role_id);
```

### **Step 4: Create Helper Functions**
```sql
-- Creates helper functions for permission checking
CREATE OR REPLACE FUNCTION public.check_user_permission(
  p_user_id UUID,
  p_permission_path TEXT[]
) RETURNS BOOLEAN AS $$ ... $$;

CREATE OR REPLACE FUNCTION public.get_role_id(p_role_name TEXT)
  RETURNS UUID AS $$ ... $$;
```

### **Step 5: Update Trigger**
```sql
-- Updates existing trigger to set role_id for new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
  RETURNS TRIGGER AS $$ ... $$;
```

### **Step 6: Create View**
```sql
-- Creates a view for easier queries
CREATE OR REPLACE VIEW user_profiles_with_roles AS
SELECT 
  up.*,
  r.display_name as role_display_name,
  r.description as role_description,
  r.hierarchy_level,
  r.permissions,
  r.color as role_color
FROM user_profiles up
LEFT JOIN roles r ON up.role_id = r.id;
```

---

## ✅ Summary

### **What Uses CREATE:**
- ✅ `roles` table (NEW table, doesn't exist yet)
- ✅ `permissions` table (optional, new)
- ✅ `role_permissions` table (optional, new)
- ✅ Helper functions
- ✅ View

### **What Uses ALTER:**
- ✅ **`user_profiles` table** ⭐ ← **YOUR EXISTING TABLE!**

The migration does NOT touch your existing `user_profiles` structure except to:
1. Add one column (`role_id`)
2. Backfill that column
3. Create one index
4. Update the trigger

---

## 🔍 Proof - The Actual Line

```sql
-- Line 69 in supabase-roles-migration.sql:
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES roles(id);
```

This is the line that modifies your table. It's `ALTER`, not `CREATE`!

---

## 🚀 Ready to Run?

The migration file is production-ready and uses safe `ALTER TABLE` commands!

```sql
-- Just run this in Supabase SQL Editor:
-- Copy entire content of supabase-roles-migration.sql
-- Paste and execute

-- It will:
-- ✅ Create NEW roles table
-- ✅ ALTER your existing user_profiles table (safe!)
-- ✅ Backfill all data automatically
-- ✅ Preserve everything else
```

---

## ❓ Still Concerned?

Run this verification before and after:

```sql
-- Before migration
SELECT 
  COUNT(*) as user_count,
  COUNT(DISTINCT role) as unique_roles
FROM user_profiles;

-- After migration (should show same counts + new role_id)
SELECT 
  COUNT(*) as user_count,
  COUNT(DISTINCT role) as unique_roles,
  COUNT(DISTINCT role_id) as unique_role_ids
FROM user_profiles;

-- All users should have role_id populated
SELECT COUNT(*) as missing_role_ids
FROM user_profiles
WHERE role_id IS NULL;
-- Should return 0
```

**If the migration works correctly, you'll see:**
- ✅ Same user count
- ✅ Same unique roles
- ✅ Same number of unique_role_ids
- ✅ Zero missing role_ids

---

**The migration is safe! It uses `ALTER TABLE`, not `CREATE TABLE`!** 🎉

