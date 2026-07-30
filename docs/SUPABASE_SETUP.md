# Supabase Setup Guide

## 1. Create a project

1. Go to [supabase.com](https://supabase.com) → New Project (free tier is sufficient
   to start).
2. Note your **Project URL** and **anon public key** (Project Settings → API) —
   these go in `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Also copy the **service_role key** (same page) into `SUPABASE_SERVICE_ROLE_KEY`.
   This key bypasses RLS — it is used only in server-only code
   (`src/lib/supabase/server.ts` → `createServiceRoleClient`) and must never be
   prefixed `NEXT_PUBLIC_` or referenced from a Client Component.

## 2. Run the migrations

Pick one:

**Option A — SQL Editor (simplest, no CLI required)**
Open Supabase → SQL Editor → paste and run each file in `supabase/migrations/` **in
filename order** (`0001_...` through `0012_...`).

**Option B — Supabase CLI**
```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

**Option C — psql**
```bash
psql "$DATABASE_URL" -f supabase/migrations/0001_extensions_and_enums.sql
# ...repeat in order through 0012_dashboard_functions.sql
```

All 12 files were validated against a local Postgres 16 + pgvector instance during
development (see commit history) — they run cleanly start to finish, in order, on a
fresh Supabase project.

## 3. Enable pgvector

Supabase projects have the `vector` extension available by default; migration
`0001_extensions_and_enums.sql` runs `create extension if not exists vector;` for you.
If your project predates pgvector availability, enable it manually first: Database →
Extensions → search "vector" → Enable.

## 4. Load demo data (optional but recommended)

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```
Or paste it into the SQL Editor. This is safe to run once; it inserts brands +
brand profiles (`on conflict do nothing`) and demo leads/campaigns/analytics/content
flagged `is_demo = true`, removable in one click from Settings → Demo data.

## 5. Storage bucket

Migration `0011_storage.sql` creates a **private** `assets` bucket with a 25MB
per-file limit and an allow-list of MIME types, plus policies so any authenticated
user can read/write and only Admins can delete. The app never generates public
URLs — every download/preview goes through a short-lived signed URL
(`src/lib/storage.ts` → `getSignedUrl`, 15–60 minute expiry).

## 6. Auth configuration

- Email/password auth is enabled by default on new Supabase projects — no change
  needed.
- Under Authentication → URL Configuration, set your **Site URL** to your deployed
  app URL (or `http://localhost:3000` for local dev) so email confirmation links
  redirect correctly.
- Email confirmations are on by default; disable them in Authentication → Providers
  → Email if you want instant sign-up during local testing (not recommended for a
  live deployment).

## 7. Verify

Sign up at `/signup`, confirm the account row appears with `role = 'viewer'` in
`user_profiles`, then promote it to admin as described in the main `README.md` §4.
