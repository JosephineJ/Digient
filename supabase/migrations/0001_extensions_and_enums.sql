-- Marketing Command Centre — schema bootstrap
-- Extensions, enum types and shared helper functions used by every later migration.

create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "pg_trgm";    -- fuzzy/ILIKE search indexes
create extension if not exists vector;       -- pgvector, used by knowledge_chunks (0008)

-- ---------------------------------------------------------------------------
-- Enum types
-- ---------------------------------------------------------------------------

create type app_role as enum ('admin', 'marketing_manager', 'marketing_executive', 'viewer');

create type lead_status as enum (
  'new', 'contacted', 'qualified', 'in_progress', 'follow_up_required',
  'demo_scheduled', 'proposal_sent', 'negotiation', 'won', 'lost',
  'junk', 'no_response', 'duplicate', 'unqualified'
);

create type lead_priority as enum ('low', 'medium', 'high', 'urgent');

create type data_source_type as enum ('leads', 'analytics', 'campaign_performance', 'social_performance', 'custom');
create type data_source_method as enum ('csv_url', 'google_sheets_api', 'csv_upload', 'xlsx_upload', 'manual');
create type sync_status as enum ('success', 'error', 'running', 'never_run');

create type campaign_status as enum ('planning', 'draft', 'awaiting_approval', 'scheduled', 'active', 'paused', 'completed', 'cancelled');

create type content_status as enum ('idea', 'brief', 'draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'published', 'updating_required', 'archived');

create type approval_status as enum ('pending', 'approved', 'changes_requested', 'rejected');

create type calendar_item_type as enum ('blog', 'social_post', 'email', 'video', 'campaign', 'event', 'website_update', 'advertisement', 'newsletter');

create type asset_approval_status as enum ('draft', 'pending_review', 'approved', 'restricted', 'archived');

create type knowledge_status as enum ('approved', 'draft', 'archived', 'restricted');

create type notification_type as enum ('approval_request', 'deadline', 'sync_failure', 'sync_success', 'mention', 'system');

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function set_updated_at is 'Generic BEFORE UPDATE trigger to keep updated_at current.';
