# System Architecture

## 1. Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Browser (React / Next.js)                    │
│   Server + Client Components · Recharts · Radix-based UI primitives │
└───────────────┬───────────────────────────────────────────┬─────────┘
                │ Server Actions                             │ fetch()
                ▼                                             ▼
┌─────────────────────────────┐               ┌───────────────────────────┐
│ Next.js Server Runtime       │               │ Next.js Route Handlers    │
│ (Vercel Serverless Functions)│               │ /api/* (sync, upload,     │
│ - auth/session               │               │ search, export, AI proxy) │
│ - server actions per module  │               └─────────────┬─────────────┘
└───────────────┬───────────────────────────────────────────┘
                │ supabase-js (RLS-scoped, cookie session)
                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          Supabase (managed)                          │
│  Postgres (RLS on every table) · pgvector · Auth · Storage · Cron    │
└───────────────┬─────────────────────────────────┬────────────────────┘
                │ service-role (server only)        │ signed URLs
                ▼                                    ▼
┌───────────────────────────┐        ┌──────────────────────────────────┐
│ External data sources      │        │ AI providers (server-side only)  │
│ Google Sheets (CSV/API)    │        │ OpenAI / Anthropic / Gemini       │
│ CSV/XLSX upload            │        │ selected by which env key is set  │
└────────────────────────────┘        └──────────────────────────────────┘
```

**Key architectural decisions**

- **No standalone backend.** Every mutation goes through a Next.js Server Action or
  Route Handler running as a Vercel/Netlify serverless function — there is nothing to
  keep running between requests, which is what makes the free tier viable.
- **RLS is the real security boundary**, not the UI. Every table has Row Level
  Security enabled (`supabase/migrations/0010_rls_policies.sql`); the browser's
  Supabase client uses the anon key and a user's session cookie, so even a
  compromised client can only do what that user's role is allowed to do in Postgres
  itself. A `service-role` client (`createServiceRoleClient`) is used only inside
  server-only code (data-source sync, demo-data deletion) that needs to bypass RLS
  for legitimate cross-user operations, and it is never imported into client code.
- **Brands are data, not code.** Every brand-aware query filters by `brand_id`
  (nullable = "all brands" for admins); nothing branches on brand name/slug in
  application logic. Adding brand #5 is one `INSERT` (Settings → Brands), not a
  deploy.
- **AI is provider-agnostic and optional.** `src/lib/ai/provider.ts` picks the first
  configured provider (Anthropic → OpenAI → Gemini) and calls its REST API directly
  with no SDK dependency. If none is configured, every generation workflow still
  completes with a clearly labelled template draft instead of failing — the UI is
  never "half-broken" by a missing key.
- **RAG is real, not decorative.** Approved brand documents are chunked, embedded
  (OpenAI `text-embedding-3-small`) and stored in `knowledge_chunks` with a pgvector
  `ivfflat` index; `match_knowledge_chunks()` performs cosine-similarity retrieval
  server-side, scoped to `brand_id` and `status = 'approved'` only — draft, archived
  and restricted content is excluded at the SQL level, not just hidden in the UI.
- **Dashboards never ship raw rows to the browser.** Every dashboard number comes
  from a Postgres aggregation — either a `SECURITY INVOKER` RPC function
  (`supabase/migrations/0012_dashboard_functions.sql`) or a `count: 'exact', head: true`
  query — so a 50,000-row lead table costs the browser one small JSON payload, not
  50,000 rows.

## 2. Application sitemap

```
/login, /signup                          — public auth
/                                         — Command Centre (executive dashboard)
/leads, /leads/[id]                       — Lead Intelligence
/analytics                                — Website Analytics
/content-studio, /content-studio/[id]     — Content Studio
/blog-studio, /blog-studio/[id]           — Blog Studio
/social-studio, /social-studio/[id]       — Social Media Studio
/video-studio, /video-studio/[id]         — Video Studio
/campaigns, /campaigns/[id]               — Campaigns + UTM builder
/brand-repository                         — Brand profile + brand-scoped files
/assets                                   — Asset Library (all brands)
/calendar                                 — Content Calendar
/reports                                  — Reports + executive summary
/knowledge-base                           — AI Knowledge Base (RAG documents)
/integrations                             — Data sources + service connections
/settings                                 — Profile, Users, Brands, Demo data
```

Every route above lives under the `(app)` route group, which is wrapped by a single
server-rendered layout (`src/app/(app)/layout.tsx`) that resolves the current user,
brand list and notifications once, then renders the sidebar/topbar shell.

## 3. Primary user journeys

1. **Admin bootstrap** — sign up → promoted to Admin via SQL → configures brands,
   invites/promotes teammates, connects a Google Sheet, sets an AI provider key.
2. **Marketing Manager — lead triage** — opens Command Centre → switches brand →
   sees follow-ups-required count → drills into Lead Intelligence → filters by
   status → inline-updates status/owner → adds a note.
3. **Marketing Executive — content production** — Blog Studio → fills a brief →
   gets an SEO-scored draft → runs "Improve SEO" / "Shorten" actions → submits for
   review.
4. **Marketing Manager — approval** — reviews submitted content → approves (which
   locks it and snapshots a version) or requests changes.
5. **Admin — data connection** — Integrations → Add data source → pastes a
   published CSV URL → previews 20 rows → maps columns → saves → syncs → sees
   row counts flow into Lead Intelligence / Website Analytics immediately.
6. **Any role — reporting** — Reports → picks a date range → reads the factual
   executive summary → optionally generates AI recommendations (explicitly
   labelled as suggestions) → exports CSV or prints to PDF.

## 4. Phased implementation plan (as built)

| Phase | Scope | Status |
|---|---|---|
| 1. Foundation | Auth, roles, brands, nav, dashboard layout, schema, Sheets connector, lead dashboard/table, analytics dashboard, deploy config | **Done** |
| 2. Content Operations | Content Studio, Blog Studio, Social Studio, brand profiles, approval workflow, calendar | **Done** (calendar: list view only) |
| 3. AI & Knowledge Base | Provider-agnostic AI layer, brand-grounded generation, file ingestion, vector search, RAG, generation history | **Done** (PDF/DOCX extraction pending) |
| 4. Campaigns & Assets | Campaign management, asset library, UTM builder, reports, exports | **Done** |
| 5. Advanced Integrations | GA4 API, Search Console, CRM, ad platforms, social publishing, video-gen APIs | **Scaffolded** — visible "coming soon" placeholders in Integrations, not implemented |

See `README.md` §11 for the specific, itemised list of what is fully functional
versus intentionally simplified in this build.
