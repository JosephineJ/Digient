"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { generateBrandedContent } from "@/lib/ai/generate";
import { parseLabelledSections } from "@/lib/ai/parse-labelled";
import type { ContentStatus } from "@/lib/types/database";
import { buildEditPrompt, type EditAction } from "@/lib/ai/edit-actions";

export interface VideoBrief {
  brand_id: string;
  video_type: string;
  aspect_ratio: string;
  target_duration_seconds?: string;
  topic: string;
  audience?: string;
  tone?: string;
  cta?: string;
}

const LABEL_MAP: Record<string, string> = {
  concept: "concept", title: "title", hook: "hook", script: "script", voiceover: "voiceover",
  storyboard: "storyboard", "on-screen text": "onScreenText", "on screen text": "onScreenText",
  "b-roll suggestions": "bRoll", "b roll suggestions": "bRoll", caption: "caption", cta: "cta",
  "thumbnail text": "thumbnailText", "thumbnail prompt": "thumbnailPrompt", "editing notes": "editingNotes",
  "music mood": "musicMood",
};

function briefToPrompt(brief: VideoBrief): string {
  return [
    `Create a complete video production pack for a "${brief.video_type}" video about: "${brief.topic}".`,
    `Aspect ratio: ${brief.aspect_ratio}. ${brief.target_duration_seconds ? `Target duration: ~${brief.target_duration_seconds} seconds.` : ""}`,
    brief.audience ? `Audience: ${brief.audience}` : "",
    brief.tone ? `Tone: ${brief.tone}` : "",
    brief.cta ? `CTA: ${brief.cta}` : "",
    "",
    "This will be produced manually in Canva, CapCut or Premiere Pro — no video-generation API is configured, so give a complete, usable text production pack.",
    "Respond using exactly this labelled format:",
    "Concept: <one paragraph concept>",
    "Title: <video title>",
    "Hook: <first 3 seconds>",
    "Script: <full spoken script with scene markers>",
    "Voiceover: <voiceover-only version of the script>",
    "Storyboard: <numbered scene-by-scene list: visual, on-screen text, duration>",
    "On-screen text: <key on-screen text callouts>",
    "B-roll suggestions: <list of b-roll shot ideas>",
    "Caption: <social caption to publish alongside the video>",
    "CTA: <closing call to action>",
    "Thumbnail text: <short thumbnail text>",
    "Thumbnail prompt: <AI image-generation prompt for the thumbnail>",
    "Editing notes: <pacing, transitions, captions style>",
    "Music mood: <music style/mood>",
  ].filter(Boolean).join("\n");
}

export async function createVideoProject(brief: VideoBrief, brandName: string) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  const { data: project, error: insertError } = await supabase
    .from("video_projects")
    .insert({
      brand_id: brief.brand_id, video_type: brief.video_type, aspect_ratio: brief.aspect_ratio,
      target_duration_seconds: brief.target_duration_seconds ? Number(brief.target_duration_seconds) : null,
      concept: brief.topic, production_status: "brief_only", status: "draft",
      created_by: user.id, updated_by: user.id,
    })
    .select("id")
    .single();
  if (insertError) return { error: insertError.message };

  try {
    const result = await generateBrandedContent({ brandId: brief.brand_id, brandName, contentType: "video_project", contentId: project.id, prompt: briefToPrompt(brief), userId: user.id });
    const parsed = parseLabelledSections(result.text, LABEL_MAP);
    await supabase.from("video_projects").update({
      concept: parsed.concept || brief.topic, title: parsed.title, hook: parsed.hook, script: parsed.script,
      voiceover: parsed.voiceover, storyboard: { raw: parsed.storyboard ?? "" }, on_screen_text: parsed.onScreenText,
      b_roll_suggestions: parsed.bRoll, caption: parsed.caption, cta: parsed.cta || brief.cta,
      thumbnail_text: parsed.thumbnailText, thumbnail_prompt: parsed.thumbnailPrompt,
      editing_notes: parsed.editingNotes, music_mood: parsed.musicMood,
    }).eq("id", project.id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed", id: project.id };
  }

  revalidatePath("/video-studio");
  return { error: null, id: project.id };
}

export async function regenerateVideoScript(id: string, action: EditAction) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();
  const { data: project } = await supabase.from("video_projects").select("*, brands(name)").eq("id", id).single();
  if (!project) return { error: "Not found" };
  if (project.locked) return { error: "This project is approved and locked." };

  try {
    const brandName = (project as unknown as { brands?: { name?: string } }).brands?.name ?? "Brand";
    const result = await generateBrandedContent({ brandId: project.brand_id, brandName, contentType: "video_project", contentId: id, prompt: buildEditPrompt(action, project.script ?? ""), action, userId: user.id });
    await supabase.from("video_projects").update({ script: result.text }).eq("id", id);
    revalidatePath(`/video-studio/${id}`);
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Generation failed" };
  }
}

export async function setVideoStatus(id: string, status: ContentStatus) {
  const user = await requirePermission("generate_content");
  const supabase = await createClient();

  if (status === "approved") {
    await requirePermission("approve_content");
    const { data: current } = await supabase.from("video_projects").select("*").eq("id", id).single();
    if (current) {
      await supabase.from("content_versions").insert({ content_type: "video_project", content_id: id, version: current.version, snapshot: current as unknown as Record<string, unknown>, created_by: user.id });
      await supabase.from("video_projects").update({ status, locked: true, version: current.version + 1, updated_by: user.id }).eq("id", id);
    }
  } else {
    await supabase.from("video_projects").update({ status, updated_by: user.id }).eq("id", id);
  }

  revalidatePath("/video-studio");
  revalidatePath(`/video-studio/${id}`);
  return { error: null };
}
