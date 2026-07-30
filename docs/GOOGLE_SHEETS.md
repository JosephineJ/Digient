# Google Sheets Integration Guide

The Google Sheets connector lives at **Integrations → Data sources → Add data
source**. It supports three connection methods; pick based on how much setup you
want to do.

## Method 1 — Manual CSV/Excel upload (zero setup)

1. Add data source → Method: "Manual CSV upload" or "Manual Excel upload".
2. Save the connector.
3. On its card, click **Upload & sync**, choose the exported `.csv`/`.xlsx` file.
4. Repeat whenever you want to refresh — there's no live connection, so this is
   entirely manual but requires no Google-side configuration at all.

## Method 2 — Published CSV URL (recommended default)

No API key required; the sheet's owner controls what's shared.

1. In Google Sheets: **File → Share → Publish to web**.
2. Choose the specific sheet/tab, set format to **CSV**, click Publish.
3. Copy the generated URL (looks like
   `https://docs.google.com/spreadsheets/d/e/.../pub?gid=0&single=true&output=csv`).
4. In the app: Add data source → Method: "Published CSV URL" → paste it → Test
   connection & preview.

This is read-only and refreshes whenever you click **Sync now** — the app fetches
the live published CSV each time (no caching of stale data, but also no API quota
concerns).

## Method 3 — Google Sheets API (for private/live sheets)

Use this when the sheet shouldn't be published to the web, or you want the sheet
to remain fully private.

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project
   (or reuse one) and enable the **Google Sheets API**.
2. Create an **API key** (APIs & Services → Credentials → Create Credentials → API
   key). Restrict it to the Google Sheets API for safety.
3. Set `GOOGLE_SHEETS_API_KEY` in your environment (`.env.local` and your
   Vercel/Netlify project settings) and redeploy.
4. Share the Google Sheet with **"Anyone with the link can view"** — an API key
   alone can only read publicly-viewable sheets; it cannot access sheets restricted
   to specific accounts (that would require OAuth or a service account with domain
   delegation, which is out of scope for this simpler key-based flow).
5. In the app: Add data source → Method: "Google Sheets API" → paste the sheet URL
   or ID and the worksheet/tab name → Test connection & preview.

> For sheets that must stay restricted to specific Google accounts (no "anyone with
> the link"), use a Google service account with domain-wide delegation instead — this
> requires extending `src/lib/integrations/parse.ts` (`fetchViaApiKey`) with a
> service-account JWT flow, documented as a Phase 5 enhancement.

## Column mapping

After a successful test connection, the app shows a preview of your columns and
auto-suggests a mapping by fuzzy name match (e.g. a column literally named
"Full Name" maps to `full_name` automatically). Review and adjust the mapping, then
Save & connect. The mapping is stored on the data source (`data_sources.column_mapping`
jsonb) and reused on every subsequent sync — you only map once.

## Sync behaviour

- **Manual** — click "Sync now" / "Upload & sync" whenever you want fresh data.
- Every sync writes a row to `sync_logs` (status, rows processed/inserted/updated/
  failed, error message) — visible via "Sync history" on each data source's card.
- Leads are **upserted** by `(data_source_id, external_row_id)` — the app uses your
  mapped "Lead ID" column if present, otherwise falls back to email, otherwise the
  row's position — so re-syncing the same sheet updates existing leads instead of
  duplicating them.
- Analytics rows are upserted by `(brand_id, website, date, country, device_category)`.
- The connector does **not** currently support Vercel Cron / scheduled background
  sync out of the box (see `docs/DEPLOYMENT.md` for how to add that) — "sync on
  dashboard open" and "manual" are the two schedules implemented today; scheduled
  options are stored on the data source (`refresh_schedule`) for future wiring.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| "The URL returned an HTML page instead of CSV" | Sheet isn't published, or the link is a normal share link, not a `pub?...output=csv` link | Re-publish via File → Share → Publish to web, format CSV |
| "GOOGLE_SHEETS_API_KEY is not configured" | Trying the API method without the env var set | Set the env var and redeploy, or use the CSV URL method instead |
| Rows synced but leads look wrong | Column mapping incomplete | Reopen the data source and re-check the mapping — unmapped fields are simply left blank, they don't error |
| "Google Sheets API error (403)" | Sheet isn't shared "Anyone with the link" | Update sharing settings, or switch to a service-account flow for fully private sheets |
