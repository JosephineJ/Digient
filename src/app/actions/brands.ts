"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { slugify } from "@/lib/utils";
import type { BrandProfileRow } from "@/lib/types/database";

export async function createBrand(input: { name: string; description?: string; website?: string; accentColor?: string }) {
  const user = await requirePermission("manage_brands");
  const supabase = await createClient();

  const { data: maxSort } = await supabase.from("brands").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();

  const { data, error } = await supabase
    .from("brands")
    .insert({
      slug: slugify(input.name),
      name: input.name,
      short_name: input.name,
      description: input.description || null,
      website: input.website || null,
      accent_color: input.accentColor || "#2563eb",
      sort_order: (maxSort?.sort_order ?? 0) + 1,
      created_by: user.id,
      updated_by: user.id,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await supabase.from("brand_profiles").insert({ brand_id: data.id });

  revalidatePath("/settings");
  revalidatePath("/brand-repository");
  return { error: null, id: data.id };
}

export async function updateBrand(id: string, input: { name?: string; description?: string; website?: string; accentColor?: string; isActive?: boolean }) {
  const user = await requirePermission("manage_brands");
  const supabase = await createClient();
  const { error } = await supabase
    .from("brands")
    .update({
      ...(input.name ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.website !== undefined ? { website: input.website } : {}),
      ...(input.accentColor ? { accent_color: input.accentColor } : {}),
      ...(input.isActive !== undefined ? { is_active: input.isActive } : {}),
      updated_by: user.id,
    })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { error: null };
}

export async function updateBrandProfile(brandId: string, input: Partial<Omit<BrandProfileRow, "id" | "brand_id" | "created_at" | "updated_at">>) {
  await requirePermission("manage_brands");
  const supabase = await createClient();
  const { error } = await supabase.from("brand_profiles").upsert({ brand_id: brandId, ...input }, { onConflict: "brand_id" });
  if (error) return { error: error.message };
  revalidatePath("/brand-repository");
  return { error: null };
}
