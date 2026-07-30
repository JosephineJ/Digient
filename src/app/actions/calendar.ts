"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import type { CalendarItemType } from "@/lib/types/database";

export interface CalendarItemInput {
  brand_id: string;
  item_type: CalendarItemType;
  title: string;
  platform?: string;
  publish_date: string;
  due_date?: string;
  notes?: string;
  priority?: string;
}

export async function createCalendarItem(input: CalendarItemInput) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { error } = await supabase.from("content_calendar").insert({
    brand_id: input.brand_id, item_type: input.item_type, title: input.title, platform: input.platform || null,
    publish_date: input.publish_date, due_date: input.due_date || null, notes: input.notes || null,
    priority: (input.priority as "low" | "medium" | "high" | "urgent") || "medium",
    owner_id: user.id, created_by: user.id, updated_by: user.id,
  });
  if (error) return { error: error.message };
  revalidatePath("/calendar");
  return { error: null };
}

export async function updateCalendarItemDate(id: string, publishDate: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { error } = await supabase.from("content_calendar").update({ publish_date: publishDate, updated_by: user.id }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/calendar");
  return { error: null };
}

export async function updateCalendarItemStatus(id: string, status: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { error } = await supabase.from("content_calendar").update({ status, updated_by: user.id }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/calendar");
  return { error: null };
}

export async function deleteCalendarItem(id: string) {
  await requirePermission("generate_content");
  const supabase = await createClient();
  const { error } = await supabase.from("content_calendar").update({ deleted_at: new Date().toISOString() }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/calendar");
  return { error: null };
}
