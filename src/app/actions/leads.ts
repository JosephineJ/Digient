"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission, requireUser } from "@/lib/auth/session";
import type { LeadStatus, LeadPriority } from "@/lib/types/database";

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  const user = await requirePermission("edit_lead_status");
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ status, updated_by: user.id }).eq("id", leadId);
  if (error) return { error: error.message };
  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  return { error: null };
}

export async function bulkUpdateLeadStatus(leadIds: string[], status: LeadStatus) {
  const user = await requirePermission("edit_lead_status");
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ status, updated_by: user.id }).in("id", leadIds);
  if (error) return { error: error.message };
  revalidatePath("/leads");
  return { error: null };
}

export async function updateLeadOwner(leadId: string, ownerId: string | null) {
  const user = await requirePermission("edit_lead_status");
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ assigned_to: ownerId, updated_by: user.id }).eq("id", leadId);
  if (error) return { error: error.message };
  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  return { error: null };
}

export async function updateLeadPriority(leadId: string, priority: LeadPriority) {
  const user = await requirePermission("edit_lead_status");
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ priority, updated_by: user.id }).eq("id", leadId);
  if (error) return { error: error.message };
  revalidatePath(`/leads/${leadId}`);
  return { error: null };
}

export async function addLeadNote(leadId: string, body: string) {
  const user = await requirePermission("edit_lead_status");
  const supabase = await createClient();
  const { error } = await supabase.from("lead_notes").insert({ lead_id: leadId, body, created_by: user.id });
  if (error) return { error: error.message };
  await supabase.from("lead_activities").insert({ lead_id: leadId, activity_type: "note", description: body.slice(0, 140), created_by: user.id });
  revalidatePath(`/leads/${leadId}`);
  return { error: null };
}

export async function setLeadFollowUpDate(leadId: string, date: string | null) {
  const user = await requirePermission("edit_lead_status");
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ next_follow_up_date: date, updated_by: user.id }).eq("id", leadId);
  if (error) return { error: error.message };
  revalidatePath(`/leads/${leadId}`);
  return { error: null };
}

export async function deleteLeads(leadIds: string[]) {
  await requirePermission("delete_records");
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ deleted_at: new Date().toISOString() }).in("id", leadIds);
  if (error) return { error: error.message };
  revalidatePath("/leads");
  return { error: null };
}

export interface CreateLeadInput {
  brand_id: string;
  full_name: string;
  email?: string;
  phone?: string;
  company?: string;
  country?: string;
  lead_source?: string;
  status?: LeadStatus;
}

export async function createLead(input: CreateLeadInput) {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .insert({ ...input, status: input.status ?? "new", created_by: user.id, updated_by: user.id })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/leads");
  return { error: null, id: data.id };
}
