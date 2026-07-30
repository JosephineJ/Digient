# Database Schema

Full source of truth: `supabase/migrations/*.sql` (run in filename order). This is a
written summary — the SQL is the spec.

All tables use `uuid` primary keys (`gen_random_uuid()`), `created_at`/`updated_at`
timestamps (auto-maintained by a shared `set_updated_at()` trigger), and — where the
row can be user-deleted — a nullable `deleted_at` for soft delete. Brand-scoped tables
carry `brand_id`. Row Level Security is enabled on every table (`0010_rls_policies.sql`).

## Migration files

| File | Contents |
|---|---|
| `0001_extensions_and_enums.sql` | `pgcrypto`, `pg_trgm`, `vector` extensions; every enum type; shared `set_updated_at()` trigger |
| `0002_core_tables.sql` | `brands`, `brand_profiles`, `user_profiles`; the `handle_new_user` signup trigger; role/brand-access helper functions (`current_app_role`, `has_brand_access`, `is_admin`, …); the anti-privilege-escalation trigger |
| `0003_data_sources.sql` | `data_sources`, `sync_logs`, `integrations` |
| `0004_campaigns.sql` | `campaigns`, `campaign_utm_links` |
| `0005_leads.sql` | `leads`, `lead_activities`, `lead_notes`, `lead_status_config`, automatic status-change logging trigger |
| `0006_analytics.sql` | `analytics_daily`, `analytics_pages`, `analytics_sources` |
| `0007_files.sql` | `folders`, `files`, `file_versions` (Asset Library / Brand Repository) |
| `0008_content.sql` | `content_templates`, `content_items`, `blog_posts`, `social_posts`, `video_projects`, `content_versions`, `approvals`, `content_calendar` |
| `0009_knowledge_and_logs.sql` | `knowledge_documents`, `knowledge_chunks` (pgvector), `match_knowledge_chunks()`, `generated_outputs`, `notifications`, `audit_logs` |
| `0010_rls_policies.sql` | RLS enablement + policies for every table above |
| `0011_storage.sql` | The private `assets` Storage bucket + its access policies |
| `0012_dashboard_functions.sql` | `SECURITY INVOKER` RPC functions used by every dashboard so aggregation happens in Postgres, not the browser |

## Design notes / deliberate simplifications

- **Polymorphic association, not per-type foreign keys.** `content_versions`,
  `approvals` and `generated_outputs` reference `(content_type, content_id)` pairs
  rather than a table-specific FK, because one version/approval/audit trail needs to
  cover four different content tables uniformly. Referential integrity for the pair
  is enforced in application code (`src/app/actions/*.ts`), which is the standard
  trade-off for polymorphic associations in Postgres.
- **Tags are `text[]`, not a join table.** `leads.tags` and `files.tags` are plain
  arrays with a GIN index, rather than a `lead_tags`/`asset_tags` many-to-many table —
  simpler for a tag list that's typically small and free-text.
- **`lead_status` is a fixed Postgres enum**, not a freely-editable table, so the
  dashboards, RLS policies and TypeScript types can all rely on the same closed set.
  `lead_status_config` exists alongside it purely for display label/colour/ordering,
  and is what Settings → Lead statuses reads.
- **The vector column is 1536-dimensional** to match OpenAI's
  `text-embedding-3-small`. If you configure a different embeddings model, update
  the `vector(1536)` column definition in `0009_knowledge_and_logs.sql` accordingly.

## Row Level Security pattern

Every table follows one consistent pattern:

- **SELECT** — gated by `has_brand_access(brand_id)` (null `brand_access` on a user =
  access to all brands, otherwise an explicit allow-list).
- **INSERT/UPDATE** — gated by a role-check helper (`can_write_content()`,
  `can_manage_campaigns()`, `is_admin()`, …) *and* brand access.
- **DELETE** — hard delete is Admin-only everywhere; soft delete (`deleted_at`) goes
  through the same UPDATE policy as any other edit.

Two security-relevant details worth knowing if you extend the schema:

1. **Role changes require a trigger, not just RLS.** RLS's `USING`/`WITH CHECK`
   clauses can't compare a row's *old* value to its *new* value within one policy, so
   a naive "users can update their own profile" policy would also let a user rewrite
   their own `role` column. `prevent_self_role_escalation()` (in
   `0002_core_tables.sql`) closes that gap with an explicit old-vs-new check.
2. **New sign-ups never get a role from client-supplied metadata.** `handle_new_user()`
   hardcodes `'viewer'` rather than reading `raw_user_meta_data->>'role'`, because that
   field is attacker-controlled at the public sign-up API.
