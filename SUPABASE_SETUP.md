# 🚀 Supabase Setup Guide for FerroAlloy Operations

Complete setup instructions to get Supabase working with your authentication system.

---

## **Step 1: Create a Supabase Account**

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Sign Up"** (use your GitHub account for faster setup)
3. Verify your email
4. Create a new organization (or use default)

---

## **Step 2: Create a New Project**

1. Click **"New Project"** in your dashboard
2. Fill in project details:
   - **Name**: `Ferro-Alloy-Ops` (or your choice)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Select "Free" for testing

3. Wait for project to deploy (~2 minutes)

---

## **Step 3: Get Your API Keys**

1. Once project is ready, go to **Settings** (gear icon)
2. Click **"API"** in the left sidebar
3. You'll see:
   - **Project URL** (copy this)
   - **Anon Public** key (copy this)
   - **Service Role** key (keep this secret!)

---

## **Step 4: Set Up Environment Variables**

### On Your Local Machine:

1. Open Terminal and navigate to your project:
   ```bash
   cd /Users/karmansingh/Documents/Ferro-Alloys
   ```

2. Copy the example env file:
   ```bash
   cp .env.local.example .env.local
   ```

3. Open `.env.local` in VS Code and add your keys:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

   Replace:
   - `YOUR_PROJECT_ID` with your actual project ID from Supabase URL
   - `your_anon_key_here` with the Anon Public key

**⚠️ IMPORTANT:** Never commit `.env.local` to Git. It's already in `.gitignore`

---

## **Step 5: Create the Users Table**

1. In Supabase dashboard, go to **SQL Editor**
2. Click **"New Query"** or **"New File"**
3. Paste this SQL:

```sql
-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255),
  company VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own data
CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  USING (auth.uid() = id);

-- Allow users to insert their own data
CREATE POLICY "Users can insert own data"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Allow users to update their own data
CREATE POLICY "Users can update own data"
  ON users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
```

4. Click **"Run"** button

✅ Your `users` table is now set up!

---

## **Step 6: Configure Authentication Settings**

1. Go to **Authentication** in sidebar
2. Click **"Providers"**
3. Enable **Email** provider (should be by default):
   - Click on **Email/Password**
   - Toggle to **Enabled**
   - Scroll down and click **"Save"**

4. Go back to **Authentication** → **URL Configuration**
5. Add your local development URL:
   - Click **"Add new URL"**
   - Add: `http://localhost:3000`
   - Click **"Save"**

---

## **Step 7: Test Locally**

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to: `http://localhost:3000/signup`

3. Try signing up with test data:
   - Name: `John Doe`
   - Email: `test@example.com`
   - Company: `Test Company`
   - Password: `TestPassword123`

4. You should see:
   - ✓ Success message
   - Redirect to pricing page
   - New user created in Supabase

---

## **Step 8: Verify in Supabase Dashboard**

1. Go to Supabase dashboard
2. Click **"Table Editor"** in sidebar
3. Click **"users"** table
4. You should see your test user with:
   - `id` (UUID)
   - `email`
   - `full_name`
   - `company`
   - `created_at` timestamp

---

## **Step 9: Email Verification (Optional but Recommended)**

1. Go to **Authentication** → **Email Templates**
2. Click **"Confirm signup"** to customize the verification email
3. Default message is fine, but you can customize:
   - Subject line
   - Email content
   - Redirect URL after confirmation

---

## **Troubleshooting**

### ❌ Error: "Missing Supabase environment variables"
- ✓ Check `.env.local` exists in project root
- ✓ Restart dev server after adding env vars
- ✓ Use `NEXT_PUBLIC_` prefix for keys

### ❌ Error: "Invalid API Key"
- ✓ Double-check API keys are correct
- ✓ Make sure you used the **Anon Public** key (not Service Role)
- ✓ Regenerate keys in Supabase if needed

### ❌ Error: "User creation failed"
- ✓ Email might already exist - try different email
- ✓ Check RLS policies are enabled on users table
- ✓ Check SQL query ran successfully

### ❌ Error: "403 Forbidden" when inserting data
- ✓ Enable Row Level Security (RLS) on users table
- ✓ Make sure RLS policies are set up correctly
- ✓ Check the policy allows inserts for authenticated users

### ❌ Not receiving verification emails
- ✓ Check spam/junk folder
- ✓ Go to Supabase → Authentication → Users
- ✓ Manually confirm email for testing

---

## **Next Steps**

1. ✅ **Set up login form** - Connect login form to auth service
2. ✅ **Add password reset** - Implement forgot password feature
3. ✅ **Set up redirects** - Protect pages after login
4. ✅ **Add user profile page** - Show user info from users table
5. ✅ **Deploy to production** - Set up Supabase URLs in production

---

## **Useful Supabase URLs**

- **Dashboard**: https://supabase.com/dashboard
- **Docs**: https://supabase.com/docs
- **API Docs**: https://supabase.com/docs/reference/javascript/introduction

---

## **Your Integration Files**

All integration files are ready:
- ✅ `lib/supabase.ts` - Supabase client setup
- ✅ `lib/auth-service.ts` - Auth functions (signup, login, logout)
- ✅ `app/signup/page.tsx` - Signup form with Supabase integration
- ✅ `.env.local.example` - Environment template

**You're all set! 🎉**
