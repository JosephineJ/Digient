"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { generateBrandedContent } from "@/lib/ai/generate";
import { parseSocialOutput } from "@/lib/ai/parse-social";
import type { ContentStatus } from "@/lib/types/database";
import { buildEditPrompt, type EditAction } from "@/lib/ai/edit-actions";

export interface SocialBrief {
  brand_id: string;
  platform: string;
  objective?: string;
  post_type?: string;
  topic: string;
  audience?: string;
  country?: string;
  tone?: string;
  cta?: string;
  keywords?: string;
  link?: string;
  creative_format?: string;
}

function briefToPrompt(brief: SocialBrief): string {
  return [
    `Write a ${brief.platform} post (${brief.post_type ?? "general post"}) about: "${brief.topic}".`,
    brief.objective ? `Objective: ${brief.objective}` : "",
    brief.audience ? `Audience: ${brief.audience}` : "",
    brief.country ? `Target country: ${brief.country}` : "",
    brief.tone ? `Tone: ${brief.tone}` : "",
    brief.keywords ? `Keywords: ${brief.keywords}` : "",
    brief.cta ? `CTA: ${brief.cta}` : "",
    brief.creative_format ? `Creative format: ${brief.creative_format}` : "",
    "",
    "Avoid generic phrases, excessive emojis, and obvious AI-style wording (e.g. 'in today's world', 'unlock', 'game-changer').",
    "Respond using exactly this labelled format so it can be parsed:",
    "Hook: <one line>",
    "Caption: <full caption text>",
    "Image headline: <short headline for the creative>",
    "Supporting copy: <short supporting line for the creative>",
    "Alt text: <accessible alt text>",
    "Visual concept: <describe the recommended visual>",
    "Image prompt: <an AI image-generation prompt>",
    "Recommended posting time: <e.g. Tuesday 10am local time>",
    "Hashtags: <5-8 relevant hashtags, space separated, each starting with #>",
  ].filter(Boolean).join("\n");
}

export async function createSocialPost(brief: SocialBrief, brandName: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  const { data: post, error: insertError } = await supabase
    .from("social_posts")
    .insert({
      brand_id: brief.brand_id, platform: brief.platform, objective: brief.objective || null, post_type: brief.post_type || null,
      topic: brief.topic, audience: brief.audience || null, country: brief.country || null, tone: brief.tone || null,
      cta: brief.cta || null, keywords: brief.keywords ? brief.keywords.split(",").map((s) => s.trim()) : null,
      link: brief.link || null, creative_format: brief.creative_format || null,
      status: "draft", created_by: user.id, updated_by: user.id,
    })
    .select("id")
    .single();
  if (insertError) return { error: insertError.message };

  try {
    const result = await generateBrandedContent({ brandId: brief.brand_id, brandName, contentType: "social_post", contentId: post.id, prompt: briefToPrompt(brief), userId: user.id });
    const parsed = parseSocialOutput(result.text);
    await supabase.from("social_posts").update({
      hook: parsed.hook, caption: parsed.caption, image_headline: parsed.imageHeadline, supporting_copy: parsed.supportingCopy,
      alt_text: parsed.altText, visual_concept: parsed.visualConcept, image_prompt: parsed.imagePrompt,
      recommended_posting_time: parsed.recommendedPostingTime, hashtags: parsed.hashtags,
    }).eq("id", post.id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed", id: post.id };
  }

  revalidatePath("/social-studio");
  return { error: null, id: post.id };
}

export async function regenerateSocialPost(id: string, action: EditAction) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { data: post } = await supabase.from("social_posts").select("*, brands(name)").eq("id", id).single();
  if (!post) return { error: "Post not found" };
  if (post.locked) return { error: "This post is approved and locked." };

  try {
    const brandName = (post as unknown as { brands?: { name?: string } }).brands?.name ?? "Brand";
    const result = await generateBrandedContent({ brandId: post.brand_id, brandName, contentType: "social_post", contentId: id, prompt: buildEditPrompt(action, post.caption ?? ""), action, userId: user.id });
    const parsed = parseSocialOutput(result.text);
    await supabase.from("social_posts").update({
      caption: parsed.caption || result.text, hook: parsed.hook ?? post.hook, hashtags: parsed.hashtags?.length ? parsed.hashtags : post.hashtags,
    }).eq("id", id);
    revalidatePath(`/social-studio/${id}`);
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed" };
  }
}

export async function updateSocialCaption(id: string, caption: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { data: existing } = await supabase.from("social_posts").select("locked").eq("id", id).single();
  if (existing?.locked) return { error: "This post is approved and locked." };
  const { error } = await supabase.from("social_posts").update({ caption, updated_by: user.id }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/social-studio/${id}`);
  return { error: null };
}

export async function setSocialStatus(id: string, status: ContentStatus) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  if (status === "approved") {
    await requirePermission("approve_content");
    const { data: current } = await supabase.from("social_posts").select("*").eq("id", id).single();
    if (current) {
      await supabase.from("content_versions").insert({ content_type: "social_post", content_id: id, version: current.version, snapshot: current as unknown as Record<string, unknown>, created_by: user.id });
      await supabase.from("social_posts").update({ status, locked: true, version: current.version + 1, updated_by: user.id }).eq("id", id);
    }
  } else {
    await supabase.from("social_posts").update({ status, updated_by: user.id }).eq("id", id);
  }

  revalidatePath("/social-studio");
  revalidatePath(`/social-studio/${id}`);
  return { error: null };
}
