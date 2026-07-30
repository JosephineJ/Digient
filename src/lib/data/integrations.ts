import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function listDataSources(brandIds: string[] | null) {
  const supabase = await createClient();
  let query = supabase.from("data_sources").select("*").order("created_at", { ascending: false });
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data } = await query;
  return data ?? [];
}

export async function getRecentSyncLogs(dataSourceId: string, limit = 10) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sync_logs")
    .select("*")
    .eq("data_source_id", dataSourceId)
    .order("started_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export interface ThirdPartyIntegration {
  provider: string;
  category: "ai" | "data" | "storage" | "future";
  displayName: string;
  status: "connected" | "not_connected";
  note: string;
}

/** Status is derived from server-only env vars — never exposes key values to the client. */
export function getThirdPartyIntegrations(): ThirdPartyIntegration[] {
  const has = (v?: string) => Boolean(v && v.trim().length > 0);

  return [
    { provider: "openai", category: "ai", displayName: "OpenAI", status: has(process.env.OPENAI_API_KEY) ? "connected" : "not_connected", note: "Used for content, blog, social and video generation." },
    { provider: "gemini", category: "ai", displayName: "Google Gemini", status: has(process.env.GOOGLE_GEMINI_API_KEY) ? "connected" : "not_connected", note: "Alternate AI provider — switch default in Settings." },
    { provider: "anthropic", category: "ai", displayName: "Anthropic Claude", status: has(process.env.ANTHROPIC_API_KEY) ? "connected" : "not_connected", note: "Alternate AI provider — switch default in Settings." },
    { provider: "google_sheets", category: "data", displayName: "Google Sheets API", status: has(process.env.GOOGLE_SHEETS_API_KEY) ? "connected" : "not_connected", note: "Enables the Google Sheets API method for private/live sheets. CSV URL method works without this." },
    { provider: "cloudinary", category: "storage", displayName: "Cloudinary", status: has(process.env.CLOUDINARY_URL) ? "connected" : "not_connected", note: "Optional image/video optimisation for the Asset Library and Video Studio." },
    { provider: "webhooks", category: "data", displayName: "Outbound Webhooks", status: has(process.env.WEBHOOK_SIGNING_SECRET) ? "connected" : "not_connected", note: "Notify external systems on approvals, publishes and sync events." },
    { provider: "ga4_api", category: "future", displayName: "Google Analytics 4 API", status: "not_connected", note: "Phase 5 — direct GA4 Data API integration. Currently supported via Google Sheets export." },
    { provider: "search_console", category: "future", displayName: "Google Search Console", status: "not_connected", note: "Phase 5 — planned." },
    { provider: "meta_ads", category: "future", displayName: "Meta Ads", status: "not_connected", note: "Phase 5 — planned." },
    { provider: "google_ads", category: "future", displayName: "Google Ads", status: "not_connected", note: "Phase 5 — planned." },
    { provider: "linkedin", category: "future", displayName: "LinkedIn", status: "not_connected", note: "Phase 5 — planned social publishing/analytics." },
    { provider: "youtube", category: "future", displayName: "YouTube", status: "not_connected", note: "Phase 5 — planned." },
    { provider: "zoho_crm", category: "future", displayName: "Zoho CRM", status: "not_connected", note: "Phase 5 — planned." },
    { provider: "hubspot", category: "future", displayName: "HubSpot", status: "not_connected", note: "Phase 5 — planned." },
    { provider: "mailchimp", category: "future", displayName: "Mailchimp", status: "not_connected", note: "Phase 5 — planned." },
    { provider: "canva", category: "future", displayName: "Canva", status: "not_connected", note: "Phase 5 — planned Asset Library / Video Studio export." },
    { provider: "slack", category: "future", displayName: "Slack", status: "not_connected", note: "Phase 5 — planned approval/notification delivery." },
  ];
}
