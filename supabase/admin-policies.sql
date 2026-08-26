-- Run this in Supabase SQL Editor to allow product management
-- (Allows inserts, updates, deletes on products table)

-- Allow anyone to insert products (you can restrict this later with admin roles)
CREATE POLICY "Allow insert products"
  ON public.products FOR INSERT
  WITH CHECK (TRUE);

-- Allow anyone to update products
CREATE POLICY "Allow update products"
  ON public.products FOR UPDATE
  USING (TRUE);

-- Allow anyone to delete products
CREATE POLICY "Allow delete products"
  ON public.products FOR DELETE
  USING (TRUE);

-- Also allow wallet and transaction inserts (needed for coin deposits & purchases)
CREATE POLICY "Allow insert wallets"
  ON public.wallets FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Allow update wallets"
  ON public.wallets FOR UPDATE
  USING (TRUE);

CREATE POLICY "Allow insert transactions"
  ON public.coin_transactions FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Allow insert orders"
  ON public.orders FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Allow update orders"
  ON public.orders FOR UPDATE
  USING (TRUE);

-- Allow admins (client-side admin key flow) to view all orders
-- NOTE: permissive on purpose, matching the other admin policies above —
-- anyone holding the anon key can read orders. Tighten with Supabase admin
-- roles / service-role backend when the store grows.
CREATE POLICY "Allow view all orders"
  ON public.orders FOR SELECT
  USING (TRUE);

-- Admins view customer names/emails embedded in order queries
-- (PostgREST applies RLS to embedded relations too)
CREATE POLICY "Allow view all profiles"
  ON public.profiles FOR SELECT
  USING (TRUE);

-- Allow admins to update transaction status (verify/reject pending coin deposits)
CREATE POLICY "Allow update transactions"
  ON public.coin_transactions FOR UPDATE
  USING (TRUE);
