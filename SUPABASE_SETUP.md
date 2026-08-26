# 🗄️ Supabase Setup Guide for Naijaglobal Logs

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up / log in
2. Click **"New Project"**
3. Fill in:
   - **Organization**: Create one or use existing
   - **Project name**: `naijaglobal-logs`
   - **Database password**: Choose a strong password (save it!)
   - **Region**: Choose closest to Nigeria (e.g. `EU West` or `South Asia`)
4. Click **Create Project** and wait ~2 minutes

## Step 2: Get Your API Keys

1. In your project dashboard, go to **Settings** → **API**
2. Copy these two values:
   - **Project URL** → looks like `https://xxxxx.supabase.co`
   - **anon / public key** → long string starting with `eyJ...`

## Step 3: Add Environment Variables

Create a file called `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxx...
```

## Step 4: Set Up the Database

1. In Supabase dashboard, go to **SQL Editor** → **New query**
2. Copy the entire contents of `supabase/schema.sql` and paste it
3. Click **Run** (or press Ctrl+Enter)
4. Create a **second query**, paste contents of `supabase/balance-function.sql`
5. Click **Run**
6. Create a **third query**, paste contents of `supabase/admin-policies.sql`
7. Click **Run**

This creates:
- ✅ `profiles` table (user accounts)
- ✅ `wallets` table (coin balances)
- ✅ `coin_transactions` table (deposit/purchase/refund history)
- ✅ `products` table (seeded with 8 products)
- ✅ `orders` table
- ✅ Row Level Security policies (read-your-own-data)
- ✅ Write policies (wallet updates, coin transactions, order creation —
  **required for deposits & purchases to work**)
- ✅ Admin read policies (view all orders + customer profiles for `/admin`)
- ✅ Atomic `increment_balance` function for safe balance updates
- ✅ Auto-create profile + wallet on signup

> ⚠️ **Already set up earlier?** If you ran the old schema but never ran
> `admin-policies.sql`, run it now — without it, row-level security blocks
> coin deposits and order creation. (`CREATE POLICY` lines that already exist
> can be skipped.)

## Step 5: Enable Email Auth

1. Go to **Authentication** → **Providers**
2. Make sure **Email** is enabled (it is by default)
3. Optionally disable "Confirm email" for faster testing:
   - Go to **Authentication** → **Settings**
   - Toggle off "Enable email confirmations"

## Step 6: Restart the Dev Server

```bash
npm run dev
```

## That's it! 🎉

- Users can now **sign up / sign in**
- Their **wallet** is created automatically
- **Coin deposits** update the database
- **Purchases** deduct from their wallet balance
- **Orders** are saved with login details
- Everything persists across sessions!
