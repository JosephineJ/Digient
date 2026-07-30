import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { BrandProfileRow } from "@/lib/types/database";

export async function getBrandProfile(brandId: string): Promise<BrandProfileRow | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("brand_profiles").select("*").eq("brand_id", brandId).maybeSingle();
  return data ?? null;
}
