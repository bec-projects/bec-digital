-- Rollback script to remove roles table changes
-- This will drop the added column and roles table
-- Run ONLY if you want to undo the migration

-- ============================================
-- WARNING: This will remove the roles table
-- and the role_id column from user_profiles
-- ============================================

-- Step 1: Drop the foreign key constraint
ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS user_profiles_role_id_fkey;

-- Step 2: Drop the index on role_id
DROP INDEX IF EXISTS idx_user_profiles_role_id;

-- Step 3: Drop the role_id column
ALTER TABLE user_profiles DROP COLUMN IF EXISTS role_id;

-- Step 4: Drop the view
DROP VIEW IF EXISTS user_profiles_with_roles;

-- Step 5: Drop helper functions
DROP FUNCTION IF EXISTS public.check_user_permission(UUID, TEXT[]);
DROP FUNCTION IF EXISTS public.get_role_id(TEXT);

-- Step 6: Restore original handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT := 'sales';
  user_name TEXT;
BEGIN
  user_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email);
  
  IF NEW.email LIKE '%@beyondenergyco.com' OR 
     NEW.email LIKE '%admin@%' OR
     NEW.email LIKE '%owner@%' THEN
    user_role := 'admin';
  ELSIF NEW.email LIKE '%@manager.beyondenergyco.com' OR
        NEW.email LIKE '%manager@%' OR
        NEW.email LIKE '%supervisor@%' THEN
    user_role := 'manager';
  ELSE
    user_role := 'sales';
  END IF;

  INSERT INTO public.user_profiles (user_id, email, name, role)
  VALUES (NEW.id, NEW.email, user_name, user_role);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 7: Drop optional tables (if you created them)
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;

-- Step 8: Drop roles table
DROP TABLE IF EXISTS roles CASCADE;

-- Step 9: Drop trigger if exists
DROP TRIGGER IF EXISTS update_roles_updated_at ON roles;

-- Your user_profiles table is now back to its original state!

