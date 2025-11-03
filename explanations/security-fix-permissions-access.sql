-- Security Fix: Restrict permissions tables to authenticated users only
-- Run this if you already have the migration applied

-- Drop the overly permissive policies
DROP POLICY IF EXISTS "Anyone can view permissions" ON permissions;
DROP POLICY IF EXISTS "Anyone can view role_permissions" ON role_permissions;

-- Create secure policies that require authentication
CREATE POLICY "Authenticated can view permissions" ON permissions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can view role_permissions" ON role_permissions
  FOR SELECT USING (auth.role() = 'authenticated');

-- Verify the fix
-- These queries should only work for authenticated users:
-- SELECT * FROM permissions;
-- SELECT * FROM role_permissions;

