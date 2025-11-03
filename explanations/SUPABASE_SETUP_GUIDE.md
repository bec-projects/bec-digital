# 🚀 Supabase Authentication Integration Guide

Your authentication system has been successfully integrated with Supabase! Here's what you need to do to complete the setup:

## 📋 **Setup Steps**

### 1. **Configure Environment Variables**

Create a `.env.local` file in your project root with your Supabase credentials:

```bash
# Copy from supabase-env-template.txt
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**To get these values:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** → **API**
4. Copy the **Project URL** and **anon public** key
5. Copy the **service_role** key (keep this secret!)

### 2. **Set Up Database Tables**

Run the SQL script in your Supabase SQL editor:

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `supabase-setup.sql`
3. Run the script to create the `user_profiles` table and policies

### 3. **Update Existing Users**

For users already in your auth table, you'll need to create profiles:

```sql
-- Update existing users to have profiles
-- Replace the email with your actual user's email
UPDATE user_profiles SET role = 'admin' WHERE email = 'your-admin@email.com';
UPDATE user_profiles SET role = 'manager' WHERE email = 'your-manager@email.com';
```

### 4. **Test the Integration**

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Test login with your existing Supabase users:**
   - Go to `/admin`
   - Login with credentials from your Supabase auth table
   - You should be redirected to the main app

3. **Verify role-based access:**
   - Check that users see different data based on their role
   - Test logout functionality

## 🔧 **What's Been Updated**

### **API Routes**
- ✅ `/api/auth/login` - Now uses Supabase authentication
- ✅ `/api/auth/logout` - Now uses Supabase signOut
- ✅ `/api/auth/me` - Now validates Supabase sessions

### **Middleware**
- ✅ Route protection using Supabase auth
- ✅ Automatic user profile fetching
- ✅ Role-based header injection

### **Authentication Context**
- ✅ Real-time auth state changes
- ✅ Supabase session management
- ✅ Automatic profile creation for new users

### **Database Schema**
- ✅ `user_profiles` table with roles
- ✅ Row Level Security (RLS) policies
- ✅ Automatic profile creation triggers
- ✅ Role-based access control

## 🎯 **Key Features**

### **Security**
- 🔐 Supabase handles password hashing and validation
- 🔐 Row Level Security (RLS) for data protection
- 🔐 Secure session management with HTTP-only cookies
- 🔐 Automatic CSRF protection

### **User Management**
- 👤 Automatic profile creation for new users
- 👤 Role-based access control (admin, sales, manager)
- 👤 Real-time authentication state updates
- 👤 Secure logout with session cleanup

### **Scalability**
- 📈 Built on Supabase's scalable infrastructure
- 📈 Easy to add new roles and permissions
- 📈 Database-level security policies
- 📈 Automatic user profile management

## 🚨 **Important Notes**

1. **Service Role Key**: Keep your `SUPABASE_SERVICE_ROLE_KEY` secret and never commit it to version control.

2. **RLS Policies**: The database has Row Level Security enabled. Users can only access their own data unless they're admins.

3. **Default Role**: New users automatically get the 'sales' role. Update this in the database for admin users.

4. **Profile Creation**: If a user doesn't have a profile, one will be automatically created with default values.

## 🔍 **Troubleshooting**

### **Common Issues:**

1. **"Invalid credentials" error:**
   - Check that your environment variables are correct
   - Verify the user exists in Supabase auth table
   - Check Supabase project URL and keys

2. **"User profile not found" error:**
   - Run the SQL setup script to create the user_profiles table
   - Check that RLS policies are properly set up

3. **Middleware redirects not working:**
   - Verify environment variables are loaded
   - Check browser console for errors
   - Ensure Supabase project is active

### **Debug Steps:**

1. Check browser console for errors
2. Verify environment variables in `.env.local`
3. Test Supabase connection in SQL editor
4. Check user_profiles table has data
5. Verify RLS policies are active

## 🎉 **You're All Set!**

Your authentication system is now fully integrated with Supabase! Users can:
- ✅ Login with their existing Supabase credentials
- ✅ Access role-based data (sales see only their customers, etc.)
- ✅ Have secure sessions managed by Supabase
- ✅ Automatically get profiles created when they first login

The system is production-ready and will scale with your business needs!
