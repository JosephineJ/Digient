# Deployment Guide

## Vercel (preferred)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. [vercel.com/new](https://vercel.com/new) → import the repo. Framework preset
   "Next.js" is auto-detected.
3. Add every variable from `.env.example` under Project Settings → Environment
   Variables (apply to Production, Preview and Development as appropriate). At
   minimum: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy. Update `NEXT_PUBLIC_APP_URL` to the assigned `*.vercel.app` domain (or
   your custom domain) and redeploy so absolute links are correct.
5. In Supabase → Authentication → URL Configuration, set the Site URL to match your
   Vercel deployment URL.

### Scheduled sync via Vercel Cron

Data source sync in this build is manual / on-dashboard-open (see
`docs/GOOGLE_SHEETS.md`). To add scheduled sync on Vercel's free tier:

1. Create `vercel.json` at the repo root:
   ```json
   {
     "crons": [{ "path": "/api/cron/sync-data-sources", "schedule": "0 */6 * * *" }]
   }
   ```
2. Add a Route Handler at `src/app/api/cron/sync-data-sources/route.ts` that checks
   a shared secret (Vercel signs cron requests, or check a bearer token you set as
   `CRON_SECRET`), loops active `data_sources` where `refresh_schedule != 'manual'`,
   and calls `runSync()` from `src/lib/integrations/sync.ts` for each.
3. Vercel's free (Hobby) tier allows daily-granularity cron; paid tiers unlock
   finer schedules.

## Netlify

1. [app.netlify.com](https://app.netlify.com) → Add new site → Import an existing
   project.
2. Netlify auto-detects Next.js via `@netlify/plugin-nextjs` — no build command
   changes needed (`npm run build`).
3. Add the same environment variables as above under Site configuration →
   Environment variables.
4. Server Actions and Route Handlers run as Netlify Functions automatically under
   this adapter.

### Scheduled sync via Netlify Scheduled Functions

Netlify's equivalent to Vercel Cron: create a Scheduled Function
(`netlify/functions/sync-data-sources.ts`) with a `schedule` export, calling the
same `runSync()` helper. See Netlify's "Scheduled Functions" docs for the exact
export shape — it differs slightly from a Next.js Route Handler, so this is a thin
wrapper rather than the same file used on Vercel.

## Environment variables checklist (both platforms)

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public — safe in the browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public — RLS is the real protection |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | **Server only** — never `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_APP_URL` | Recommended | Used for absolute links |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `GOOGLE_GEMINI_API_KEY` | Optional | Set one to enable AI generation |
| `GOOGLE_SHEETS_API_KEY` | Optional | Only for the Google Sheets API connection method |
| `CLOUDINARY_URL`, `WEBHOOK_SIGNING_SECRET` | Optional | Future integrations, safe to leave blank |

## Post-deploy checklist

- [ ] Migrations + seed run against the production Supabase project
- [ ] First admin promoted (README §4)
- [ ] Supabase Auth Site URL matches the deployed domain
- [ ] At least one AI provider key set (or confirm you're intentionally running
      template-only)
- [ ] Storage bucket `assets` exists and is private (created by migration `0011`)
- [ ] Test: sign in, switch brand, view Command Centre, upload an asset, generate
      one piece of content
