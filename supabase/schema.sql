-- =============================================
-- NAIJAGLOBAL LOGS — SUPABASE DATABASE SCHEMA
-- =============================================
-- Run this in your Supabase SQL Editor
-- (Dashboard → SQL Editor → New query → Paste → Run)
-- =============================================

-- 1. PROFILES TABLE (extends auth.users)
-- =============================================
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  phone TEXT,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. WALLETS TABLE (coin balances)
-- =============================================
CREATE TABLE public.wallets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  balance INTEGER DEFAULT 0 NOT NULL CHECK (balance >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create wallet on profile creation
CREATE OR REPLACE FUNCTION public.handle_new_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.wallets (user_id, balance)
  VALUES (NEW.id, 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_profile();


-- 3. COIN TRANSACTIONS TABLE (deposit, purchase, refund history)
-- =============================================
CREATE TABLE public.coin_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('deposit', 'purchase', 'refund')),
  amount INTEGER NOT NULL, -- positive for deposit/refund, negative for purchase
  description TEXT NOT NULL,
  status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'failed')),
  order_id TEXT, -- links to orders table
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_coin_transactions_user ON public.coin_transactions(user_id);


-- 4. PRODUCTS TABLE
-- =============================================
CREATE TABLE public.products (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL, -- in NGC
  stock INTEGER DEFAULT 0,
  rating NUMERIC(2,1) DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  badge TEXT,
  features JSONB DEFAULT '[]',
  icon TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


-- 5. ORDERS TABLE
-- =============================================
CREATE TABLE public.orders (
  id TEXT PRIMARY KEY, -- e.g. NGL-2608431
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  product_id TEXT REFERENCES public.products(id),
  product_title TEXT NOT NULL,
  platform TEXT NOT NULL,
  price INTEGER NOT NULL, -- NGC paid
  quantity INTEGER DEFAULT 1,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'delivered', 'cancelled')),
  login_details JSONB, -- { email, password, recovery }
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_user ON public.orders(user_id);


-- 6. ROW LEVEL SECURITY (RLS)
-- =============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Wallets: users can view their own wallet
CREATE POLICY "Users can view own wallet"
  ON public.wallets FOR SELECT
  USING (auth.uid() = user_id);

-- Coin transactions: users can view their own transactions
CREATE POLICY "Users can view own transactions"
  ON public.coin_transactions FOR SELECT
  USING (auth.uid() = user_id);

-- Products: anyone can view active products
CREATE POLICY "Anyone can view active products"
  ON public.products FOR SELECT
  USING (active = TRUE);

-- Orders: users can view their own orders
CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);


-- 7. SEED PRODUCTS
-- =============================================
INSERT INTO public.products (id, platform, title, description, price, stock, rating, reviews, badge, features, icon) VALUES
('usa-facebook-0-100', 'Facebook', 'USA Facebook · 0–100 friends · 2025/2026', 'Fresh profiles with complete login details and page-creation access.', 1500, 267, 4.9, 126, 'Popular', '["Login email + password", "Full profile access", "Page creation enabled", "0–100 friends", "USA IP origin"]', 'f'),
('instagram-5-7yr-2fa', 'Instagram', 'Instagram profile · 5–7 years · 2FA', 'Aged starter profile with secure two-factor authentication details.', 3000, 34, 4.8, 89, 'Hot', '["Login credentials", "2FA backup codes", "5–7 year aged account", "Email access included", "Recovery info provided"]', '◎'),
('x-starter-2024', 'X (Twitter)', 'X account · 2024/2025 · Starter profile', 'Clean starter account, supplied with login and recovery information.', 2400, 63, 4.7, 72, 'Best value', '["Login email + password", "Recovery email access", "Clean history", "2024/2025 created", "Starter profile"]', '𝕏'),
('linkedin-starter', 'LinkedIn', 'LinkedIn profile · Complete starter setup', 'Professional profile with a clean dashboard and complete access.', 5500, 18, 4.9, 51, 'Verified', '["Full profile access", "Clean dashboard", "Professional setup", "Email + password", "Recovery details"]', 'in'),
('facebook-aged-1000', 'Facebook', 'USA Facebook · 500–1K friends · Aged 2020+', 'Established profiles with existing friend networks and marketplace access.', 4500, 42, 4.8, 64, NULL, '["500–1K friends", "Marketplace enabled", "Aged since 2020+", "Full login details", "Page & group access"]', 'f'),
('instagram-10yr', 'Instagram', 'Instagram profile · 10+ years · Verified email', 'Premium aged account with verified email and organic-looking history.', 6000, 12, 4.9, 38, 'Premium', '["10+ year aged account", "Verified email", "Organic post history", "Full credentials", "Recovery options"]', '◎'),
('tiktok-starter', 'TikTok', 'TikTok account · Starter · 2024/2025', 'Clean TikTok profile ready for content creation and growth.', 2000, 55, 4.6, 47, NULL, '["Login credentials", "Clean account", "2024/2025 created", "Email access", "No violations"]', '♪'),
('snapchat-starter', 'Snapchat', 'Snapchat account · Aged · Verified', 'Verified Snapchat account with clean snap score and history.', 1800, 29, 4.5, 33, NULL, '["Login details", "Verified account", "Clean snap score", "Email access", "Recovery info"]', '◉');
