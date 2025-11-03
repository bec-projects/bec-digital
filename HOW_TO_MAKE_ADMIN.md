# How to Make Yourself an Admin 👑

There are **3 ways** to make yourself an admin in this system:

## 🎯 **Method 1: Quick SQL Update (Recommended)**

If you already have a user account and just need to upgrade it to admin:

### **Step 1: Get Your User ID**
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Click on **Authentication** → **Users**
3. Find your email address
4. Copy your **User UUID** (it looks like: `12345678-1234-1234-1234-123456789abc`)

### **Step 2: Run SQL in Supabase**
1. Go to **SQL Editor** in Supabase Dashboard
2. Run this SQL (replace the UUID with yours):

```sql
-- Update your role to admin
UPDATE user_profiles 
SET role = 'admin', role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE user_id = 'YOUR-USER-UUID-HERE';
```

**Example:**
```sql
UPDATE user_profiles 
SET role = 'admin', role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE user_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
```

### **Step 3: Verify**
1. Log out and log back in
2. Check the admin pages at `/admin/users`
3. You should now have admin access!

---

## 🎯 **Method 2: Create New Admin User via SQL**

If you need to create a brand new admin user:

### **Step 1: Get the Admin Role ID**
Run this in Supabase SQL Editor:
```sql
SELECT id FROM roles WHERE name = 'admin';
```

Copy the UUID it returns.

### **Step 2: Create Auth User**
In Supabase Dashboard:
1. Go to **Authentication** → **Users** → **Add User**
2. Fill in:
   - **Email**: your-email@example.com
   - **Password**: (choose a strong password)
   - **Auto Confirm User**: ✅ (checked)
3. Click **Create User**
4. Copy the new User UUID from the users list

### **Step 3: Create Admin Profile**
Run this SQL (replace both UUIDs):
```sql
INSERT INTO user_profiles (user_id, email, name, role, role_id)
VALUES (
  'YOUR-AUTH-USER-UUID',
  'your-email@example.com',
  'Your Name',
  'admin',
  'YOUR-ADMIN-ROLE-UUID'
);
```

### **Step 4: Login**
1. Logout from current session
2. Login with your new admin credentials
3. Enjoy admin access!

---

## 🎯 **Method 3: Use Email Pattern (Auto-Admin)**

The system has smart role assignment based on email patterns. If your email matches these patterns, you'll automatically become admin:

```sql
-- Admin patterns:
'%@beyondenergyco.com'
'%admin@%'
'%owner@%'
```

**Steps:**
1. Create a new user in Supabase Auth with an email like:
   - `admin@beyondenergyco.com`
   - `youradmin@youremail.com`
   - `owner@yourcompany.com`
2. The `handle_new_user()` trigger will automatically assign admin role
3. Login with that account

---

## 🔧 **Troubleshooting**

### **"Permission denied" error when running SQL?**
- Make sure you're running this in **Supabase SQL Editor** (not in your app)
- SQL Editor runs with admin privileges

### **"User profile not found"?**
Your user might not have a profile yet. Create one:
```sql
INSERT INTO user_profiles (user_id, email, name, role, role_id)
VALUES (
  'YOUR-USER-UUID',
  'your-email@example.com',
  'Your Name',
  'admin',
  (SELECT id FROM roles WHERE name = 'admin')
);
```

### **"role_id doesn't exist" error?**
The roles table might not exist. Run this first:
```sql
-- Check if roles table exists
SELECT * FROM roles LIMIT 1;
```

If it's empty or doesn't exist, you need to run the migration script:
1. Go to `explanations/supabase-roles-migration.sql`
2. Copy the entire file
3. Run it in SQL Editor

### **Need to find your user_id?**
Run this SQL:
```sql
SELECT id, email FROM auth.users;
```

This will show all users and their IDs.

---

## ✅ **Verify Admin Access**

After making yourself admin, verify:

1. **Login** to your app
2. **Check profile**: You should see `role: 'admin'`
3. **Access admin pages**: Navigate to `/admin/users` (should work!)
4. **Check permissions**: You should be able to create/edit users

---

## 🔐 **Important Notes**

- **RLS (Row Level Security)** is enabled on the `user_profiles` table
- Regular users can't change their own roles (for security)
- SQL Editor bypasses RLS, which is why these methods work
- The service role key also bypasses RLS (never expose this publicly!)

---

## 📝 **Quick Reference**

```sql
-- Change existing user to admin
UPDATE user_profiles 
SET role = 'admin', role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE email = 'your-email@example.com';

-- Or by user_id
UPDATE user_profiles 
SET role = 'admin', role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE user_id = 'YOUR-UUID';

-- Check your current role
SELECT email, name, role FROM user_profiles WHERE email = 'your-email@example.com';

-- List all users and their roles
SELECT email, name, role FROM user_profiles ORDER BY role, email;
```

---

**Need help?** Check the documentation in the `explanations/` folder for more details on how the system works!

