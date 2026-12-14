# SPORTIVA — Full Stack Sports E-Commerce Platform

A production-oriented, bilingual (**Arabic RTL / English LTR**) Full Stack e-commerce platform for sportswear, athletic footwear, gym equipment, accessories, and sports nutrition, optimized for the Egyptian market (`EGP`, Egyptian governorates, Cash on Delivery) with multi-region currency extensibility (`SAR`).

## Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript (strict mode), Tailwind CSS v4, Framer Motion, Lucide React
- **State & Validation:** Zustand (persisted cart), TanStack Query, React Hook Form, Zod
- **Backend & Database:** Supabase (PostgreSQL, Auth with SSR cookies, Storage, Row Level Security, Atomic RPC functions)
- **Hosting:** Vercel + Supabase Cloud

## Architecture & Key Engineering Decisions

- **Server-First Rendering:** Storefront, product catalog, customer account, and admin dashboard use Server Components by default, keeping client JavaScript minimal.
- **Zero Client Trust:** Prices, discounts, coupon eligibility, shipping fees, and totals are always computed and validated on the server. Order creation executes inside an atomic PostgreSQL function (`create_order_atomic`) with `FOR UPDATE` row locking on inventory and `idempotency_key` deduplication.
- **Role-Based Access Control:** Admin privileges live in an isolated `user_roles` table verified on the server via `requireAdmin()` / `assertAdminAction()` and enforced at the database level via `public.is_admin()` RLS policies.
- **Bilingual RTL/LTR Localization:** Cookie-persisted locale (`ar` / `en`) sets `<html lang dir>` on the server with logical CSS properties (`ps-`, `pe-`, `start-`, `end-`) and dedicated fonts (`Cairo` / `Inter`).

## Database Schema Overview

Versioned SQL migrations in `supabase/migrations/`:
1. `0001_enums_and_helpers.sql` — Custom PostgreSQL enums and `handle_updated_at()` trigger
2. `0002_users_roles_addresses.sql` — `profiles`, `user_roles`, `addresses`, `is_admin()`, and signup trigger
3. `0003_catalog_and_inventory.sql` — `categories`, `brands`, `products`, `product_images`, `product_variants`, `inventory`
4. `0004_orders_coupons_payments.sql` — `coupons`, `orders`, `order_items`, `coupon_redemptions`, `payments`
5. `0005_wishlist_reviews_newsletter.sql` — `wishlists`, `wishlist_items`, `reviews`, `newsletter_subscribers`
6. `0006_rls_policies.sql` — Strict Row Level Security policies across all 18 tables
7. `0007_storage_buckets.sql` — `products` & `categories` Storage buckets with MIME/size limits and admin-only write policies
8. `0008_order_rpc_function.sql` — Atomic `create_order_atomic` RPC function

## Environment Variables

Copy `.env.example` to `.env.local` and provide your Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-secret-or-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> Never expose `SUPABASE_SERVICE_ROLE_KEY` to client code or commit `.env.local`.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run SQL migrations (`0001` through `0008`) and `supabase/seed.sql` in your Supabase SQL Editor.
3. Generate Supabase TypeScript types:
   ```bash
   npx supabase gen types typescript --project-id <YOUR_PROJECT_ID> --schema public > src/types/database.ts
   ```
4. Verify TypeScript, lint, and production build:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

## Deployment (Vercel + Supabase Cloud)

1. Push the repository to GitHub (`.env.local` is ignored by `.gitignore`).
2. Import the repository in Vercel and configure the 4 environment variables (`NEXT_PUBLIC_SITE_URL` set to your Vercel production URL).
3. In Supabase Dashboard -> **Authentication -> URL Configuration**, add your Vercel production URL and `https://<your-domain>/auth/callback` to **Redirect URLs**.