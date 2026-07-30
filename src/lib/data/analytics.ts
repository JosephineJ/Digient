import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { DateRange } from "@/lib/date-range";
import { toISODate } from "@/lib/date-range";

export async function getAnalyticsSummary(brandIds: string[] | null, range: DateRange) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("analytics_summary", {
    p_brand_ids: brandIds,
    p_from: toISODate(range.from),
    p_to: toISODate(range.to),
  });
  if (error) console.error("[getAnalyticsSummary]", error.message);
  return (
    data?.[0] ?? {
      users: 0, new_users: 0, sessions: 0, engaged_sessions: 0, views: 0, conversions: 0,
      organic: 0, paid: 0, referral: 0, direct: 0, social: 0,
    }
  );
}

export async function getAnalyticsTrend(brandIds: string[] | null, range: DateRange) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("analytics_trend", {
    p_brand_ids: brandIds,
    p_from: toISODate(range.from),
    p_to: toISODate(range.to),
  });
  if (error) console.error("[getAnalyticsTrend]", error.message);
  return (data ?? []) as { date: string; users: number; sessions: number; conversions: number }[];
}

export async function getTopLandingPages(brandIds: string[] | null, range: DateRange, limit = 10) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("analytics_top_pages", {
    p_brand_ids: brandIds,
    p_from: toISODate(range.from),
    p_to: toISODate(range.to),
    p_limit: limit,
  });
  if (error) console.error("[getTopLandingPages]", error.message);
  return (data ?? []) as { landing_page: string; page_title: string | null; views: number; conversions: number }[];
}

export async function getTrafficByMedium(brandIds: string[] | null, range: DateRange) {
  const supabase = await createClient();
  let query = supabase
    .from("analytics_sources")
    .select("medium, traffic_source, sessions, users, conversions")
    .gte("date", toISODate(range.from))
    .lte("date", toISODate(range.to));
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data, error } = await query;
  if (error) console.error("[getTrafficByMedium]", error.message);

  const grouped = new Map<string, { medium: string; sessions: number; users: number; conversions: number }>();
  for (const row of data ?? []) {
    const key = row.medium || "unknown";
    const entry = grouped.get(key) ?? { medium: key, sessions: 0, users: 0, conversions: 0 };
    entry.sessions += row.sessions ?? 0;
    entry.users += row.users ?? 0;
    entry.conversions += row.conversions ?? 0;
    grouped.set(key, entry);
  }
  return Array.from(grouped.values()).sort((a, b) => b.sessions - a.sessions);
}

export async function getTrafficByCountry(brandIds: string[] | null, range: DateRange, limit = 8) {
  const supabase = await createClient();
  let query = supabase
    .from("analytics_daily")
    .select("country, users")
    .gte("date", toISODate(range.from))
    .lte("date", toISODate(range.to))
    .not("country", "is", null);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data, error } = await query;
  if (error) console.error("[getTrafficByCountry]", error.message);

  const grouped = new Map<string, number>();
  for (const row of data ?? []) {
    const key = row.country || "Unknown";
    grouped.set(key, (grouped.get(key) ?? 0) + (row.users ?? 0));
  }
  return Array.from(grouped.entries())
    .map(([country, users]) => ({ country, users }))
    .sort((a, b) => b.users - a.users)
    .slice(0, limit);
}

export async function getTrafficByDevice(brandIds: string[] | null, range: DateRange) {
  const supabase = await createClient();
  let query = supabase
    .from("analytics_daily")
    .select("device_category, sessions")
    .gte("date", toISODate(range.from))
    .lte("date", toISODate(range.to));
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data, error } = await query;
  if (error) console.error("[getTrafficByDevice]", error.message);

  const grouped = new Map<string, number>();
  for (const row of data ?? []) {
    const key = row.device_category || "Unknown";
    grouped.set(key, (grouped.get(key) ?? 0) + (row.sessions ?? 0));
  }
  return Array.from(grouped.entries()).map(([device, sessions]) => ({ device, sessions }));
}

export async function getTopExitPages(brandIds: string[] | null, range: DateRange, limit = 8) {
  const supabase = await createClient();
  let query = supabase
    .from("analytics_pages")
    .select("landing_page, page_title, views")
    .eq("is_exit_page", true)
    .gte("date", toISODate(range.from))
    .lte("date", toISODate(range.to));
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data, error } = await query;
  if (error) console.error("[getTopExitPages]", error.message);

  const grouped = new Map<string, { page: string; title: string | null; views: number }>();
  for (const row of data ?? []) {
    const entry = grouped.get(row.landing_page) ?? { page: row.landing_page, title: row.page_title, views: 0 };
    entry.views += row.views ?? 0;
    grouped.set(row.landing_page, entry);
  }
  return Array.from(grouped.values()).sort((a, b) => b.views - a.views).slice(0, limit);
}

export async function getCampaignPerformance(brandIds: string[] | null, range: DateRange, limit = 8) {
  const supabase = await createClient();
  let query = supabase
    .from("analytics_sources")
    .select("campaign, sessions, conversions")
    .not("campaign", "is", null)
    .gte("date", toISODate(range.from))
    .lte("date", toISODate(range.to));
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data, error } = await query;
  if (error) console.error("[getCampaignPerformance]", error.message);

  const grouped = new Map<string, { campaign: string; sessions: number; conversions: number }>();
  for (const row of data ?? []) {
    const key = row.campaign as string;
    const entry = grouped.get(key) ?? { campaign: key, sessions: 0, conversions: 0 };
    entry.sessions += row.sessions ?? 0;
    entry.conversions += row.conversions ?? 0;
    grouped.set(key, entry);
  }
  return Array.from(grouped.values()).sort((a, b) => b.sessions - a.sessions).slice(0, limit);
}

export async function listWebsites(brandIds: string[] | null) {
  const supabase = await createClient();
  let query = supabase.from("analytics_daily").select("website").not("website", "is", null).limit(500);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data } = await query;
  return Array.from(new Set((data ?? []).map((r) => r.website as string))).sort();
}

export async function hasAnyAnalyticsData(brandIds: string[] | null): Promise<boolean> {
  const supabase = await createClient();
  let query = supabase.from("analytics_daily").select("id", { count: "exact", head: true });
  if (brandIds) query = query.in("brand_id", brandIds);
  const { count } = await query;
  return (count ?? 0) > 0;
}
