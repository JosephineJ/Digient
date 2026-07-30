# Marketing Command Centre

A centralised marketing operations platform for lead analytics, website performance,
content creation, social media, campaigns, and brand-specific repositories — built for
Digient, OptiKPI, Bookzzy and Craft32 Dental, with new brands addable as data (no code
changes required).

Runs entirely on free/low-cost serverless infrastructure: **Next.js + Supabase +
Vercel**, no traditional always-on server required.

---

## 1. Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 |
| UI components | Hand-rolled shadcn/ui-style components on Radix primitives + Lucide icons |
| Charts | Recharts + lightweight custom bar-list/funnel components |
| Backend | Next.js Server Actions + Route Handlers (no separate server) |
| Database | Supabase Postgres (RLS, pgvector) |
| Auth | Supabase Auth (email/password) |
| Storage | Supabase Storage (private bucket, signed URLs) |
| AI | Provider-agnostic layer — OpenAI / Anthropic / Google Gemini, switchable via env vars |
| Deployment | Vercel (preferred) or Netlify |

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full system architecture,
sitemap, user journeys and phased build plan, and [`docs/SCHEMA.md`](docs/SCHEMA.md)
for the database schema.

## 2. Quick start

```bash
npm install
cp .env.example .env.local   # fill in Supabase keys — see docs/SUPABASE_SETUP.md
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`. Create the first
account from `/signup`, then promote it to Admin (see step 4 below). Without
Supabase configured, the login page shows a setup notice instead of failing silently.

## 3. Database setup

Full walkthrough: [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md). Short version:

1. Create a free Supabase project.
2. Run every file in `supabase/migrations/` **in filename order** against it
   (Supabase SQL editor, `supabase db push`, or `psql`).
3. Optionally run `supabase/seed.sql` to load clearly-labelled demo data for
   all four brands (leads, analytics, campaigns, blog/social drafts, calendar).
4. Copy your Project URL / anon key / service role key into `.env.local`.

All 12 migration files and the seed script have been validated end-to-end against a
local Postgres 16 + pgvector instance during development.

## 4. Creating the first administrator

Sign-up always creates a **Viewer** account — role escalation is blocked at the
database trigger level (see `supabase/migrations/0002_core_tables.sql`), so there is
no self-service path to Admin from the UI. To bootstrap your first Admin:

1. Sign up normally at `/signup`.
2. In the Supabase SQL editor, run:
   ```sql
   update user_profiles set role = 'admin' where email = 'you@yourcompany.com';
   ```
3. Refresh the app — you now have Admin access and can promote further users from
   **Settings → Users**.

## 5. Google Sheets integration

See [`docs/GOOGLE_SHEETS.md`](docs/GOOGLE_SHEETS.md). Three supported methods, from
simplest to most capable:

1. **CSV upload** — no setup, works immediately.
2. **Published CSV URL** — File → Share → Publish to web → CSV. Free, read-only, no API key.
3. **Google Sheets API** — set `GOOGLE_SHEETS_API_KEY`, works for "Anyone with the link" sheets.

Column mapping, connection testing, preview, manual/refresh sync and sync history are
all in **Integrations → Data sources**.

## 6. AI provider setup

See [`docs/AI_PROVIDERS.md`](docs/AI_PROVIDERS.md). Set **one** of `OPENAI_API_KEY`,
`ANTHROPIC_API_KEY`, or `GOOGLE_GEMINI_API_KEY` — the app auto-selects in that priority
order. With none set, every generation workflow still works end-to-end using a clearly
labelled non-AI template draft, so the UI is never broken by missing keys.

## 7. Deployment

### Vercel (preferred)
```bash
vercel
```
Add all variables from `.env.example` in Project Settings → Environment Variables,
then redeploy. See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for cron/scheduled sync notes.

### Netlify
Works via `@netlify/plugin-nextjs` (auto-detected). Same environment variables.
Netlify Scheduled Functions replace Vercel Cron for scheduled data-source sync — see
`docs/DEPLOYMENT.md`.

## 8. Roles & permissions

Four roles — Admin, Marketing Manager, Marketing Executive, Viewer — enforced at
**three layers**: UI (hide/disable), server actions (`requirePermission`), and the
database (Postgres RLS). Full matrix in [`docs/ROLES.md`](docs/ROLES.md).

## 9. Demo data

`supabase/seed.sql` loads realistic, clearly-labelled (`is_demo = true`) sample data —
35 leads, 2 campaigns, 30 days of analytics, blog/social/video drafts and calendar
items per brand. Delete it all in one click from **Settings → Demo data** without
touching live/imported records.

## 10. Error handling & data backup

See [`docs/ERROR_HANDLING.md`](docs/ERROR_HANDLING.md) and
[`docs/BACKUP_EXPORT.md`](docs/BACKUP_EXPORT.md).

## 11. Build status — what's implemented

**Phase 1 (Foundation) — complete and fully functional:** auth, RBAC, brand
management, navigation shell, Command Centre dashboard, database schema (30+ tables,
RLS on every table), Google Sheets/CSV connector, Lead Intelligence (dashboard +
advanced table + detail page + data quality), Website Analytics dashboard, deployment
config.

**Phase 2 (Content Operations) — functional:** Content Studio, Blog Studio (with SEO
checklist), Social Media Studio, brand AI profiles for all 4 brands, approval
workflow with version locking, Content Calendar (list view).

**Phase 3 (AI & Knowledge Base) — functional:** provider-agnostic AI layer
(OpenAI/Anthropic/Gemini) with graceful template fallback, brand-grounded system
prompts, pgvector-based RAG retrieval (requires `OPENAI_API_KEY` for embeddings),
prompt/output/version audit log (`generated_outputs`).

**Phase 4 (Campaigns & Assets) — functional:** campaign management, UTM builder,
Asset Library + Brand Repository (Supabase Storage, signed URLs, duplicate
detection), Reports (executive summary + AI-labelled recommendations + CSV/print
export).

**Phase 5 (Advanced Integrations) — scaffolded, clearly labelled "Coming soon":**
direct GA4 API, Search Console, Meta/Google Ads, LinkedIn/YouTube publishing,
Zoho/HubSpot, Mailchimp, Canva, Slack. Placeholders visible in Integrations, not
hidden or faked.

Documented simplifications made to fit a single build pass (see inline code comments
at each site for the specific trade-off): content editor is a plain text/markdown
editor rather than a rich WYSIWYG; PDF/DOCX text extraction for the Knowledge Base
is not yet implemented (paste extracted text, or upload `.txt`/`.md`); calendar
month/week grid and drag-and-drop scheduling are not yet built (list view only);
saved table views are not yet persisted server-side.

## 12. Scale target

Built for server-side pagination, database-level aggregation (Postgres RPC
functions, not client-side loops) and indexed queries throughout, to stay
responsive at the spec's target scale: 50,000 leads, 100,000 analytics rows,
10,000 content records, 5,000 assets.
