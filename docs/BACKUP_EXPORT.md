# Data Backup & Export

## Application-level exports (no database access needed)

| What | Where | Format |
|---|---|---|
| Leads (filtered) | Lead Intelligence → Export CSV button, or `GET /api/leads/export` with the same filter query params | CSV |
| Content draft | Any Content/Blog Studio detail page → Export buttons | `.txt` / `.md` |
| Reports | Reports page → Export leads CSV, Print / Save as PDF (browser print dialog) | CSV, PDF (via print) |
| Assets | Asset Library / Brand Repository → Download button on any file card | Original file, via a 15-minute signed URL |

CSV exports open directly in Excel/Google Sheets, so a dedicated `.xlsx` export
path is not implemented separately — the CSV *is* the "Excel export" in practice
for every export button in this build.

## Database-level backup (Supabase)

Supabase Postgres projects support:

- **Point-in-time recovery** (Pro plan and above) — configurable retention window.
- **Daily automatic backups** (all paid plans) — restorable from the Supabase
  dashboard under Database → Backups.
- **Manual `pg_dump`** at any time, on any plan:
  ```bash
  pg_dump "$DATABASE_URL" -F c -f backup-$(date +%F).dump
  ```
  Restore with:
  ```bash
  pg_restore -d "$DATABASE_URL" --clean --if-exists backup-2026-07-30.dump
  ```
- **Storage bucket backup** — the `assets` bucket is not included in a `pg_dump`
  (it's object storage, not a table). Use the Supabase CLI or the Storage API to
  list and download objects if you need a full asset backup outside of Supabase's
  own infrastructure redundancy.

## What "delete demo data" does and doesn't affect

Settings → Demo data deletes only rows flagged `is_demo = true` across leads,
campaigns, analytics, content, calendar items, files and knowledge documents (see
`src/app/actions/settings.ts` → `deleteAllDemoData`). It never touches rows without
that flag, so it is safe to run against a database that already has live, imported
data mixed in — demo and live data are never merged without the visible "Demo" badge
that appears throughout the UI wherever `is_demo` is true.

## Recommended cadence

For a production deployment, enable Supabase's paid-tier point-in-time recovery, or
schedule a nightly `pg_dump` via a CI job / cron against `DATABASE_URL`, and store
the dump somewhere outside Supabase (e.g. encrypted in your own object storage) for
defence-in-depth.
