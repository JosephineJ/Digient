/**
 * Pure constant — deliberately has no "server-only" or Supabase imports so it
 * can be shared between the client-side mapping UI (add-data-source-dialog)
 * and the server-side sync engine without pulling server code into the client bundle.
 */
const LEAD_FIELDS = [
  "external_row_id", "full_name", "first_name", "last_name", "company", "job_title", "email", "phone",
  "country", "city", "region", "product_interest", "lead_source", "website", "linkedin_url", "industry",
  "company_size", "estimated_deal_value", "currency", "notes", "status", "priority", "date_created",
  "next_follow_up_date",
] as const;

const ANALYTICS_FIELDS = [
  "date", "website", "users", "new_users", "sessions", "engaged_sessions", "engagement_rate",
  "avg_engagement_time_seconds", "views", "events", "conversions", "organic_traffic", "paid_traffic",
  "referral_traffic", "direct_traffic", "social_traffic", "device_category", "country", "city",
] as const;

export const MAPPABLE_FIELDS: Record<string, readonly string[]> = {
  leads: LEAD_FIELDS,
  analytics: ANALYTICS_FIELDS,
  campaign_performance: ["campaign", "date", "sessions", "conversions", "medium", "traffic_source"],
  social_performance: ["platform", "date", "impressions", "engagements", "clicks", "campaign"],
  custom: [],
};
