import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface FileFilters {
  brandIds: string[] | null;
  fileType?: string;
  campaignId?: string;
  category?: string;
  search?: string;
}

export async function listFiles(filters: FileFilters) {
  const supabase = await createClient();
  let query = supabase.from("files").select("*").is("deleted_at", null).order("created_at", { ascending: false }).limit(200);
  if (filters.brandIds) query = query.in("brand_id", filters.brandIds);
  if (filters.fileType) query = query.eq("file_type", filters.fileType);
  if (filters.campaignId) query = query.eq("campaign_id", filters.campaignId);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.search) query = query.ilike("name", `%${filters.search}%`);
  const { data } = await query;
  return data ?? [];
}
