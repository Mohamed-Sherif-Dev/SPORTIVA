-- Enable pgcrypto for UUID generation if needed
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User roles
CREATE TYPE public.user_role AS ENUM ('customer', 'admin');

-- Order lifecycle statuses
CREATE TYPE public.order_status AS ENUM (
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
);

-- Payment methods (COD active initially; online methods ready for future integration)
CREATE TYPE public.payment_method AS ENUM ('cod', 'online_card', 'wallet');

-- Payment statuses
CREATE TYPE public.payment_status AS ENUM (
  'pending',
  'paid',
  'failed',
  'refunded'
);

-- Coupon discount types
CREATE TYPE public.discount_type AS ENUM ('percentage', 'fixed');

-- Reusable trigger function to automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;