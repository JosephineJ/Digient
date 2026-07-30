-- Brands, brand profiles and user profiles.
-- Brands are data, not code: new brands are added with an INSERT, never a code change.

create table brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text,
  description text,
  website text,
  accent_color text default '#2563eb',
  logo_url text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_brands_updated_at before update on brands
  for each row execute function set_updated_at();

create table brand_profiles (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade unique,
  company_description text,
  products_services text,
  target_audience text,
  industries text,
  target_countries text[],
  brand_tone text,
  approved_terminology text[],
  restricted_terminology text[],
  main_ctas text[],
  differentiators text,
  competitors text[],
  seo_keywords text[],
  social_media_guidelines text,
  visual_guidelines text,
  compliance_notes text,
  sample_approved_content text,
  claims_allowed text[],
  claims_disallowed text[],
  ai_system_instructions text,
  requires_medical_disclaimer boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_brand_profiles_updated_at before update on brand_profiles
  for each row execute function set_updated_at();

-- Extends Supabase auth.users with app-level role & brand scoping.
create table user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  role app_role not null default 'viewer',
  -- null = access to all brands (typically admins); otherwise explicit allow-list
  brand_access uuid[],
  avatar_url text,
  job_title text,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_user_profiles_updated_at before update on user_profiles
  for each row execute function set_updated_at();

create index idx_user_profiles_role on user_profiles(role);

-- Security: the RLS UPDATE policy on user_profiles (0010) has to let users edit
-- their own row (name, avatar, job title) using `id = auth.uid()`, but RLS's
-- USING/WITH CHECK clauses can't compare old vs new values within one policy,
-- so that policy alone can't stop a user from also rewriting their own `role`
-- or `brand_access`. This trigger closes that gap: only an admin may change
-- either column; everyone else's edit is rejected if they try.
create or replace function prevent_self_role_escalation()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Only an admin can change a user role';
    end if;
    if new.brand_access is distinct from old.brand_access then
      raise exception 'Only an admin can change brand access';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_user_profiles_prevent_escalation before update on user_profiles
  for each row execute function prevent_self_role_escalation();

-- Auto-create a profile row whenever a new auth user signs up.
-- Security: role is intentionally NEVER read from raw_user_meta_data. That field
-- is client-controlled at signup time, so trusting it would let anyone self-assign
-- 'admin' via the public signup API. Every new account starts as 'viewer'; an
-- existing admin must promote them from Settings > Users (UPDATE user_profiles,
-- which is itself gated by the admin-only RLS policy in 0010).
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.user_profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    'viewer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- Role / brand-access helper functions used throughout RLS policies (0999)
-- ---------------------------------------------------------------------------

create or replace function current_app_role()
returns app_role
language sql
stable
security definer set search_path = public
as $$
  select role from user_profiles where id = auth.uid();
$$;

create or replace function has_brand_access(target_brand_id uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select
    target_brand_id is null
    or coalesce(
      (select brand_access is null or target_brand_id = any(brand_access)
       from user_profiles where id = auth.uid()),
      false
    );
$$;

create or replace function is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select current_app_role() = 'admin';
$$;

create or replace function can_write_content()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select current_app_role() in ('admin', 'marketing_manager', 'marketing_executive');
$$;

create or replace function can_manage_campaigns()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select current_app_role() in ('admin', 'marketing_manager');
$$;
