"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { generateBrandedContent } from "@/lib/ai/generate";
import { buildEditPrompt, type EditAction } from "@/lib/ai/edit-actions";
import type { ContentStatus } from "@/lib/types/database";
import { slugify } from "@/lib/utils";
import { computeSeoChecklist } from "@/lib/seo-checklist";
import type { BlogPostRow } from "@/lib/types/database";

export interface BlogBrief {
  brand_id: string;
  topic: string;
  primary_keyword?: string;
  secondary_keywords?: string;
  search_intent?: string;
  target_audience?: string;
  target_location?: string;
  word_count_target?: string;
  cta?: string;
  required_faqs?: string;
  tone?: string;
  objective?: string;
}

function briefToPrompt(brief: BlogBrief): string {
  return [
    `Write a complete, publish-ready SEO blog article on the topic: "${brief.topic}".`,
    brief.primary_keyword ? `Primary keyword: ${brief.primary_keyword} (use naturally, do not stuff).` : "",
    brief.secondary_keywords ? `Secondary keywords: ${brief.secondary_keywords}` : "",
    brief.search_intent ? `Search intent: ${brief.search_intent}` : "",
    brief.target_audience ? `Audience: ${brief.target_audience}` : "",
    brief.target_location ? `Target location: ${brief.target_location}` : "",
    brief.tone ? `Tone: ${brief.tone}` : "",
    brief.objective ? `Objective: ${brief.objective}` : "",
    brief.word_count_target ? `Target length: ~${brief.word_count_target} words` : "",
    brief.required_faqs ? `Include an FAQ section covering: ${brief.required_faqs}` : "Include a short FAQ section with 3 relevant questions.",
    brief.cta ? `End with this call to action: ${brief.cta}` : "",
    "",
    "Structure the article with a short introduction, clear H2/H3 subheadings written as markdown (##, ###), and the FAQ section at the end.",
    "Do not claim the article will rank in search results — that cannot be promised.",
  ].filter(Boolean).join("\n");
}

export async function createBlogPost(brief: BlogBrief, brandName: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  const { data: post, error: insertError } = await supabase
    .from("blog_posts")
    .insert({
      brand_id: brief.brand_id, topic: brief.topic, primary_keyword: brief.primary_keyword || null,
      secondary_keywords: brief.secondary_keywords ? brief.secondary_keywords.split(",").map((s) => s.trim()) : null,
      search_intent: brief.search_intent || null, target_audience: brief.target_audience || null,
      target_location: brief.target_location || null, word_count_target: brief.word_count_target ? Number(brief.word_count_target) : null,
      cta: brief.cta || null, required_faqs: brief.required_faqs ? brief.required_faqs.split(",").map((s) => s.trim()) : null,
      tone: brief.tone || null, objective: brief.objective || null,
      seo_title: brief.topic, url_slug: slugify(brief.topic), meta_title: brief.topic,
      status: "draft", author_id: user.id, created_by: user.id, updated_by: user.id,
    })
    .select("id")
    .single();
  if (insertError) return { error: insertError.message };

  try {
    const result = await generateBrandedContent({
      brandId: brief.brand_id, brandName, contentType: "blog_post", contentId: post.id, prompt: briefToPrompt(brief), userId: user.id,
    });

    const checklist = computeSeoChecklist({
      title: brief.topic, h1: brief.topic, metaDescription: null, urlSlug: slugify(brief.topic),
      body: result.text, primaryKeyword: brief.primary_keyword, cta: brief.cta,
    });

    await supabase.from("blog_posts").update({
      body: result.text, intro: result.text.split("\n\n").slice(0, 2).join("\n\n"), h1: brief.topic,
      content_score: checklist.score, seo_checklist: checklist as unknown as Record<string, boolean>,
    }).eq("id", post.id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed", id: post.id };
  }

  revalidatePath("/blog-studio");
  return { error: null, id: post.id };
}

export async function regenerateBlogBody(id: string, action: EditAction, extra?: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { data: post } = await supabase.from("blog_posts").select("*, brands(name)").eq("id", id).single();
  if (!post) return { error: "Blog post not found" };
  if (post.locked) return { error: "This post is approved and locked." };

  try {
    const brandName = (post as unknown as { brands?: { name?: string } }).brands?.name ?? "Brand";
    const result = await generateBrandedContent({ brandId: post.brand_id, brandName, contentType: "blog_post", contentId: id, prompt: buildEditPrompt(action, post.body ?? "", extra), action, userId: user.id });
    const checklist = computeSeoChecklist({
      title: post.seo_title, h1: post.h1, metaDescription: post.meta_description, urlSlug: post.url_slug,
      body: result.text, primaryKeyword: post.primary_keyword, cta: post.cta,
    });
    await supabase.from("blog_posts").update({ body: result.text, content_score: checklist.score, seo_checklist: checklist as unknown as Record<string, boolean> }).eq("id", id);
    revalidatePath(`/blog-studio/${id}`);
    return { error: null, text: result.text };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed" };
  }
}

export async function updateBlogFields(id: string, patch: Partial<Omit<BlogPostRow, "id" | "created_at" | "updated_at">>) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { data: existing } = await supabase.from("blog_posts").select("*").eq("id", id).single();
  if (!existing) return { error: "Not found" };
  if (existing.locked) return { error: "This post is approved and locked." };

  const merged = { ...existing, ...patch };
  const checklist = computeSeoChecklist({
    title: merged.seo_title, h1: merged.h1, metaDescription: merged.meta_description, urlSlug: merged.url_slug,
    body: merged.body, primaryKeyword: merged.primary_keyword, internalLinks: merged.internal_links,
    externalSources: merged.external_sources, faqSection: merged.faq_section, cta: merged.cta,
  });

  const { error } = await supabase.from("blog_posts").update({
    ...patch, content_score: checklist.score, seo_checklist: checklist as unknown as Record<string, boolean>, updated_by: user.id,
  }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/blog-studio/${id}`);
  return { error: null };
}

export async function setBlogStatus(id: string, status: ContentStatus) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  if (status === "approved") {
    await requirePermission("approve_content");
    const { data: current } = await supabase.from("blog_posts").select("*").eq("id", id).single();
    if (current) {
      await supabase.from("content_versions").insert({ content_type: "blog_post", content_id: id, version: current.version, snapshot: current as unknown as Record<string, unknown>, created_by: user.id });
      await supabase.from("blog_posts").update({ status, locked: true, version: current.version + 1, updated_by: user.id }).eq("id", id);
    }
  } else {
    await supabase.from("blog_posts").update({ status, updated_by: user.id }).eq("id", id);
  }

  revalidatePath("/blog-studio");
  revalidatePath(`/blog-studio/${id}`);
  return { error: null };
}
