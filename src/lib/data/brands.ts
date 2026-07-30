import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { BrandRow } from "@/lib/types/database";

export async function listBrands(): Promise<BrandRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("brands").select("*").order("sort_order").order("name");
  if (error) {
    console.error("[listBrands]", error.message);
    return [];
  }
  return data ?? [];
}

export async function getBrandBySlug(slug: string): Promise<BrandRow | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("brands").select("*").eq("slug", slug).maybeSingle();
  return data ?? null;
}
