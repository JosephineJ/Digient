"use server";

import { revalidatePath } from "next/cache";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { requireUser, requirePermission } from "@/lib/auth/session";
import type { AppRole } from "@/lib/types/database";

export async function updateOwnProfile(input: { fullName: string; jobTitle?: string }) {
  const user = await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("user_profiles").update({ full_name: input.fullName, job_title: input.jobTitle || null }).eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { error: null };
}

export async function adminUpdateUserRole(userId: string, role: AppRole) {
  await requirePermission("manage_users");
  const supabase = await createClient();
  const { error } = await supabase.from("user_profiles").update({ role }).eq("id", userId);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { error: null };
}

export async function adminSetUserActive(userId: string, isActive: boolean) {
  await requirePermission("manage_users");
  const supabase = await createClient();
  const { error } = await supabase.from("user_profiles").update({ is_active: isActive }).eq("id", userId);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { error: null };
}

const DEMO_TABLES = [
  "leads", "campaigns", "analytics_daily", "analytics_pages", "analytics_sources",
  "content_items", "blog_posts", "social_posts", "video_projects", "content_calendar", "files", "knowledge_documents",
] as const;

export async function deleteAllDemoData() {
  await requirePermission("delete_records");
  const supabase = createServiceRoleClient();
  const results: Record<string, number> = {};

  for (const table of DEMO_TABLES) {
    const { data, error } = await supabase.from(table).delete().eq("is_demo", true).select("id");
    if (error) return { error: `Failed on ${table}: ${error.message}`, results };
    results[table] = data?.length ?? 0;
  }

  revalidatePath("/", "layout");
  return { error: null, results };
}
