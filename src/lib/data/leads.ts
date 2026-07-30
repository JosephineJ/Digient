import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { DateRange } from "@/lib/date-range";
import type { LeadStatus, LeadPriority, LeadRow } from "@/lib/types/database";

function iso(d: Date) {
  return d.toISOString();
}

export async function getLeadStatusCounts(brandIds: string[] | null, range: DateRange) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lead_status_counts", {
    p_brand_ids: brandIds,
    p_from: iso(range.from),
    p_to: iso(range.to),
  });
  if (error) console.error("[getLeadStatusCounts]", error.message);
  return (data ?? []) as { status: LeadStatus; count: number }[];
}

export async function getLeadGroupCounts(
  dimension: "country" | "lead_source" | "company" | "job_title" | "industry",
  brandIds: string[] | null,
  range: DateRange,
  limit = 10
) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lead_group_counts", {
    p_dimension: dimension,
    p_brand_ids: brandIds,
    p_from: iso(range.from),
    p_to: iso(range.to),
    p_limit: limit,
  });
  if (error) console.error("[getLeadGroupCounts]", dimension, error.message);
  return (data ?? []) as { label: string; count: number }[];
}

export async function getLeadBrandCounts(range: DateRange) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lead_brand_counts", { p_from: iso(range.from), p_to: iso(range.to) });
  if (error) console.error("[getLeadBrandCounts]", error.message);
  return (data ?? []) as { brand_id: string; brand_name: string; count: number }[];
}

export async function getLeadCampaignCounts(brandIds: string[] | null, range: DateRange, limit = 10) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lead_campaign_counts", {
    p_brand_ids: brandIds,
    p_from: iso(range.from),
    p_to: iso(range.to),
    p_limit: limit,
  });
  if (error) console.error("[getLeadCampaignCounts]", error.message);
  return (data ?? []) as { campaign_id: string; campaign_name: string; count: number }[];
}

export async function getLeadMonthlyTrend(brandIds: string[] | null, months = 12) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lead_monthly_trend", { p_brand_ids: brandIds, p_months: months });
  if (error) console.error("[getLeadMonthlyTrend]", error.message);
  return (data ?? []) as { month: string; total: number; won: number; lost: number }[];
}

export async function getLeadOwnerCounts(brandIds: string[] | null, range: DateRange, limit = 10) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lead_owner_counts", {
    p_brand_ids: brandIds,
    p_from: iso(range.from),
    p_to: iso(range.to),
    p_limit: limit,
  });
  if (error) console.error("[getLeadOwnerCounts]", error.message);
  return (data ?? []) as { owner_id: string; owner_name: string; total: number; won: number }[];
}

export async function getLeadDataQuality(brandIds: string[] | null) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lead_data_quality", { p_brand_ids: brandIds });
  if (error) console.error("[getLeadDataQuality]", error.message);
  return data?.[0] ?? null;
}

export async function countLeadsInRange(brandIds: string[] | null, range: DateRange): Promise<number> {
  const supabase = await createClient();
  let query = supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null)
    .gte("date_created", iso(range.from))
    .lte("date_created", iso(range.to));
  if (brandIds) query = query.in("brand_id", brandIds);
  const { count, error } = await query;
  if (error) console.error("[countLeadsInRange]", error.message);
  return count ?? 0;
}

export interface LeadTableFilters {
  brandIds: string[] | null;
  status?: string;
  country?: string;
  source?: string;
  campaignId?: string;
  assignedTo?: string;
  priority?: string;
  search?: string;
  page: number;
  pageSize: number;
}

export async function listLeadsPaged(filters: LeadTableFilters): Promise<{ rows: LeadRow[]; total: number }> {
  const supabase = await createClient();
  let query = supabase.from("leads").select("*", { count: "exact" }).is("deleted_at", null);

  if (filters.brandIds) query = query.in("brand_id", filters.brandIds);
  if (filters.status) query = query.eq("status", filters.status as LeadStatus);
  if (filters.country) query = query.eq("country", filters.country);
  if (filters.source) query = query.eq("lead_source", filters.source);
  if (filters.campaignId) query = query.eq("campaign_id", filters.campaignId);
  if (filters.assignedTo) query = query.eq("assigned_to", filters.assignedTo);
  if (filters.priority) query = query.eq("priority", filters.priority as LeadPriority);
  if (filters.search) {
    const like = `%${filters.search}%`;
    query = query.or(`full_name.ilike.${like},company.ilike.${like},email.ilike.${like}`);
  }

  const from = filters.page * filters.pageSize;
  const to = from + filters.pageSize - 1;

  const { data, count, error } = await query.order("date_created", { ascending: false }).range(from, to);
  if (error) console.error("[listLeadsPaged]", error.message);

  return { rows: data ?? [], total: count ?? 0 };
}

export async function getLead(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function getLeadActivities(leadId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("lead_activities").select("*").eq("lead_id", leadId).order("created_at", { ascending: false });
  return data ?? [];
}

export async function getLeadNotes(leadId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("lead_notes").select("*").eq("lead_id", leadId).order("created_at", { ascending: false });
  return data ?? [];
}

export async function getHighestValueLeads(brandIds: string[] | null, limit = 5) {
  const supabase = await createClient();
  let query = supabase
    .from("leads")
    .select("id, full_name, company, estimated_deal_value, currency, status")
    .is("deleted_at", null)
    .not("estimated_deal_value", "is", null)
    .order("estimated_deal_value", { ascending: false })
    .limit(limit);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data } = await query;
  return data ?? [];
}

export async function getRecentLeads(brandIds: string[] | null, limit = 6) {
  const supabase = await createClient();
  let query = supabase
    .from("leads")
    .select("id, full_name, company, status, date_created")
    .is("deleted_at", null)
    .order("date_created", { ascending: false })
    .limit(limit);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data } = await query;
  return data ?? [];
}

export async function getFollowUpLeads(brandIds: string[] | null, limit = 6) {
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  let query = supabase
    .from("leads")
    .select("id, full_name, company, next_follow_up_date, status")
    .is("deleted_at", null)
    .lte("next_follow_up_date", today)
    .not("next_follow_up_date", "is", null)
    .not("status", "in", "(won,lost,junk)")
    .order("next_follow_up_date", { ascending: true })
    .limit(limit);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data } = await query;
  return data ?? [];
}

export async function getUnassignedLeadsCount(brandIds: string[] | null) {
  const supabase = await createClient();
  let query = supabase.from("leads").select("id", { count: "exact", head: true }).is("deleted_at", null).is("assigned_to", null);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { count } = await query;
  return count ?? 0;
}

export async function getLeadFilterOptions(brandIds: string[] | null) {
  const supabase = await createClient();
  let query = supabase.from("leads").select("country, lead_source, campaign_id, priority").is("deleted_at", null).limit(2000);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data } = await query;

  const countries = new Set<string>();
  const sources = new Set<string>();
  for (const row of data ?? []) {
    if (row.country) countries.add(row.country);
    if (row.lead_source) sources.add(row.lead_source);
  }

  const [{ data: campaigns }, { data: owners }] = await Promise.all([
    (async () => {
      let q = supabase.from("campaigns").select("id, name").is("deleted_at", null).order("name").limit(200);
      if (brandIds) q = q.in("brand_id", brandIds);
      return q;
    })(),
    supabase.from("user_profiles").select("id, full_name, email").eq("is_active", true).order("full_name"),
  ]);

  return {
    countries: Array.from(countries).sort(),
    sources: Array.from(sources).sort(),
    campaigns: campaigns ?? [],
    owners: owners ?? [],
  };
}

export async function getRelatedLeadsByCompany(company: string, excludeId: string, brandId: string) {
  if (!company) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("leads")
    .select("id, full_name, job_title, email, status")
    .eq("company", company)
    .eq("brand_id", brandId)
    .neq("id", excludeId)
    .is("deleted_at", null)
    .limit(5);
  return data ?? [];
}
