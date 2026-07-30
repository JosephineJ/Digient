import "server-only";
import { createClient } from "@/lib/supabase/server";
import { toISODate } from "@/lib/date-range";

export async function getContentAwaitingApproval(brandIds: string[] | null) {
  const supabase = await createClient();
  const tables = ["content_items", "blog_posts", "social_posts", "video_projects"] as const;
  let total = 0;
  for (const table of tables) {
    let query = supabase.from(table).select("id", { count: "exact", head: true }).eq("status", "in_review").is("deleted_at", null);
    if (brandIds) query = query.in("brand_id", brandIds);
    const { count } = await query;
    total += count ?? 0;
  }
  return total;
}

export async function getUpcomingContentCount(brandIds: string[] | null, days = 7) {
  const supabase = await createClient();
  const today = new Date();
  const future = new Date();
  future.setDate(future.getDate() + days);

  let query = supabase
    .from("content_calendar")
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null)
    .gte("publish_date", toISODate(today))
    .lte("publish_date", toISODate(future));
  if (brandIds) query = query.in("brand_id", brandIds);
  const { count } = await query;
  return count ?? 0;
}

export async function getUpcomingDeadlines(brandIds: string[] | null, limit = 6) {
  const supabase = await createClient();
  const today = toISODate(new Date());
  let query = supabase
    .from("content_calendar")
    .select("id, title, brand_id, item_type, publish_date, status")
    .is("deleted_at", null)
    .gte("publish_date", today)
    .order("publish_date", { ascending: true })
    .limit(limit);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data } = await query;
  return data ?? [];
}

export async function getActiveCampaignsCount(brandIds: string[] | null) {
  const supabase = await createClient();
  let query = supabase.from("campaigns").select("id", { count: "exact", head: true }).eq("status", "active").is("deleted_at", null);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { count } = await query;
  return count ?? 0;
}

export async function getFollowUpsRequiredCount(brandIds: string[] | null) {
  const supabase = await createClient();
  const today = toISODate(new Date());
  let query = supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null)
    .lte("next_follow_up_date", today)
    .not("next_follow_up_date", "is", null)
    .not("status", "in", "(won,lost,junk)");
  if (brandIds) query = query.in("brand_id", brandIds);
  const { count } = await query;
  return count ?? 0;
}

export async function getContentPublishedCount(brandIds: string[] | null, from: Date, to: Date) {
  const supabase = await createClient();
  const tables = ["blog_posts", "social_posts"] as const;
  let total = 0;
  for (const table of tables) {
    let query = supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .is("deleted_at", null)
      .gte("updated_at", from.toISOString())
      .lte("updated_at", to.toISOString());
    if (brandIds) query = query.in("brand_id", brandIds);
    const { count } = await query;
    total += count ?? 0;
  }
  return total;
}

export async function getRecentActivity(brandIds: string[] | null) {
  const supabase = await createClient();

  let filesQuery = supabase.from("files").select("id, name, created_at, file_type").is("deleted_at", null).order("created_at", { ascending: false }).limit(5);
  let outputsQuery = supabase.from("generated_outputs").select("id, content_type, ai_provider, created_at").order("created_at", { ascending: false }).limit(5);
  const failedSyncsQuery = supabase.from("sync_logs").select("id, data_source_id, error_message, started_at").eq("status", "error").order("started_at", { ascending: false }).limit(5);
  const approvalsQuery = supabase.from("approvals").select("id, content_type, status, created_at").eq("status", "pending").order("created_at", { ascending: false }).limit(5);

  if (brandIds) {
    filesQuery = filesQuery.in("brand_id", brandIds);
    outputsQuery = outputsQuery.in("brand_id", brandIds);
  }

  const [files, outputs, failedSyncs, approvals] = await Promise.all([filesQuery, outputsQuery, failedSyncsQuery, approvalsQuery]);

  return {
    recentUploads: files.data ?? [],
    recentGenerated: outputs.data ?? [],
    failedSyncs: failedSyncs.data ?? [],
    pendingApprovals: approvals.data ?? [],
  };
}
