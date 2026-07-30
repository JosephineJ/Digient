"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { slugify } from "@/lib/utils";
import type { CampaignStatus } from "@/lib/types/database";

export interface CampaignInput {
  brand_id: string;
  name: string;
  objective?: string;
  target_audience?: string;
  geography?: string;
  start_date?: string;
  end_date?: string;
  budget?: string;
  channels?: string;
  key_message?: string;
  cta?: string;
  landing_page?: string;
}

export async function createCampaign(input: CampaignInput) {
  const user = await requirePermission("manage_campaigns");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      brand_id: input.brand_id, name: input.name, objective: input.objective || null, target_audience: input.target_audience || null,
      geography: input.geography || null, start_date: input.start_date || null, end_date: input.end_date || null,
      budget: input.budget ? Number(input.budget) : null, channels: input.channels ? input.channels.split(",").map((c) => c.trim()) : [],
      key_message: input.key_message || null, cta: input.cta || null, landing_page: input.landing_page || null,
      status: "planning", created_by: user.id, updated_by: user.id,
    })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/campaigns");
  return { error: null, id: data.id };
}

export async function updateCampaignStatus(id: string, status: CampaignStatus) {
  const user = await requirePermission("manage_campaigns");
  const supabase = await createClient();
  const { error } = await supabase.from("campaigns").update({ status, updated_by: user.id }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/campaigns");
  revalidatePath(`/campaigns/${id}`);
  return { error: null };
}

export async function addCampaignNote(id: string, note: string) {
  await requirePermission("add_campaign_notes");
  const supabase = await createClient();
  const { data: campaign } = await supabase.from("campaigns").select("notes").eq("id", id).single();
  const stamp = new Date().toISOString();
  const merged = `${campaign?.notes ?? ""}${campaign?.notes ? "\n\n" : ""}[${stamp}] ${note}`;
  const { error } = await supabase.from("campaigns").update({ notes: merged }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/campaigns/${id}`);
  return { error: null };
}

export interface UtmInput {
  campaign_id: string;
  base_url: string;
  source: string;
  medium: string;
  campaign_param: string;
  term?: string;
  content?: string;
  label?: string;
}

export async function createUtmLink(input: UtmInput) {
  const user = await requirePermission("manage_campaigns");
  const supabase = await createClient();

  const url = new URL(input.base_url);
  url.searchParams.set("utm_source", input.source);
  url.searchParams.set("utm_medium", input.medium);
  url.searchParams.set("utm_campaign", slugify(input.campaign_param));
  if (input.term) url.searchParams.set("utm_term", input.term);
  if (input.content) url.searchParams.set("utm_content", input.content);

  const { error } = await supabase.from("campaign_utm_links").insert({
    campaign_id: input.campaign_id, label: input.label || null, base_url: input.base_url,
    source: input.source, medium: input.medium, campaign_param: input.campaign_param,
    term: input.term || null, content: input.content || null, full_url: url.toString(), created_by: user.id,
  });
  if (error) return { error: error.message };
  revalidatePath(`/campaigns/${input.campaign_id}`);
  return { error: null, url: url.toString() };
}
