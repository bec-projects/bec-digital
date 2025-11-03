-- Migration to add roles table for better RBAC management
-- Run this AFTER your existing supabase-setup.sql

-- ============================================
-- STEP 1: Create the roles table
-- ============================================
CREATE TABLE IF NOT EXISTS roles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE CHECK (name IN ('admin', 'sales', 'manager')),
  display_name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#6B7280', -- Default gray
  hierarchy_level INTEGER NOT NULL, -- Higher = more permissions (0=sales, 1=manager, 2=admin)
  is_active BOOLEAN DEFAULT true,
  permissions JSONB DEFAULT '{}', -- Store role permissions as JSON
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on name for fast lookups
CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);

-- Create index on hierarchy_level
CREATE INDEX IF NOT EXISTS idx_roles_hierarchy ON roles(hierarchy_level);

-- Enable RLS
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Everyone can view active roles
CREATE POLICY "Anyone can view active roles" ON roles
  FOR SELECT USING (is_active = true);

-- Only admins can modify roles
CREATE POLICY "Only admins can manage roles" ON roles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- STEP 2: Insert the three default roles
-- ============================================
INSERT INTO roles (name, display_name, description, hierarchy_level, permissions) VALUES
('admin', 'Administrator', 'Full system access. Can manage users, settings, and all data.', 2, 
  '{"users": {"create": true, "read": true, "update": true, "delete": true}, 
    "data": {"read_all": true, "write_all": true, "delete_all": true},
    "settings": {"read": true, "update": true},
    "reports": {"read": true, "export": true}}'::jsonb),

('manager', 'Manager', 'Can view and manage operational data. Cannot manage users.', 1,
  '{"users": {"create": false, "read": true, "update": false, "delete": false},
    "data": {"read_all": true, "write_all": true, "delete_all": false},
    "settings": {"read": true, "update": false},
    "reports": {"read": true, "export": true}}'::jsonb),

('sales', 'Sales Person', 'Limited access. Can only view and manage assigned customers.', 0,
  '{"users": {"create": false, "read": false, "update": false, "delete": false},
    "data": {"read_all": false, "write_all": false, "delete_all": false},
    "settings": {"read": false, "update": false},
    "reports": {"read": false, "export": false}}'::jsonb)
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- STEP 3: Add role_id foreign key to user_profiles
-- ============================================
-- First, add the column as nullable
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES roles(id);

-- Backfill existing role values to use the roles table
UPDATE user_profiles 
SET role_id = roles.id 
FROM roles 
WHERE user_profiles.role = roles.name;

-- Make role_id NOT NULL after backfill
ALTER TABLE user_profiles ALTER COLUMN role_id SET NOT NULL;

-- Add index on role_id
CREATE INDEX IF NOT EXISTS idx_user_profiles_role_id ON user_profiles(role_id);

-- ============================================
-- STEP 4: Create updated_at trigger for roles
-- ============================================
CREATE TRIGGER update_roles_updated_at
  BEFORE UPDATE ON roles
  FOR EACH ROW 
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- STEP 5: Create function to check permissions
-- ============================================
CREATE OR REPLACE FUNCTION public.check_user_permission(
  p_user_id UUID,
  p_permission_path TEXT[]
)
RETURNS BOOLEAN AS $$
DECLARE
  v_permissions JSONB;
  v_role_name TEXT;
  v_result JSONB;
  path_segment TEXT;
BEGIN
  -- Get the user's role
  SELECT role INTO v_role_name
  FROM user_profiles
  WHERE user_id = p_user_id;

  -- Get permissions for this role
  SELECT permissions INTO v_permissions
  FROM roles
  WHERE name = v_role_name;

  -- Navigate the JSON path (e.g., ['users', 'create'])
  v_result := v_permissions;
  
  FOREACH path_segment IN ARRAY p_permission_path
  LOOP
    v_result := v_result -> path_segment;
  END LOOP;

  -- Return true if the final value is true
  RETURN (v_result::boolean) = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- STEP 6: Create helper function to get role by name
-- ============================================
CREATE OR REPLACE FUNCTION public.get_role_id(p_role_name TEXT)
RETURNS UUID AS $$
DECLARE
  v_role_id UUID;
BEGIN
  SELECT id INTO v_role_id
  FROM roles
  WHERE name = p_role_name;
  
  RETURN v_role_id;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- STEP 7: Update the handle_new_user function to use roles table
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT := 'sales'; -- Default role
  user_name TEXT;
  user_role_id UUID;
BEGIN
  -- Extract name from metadata or use email
  user_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email);
  
  -- Smart role assignment based on email domain and patterns
  -- Admin domains
  IF NEW.email LIKE '%@beyondenergyco.com' OR 
     NEW.email LIKE '%admin@%' OR
     NEW.email LIKE '%owner@%' THEN
    user_role := 'admin';
  -- Manager domains
  ELSIF NEW.email LIKE '%@manager.beyondenergyco.com' OR
        NEW.email LIKE '%manager@%' OR
        NEW.email LIKE '%supervisor@%' THEN
    user_role := 'manager';
  -- Sales domains (default)
  ELSE
    user_role := 'sales';
  END IF;

  -- Get role_id from roles table
  user_role_id := get_role_id(user_role);

  INSERT INTO public.user_profiles (user_id, email, name, role, role_id)
  VALUES (NEW.id, NEW.email, user_name, user_role, user_role_id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- STEP 8: Create view for user profiles with role details
-- ============================================
CREATE OR REPLACE VIEW user_profiles_with_roles AS
SELECT 
  up.id,
  up.user_id,
  up.email,
  up.name,
  up.role,
  up.role_id,
  r.display_name as role_display_name,
  r.description as role_description,
  r.hierarchy_level,
  r.permissions,
  r.color as role_color,
  up.created_at,
  up.updated_at
FROM user_profiles up
LEFT JOIN roles r ON up.role_id = r.id;

-- Grant read access to authenticated users
GRANT SELECT ON user_profiles_with_roles TO authenticated;

-- ============================================
-- OPTIONAL: Create permissions table (if you want more granular control)
-- ============================================
CREATE TABLE IF NOT EXISTS permissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  category TEXT, -- e.g., 'users', 'data', 'settings'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create role_permissions junction table
CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
  granted BOOLEAN DEFAULT true,
  UNIQUE(role_id, permission_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_role_permissions_role ON role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission ON role_permissions(permission_id);

-- Enable RLS
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;

-- Policies: Only authenticated users can view permissions
CREATE POLICY "Authenticated can view permissions" ON permissions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can view role_permissions" ON role_permissions
  FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================
-- NOTES:
-- ============================================
-- 1. The old 'role' TEXT column is kept for backward compatibility
-- 2. You can eventually remove it once all code uses role_id
-- 3. The hierarchy_level allows you to check "is user at least manager?"
-- 4. The permissions JSONB allows flexible permission storage
-- 5. Use the view for cleaner queries: SELECT * FROM user_profiles_with_roles


