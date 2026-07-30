"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { generateBrandedContent } from "@/lib/ai/generate";
import { buildEditPrompt, type EditAction } from "@/lib/ai/edit-actions";
import type { ContentStatus } from "@/lib/types/database";

export interface ContentBrief {
  brand_id: string;
  content_type: string;
  title: string;
  target_audience?: string;
  objective?: string;
  platform?: string;
  tone?: string;
  funnel_stage?: string;
  country?: string;
  primary_keyword?: string;
  secondary_keywords?: string;
  word_count?: string;
  cta?: string;
  instructions?: string;
}

function briefToPrompt(brief: ContentBrief): string {
  const lines = [`Write a "${brief.content_type.replace(/_/g, " ")}" titled "${brief.title}".`];
  if (brief.target_audience) lines.push(`Audience: ${brief.target_audience}`);
  if (brief.objective) lines.push(`Objective: ${brief.objective}`);
  if (brief.platform) lines.push(`Platform: ${brief.platform}`);
  if (brief.tone) lines.push(`Tone: ${brief.tone}`);
  if (brief.funnel_stage) lines.push(`Funnel stage: ${brief.funnel_stage}`);
  if (brief.country) lines.push(`Target country: ${brief.country}`);
  if (brief.primary_keyword) lines.push(`Primary keyword: ${brief.primary_keyword}`);
  if (brief.secondary_keywords) lines.push(`Secondary keywords: ${brief.secondary_keywords}`);
  if (brief.word_count) lines.push(`Target length: ~${brief.word_count} words`);
  if (brief.cta) lines.push(`Call to action: ${brief.cta}`);
  if (brief.instructions) lines.push(`Additional instructions: ${brief.instructions}`);
  return lines.join("\n");
}

export async function createContentItem(brief: ContentBrief, brandName: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  const prompt = briefToPrompt(brief);
  const { data: item, error: insertError } = await supabase
    .from("content_items")
    .insert({
      brand_id: brief.brand_id, content_type: brief.content_type, title: brief.title,
      brief: brief as unknown as Record<string, unknown>, status: "draft",
      created_by: user.id, updated_by: user.id,
    })
    .select("id")
    .single();
  if (insertError) return { error: insertError.message };

  try {
    const result = await generateBrandedContent({
      brandId: brief.brand_id, brandName, contentType: "content_item", contentId: item.id, prompt, userId: user.id,
    });
    await supabase.from("content_items").update({ body: result.text, ai_provider: result.provider, ai_model: result.model }).eq("id", item.id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed", id: item.id };
  }

  revalidatePath("/content-studio");
  return { error: null, id: item.id };
}

export async function regenerateContentItem(id: string, action: EditAction, extra?: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { data: item } = await supabase.from("content_items").select("*, brands(name)").eq("id", id).single();
  if (!item) return { error: "Content not found" };
  if (item.locked) return { error: "This content is approved and locked. Create a new version to edit it." };

  const prompt = buildEditPrompt(action, item.body ?? "", extra);
  try {
    const brandName = (item as unknown as { brands?: { name?: string } }).brands?.name ?? "Brand";
    const result = await generateBrandedContent({ brandId: item.brand_id, brandName, contentType: "content_item", contentId: id, prompt, action, userId: user.id });
    await supabase.from("content_items").update({ body: result.text }).eq("id", id);
    revalidatePath(`/content-studio/${id}`);
    return { error: null, text: result.text };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed" };
  }
}

export async function updateContentBody(id: string, body: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { data: item } = await supabase.from("content_items").select("locked").eq("id", id).single();
  if (item?.locked) return { error: "This content is approved and locked. Duplicate it to create a new version." };
  const { error } = await supabase.from("content_items").update({ body, updated_by: user.id }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/content-studio/${id}`);
  return { error: null };
}

export async function setContentStatus(id: string, status: ContentStatus) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  if (status === "approved") {
    await requirePermission("approve_content");
    const { data: current } = await supabase.from("content_items").select("version, body, title, content_type, brand_id").eq("id", id).single();
    if (current) {
      await supabase.from("content_versions").insert({
        content_type: "content_item", content_id: id, version: current.version, snapshot: current as unknown as Record<string, unknown>, created_by: user.id,
      });
    }
    const { error } = await supabase.from("content_items").update({ status, locked: true, version: (current?.version ?? 1) + 1, updated_by: user.id }).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("content_items").update({ status, updated_by: user.id }).eq("id", id);
    if (error) return { error: error.message };
  }

  revalidatePath("/content-studio");
  revalidatePath(`/content-studio/${id}`);
  return { error: null };
}
