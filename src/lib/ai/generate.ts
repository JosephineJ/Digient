import "server-only";
import { createClient } from "@/lib/supabase/server";
import { generateText, type GenerateRequest } from "@/lib/ai/provider";
import { retrieveKnowledge } from "@/lib/ai/knowledge";
import type { BrandProfileRow } from "@/lib/types/database";

export function buildBrandSystemPrompt(brandName: string, profile: BrandProfileRow | null, retrievedContext: string[]): string {
  const lines = [
    `You are a marketing copywriter working exclusively for the brand "${brandName}".`,
    "Write copy that is specific and useful, not generic AI filler. Avoid clichés such as 'in today's fast-paced world', 'unlock your potential', excessive exclamation marks, or empty superlatives.",
  ];

  if (profile) {
    if (profile.company_description) lines.push(`Company: ${profile.company_description}`);
    if (profile.products_services) lines.push(`Products/services: ${profile.products_services}`);
    if (profile.target_audience) lines.push(`Target audience: ${profile.target_audience}`);
    if (profile.brand_tone) lines.push(`Tone of voice: ${profile.brand_tone}`);
    if (profile.differentiators) lines.push(`Differentiators: ${profile.differentiators}`);
    if (profile.approved_terminology?.length) lines.push(`Preferred terminology: ${profile.approved_terminology.join(", ")}`);
    if (profile.restricted_terminology?.length) lines.push(`Never use these terms: ${profile.restricted_terminology.join(", ")}`);
    if (profile.claims_allowed?.length) lines.push(`Claims you may make: ${profile.claims_allowed.join(", ")}`);
    if (profile.claims_disallowed?.length) lines.push(`Claims you must NOT make: ${profile.claims_disallowed.join(", ")}`);
    if (profile.compliance_notes) lines.push(`Compliance notes: ${profile.compliance_notes}`);
    if (profile.requires_medical_disclaimer) lines.push("This brand requires a medical disclaimer on any health-related claims.");
    if (profile.ai_system_instructions) lines.push(`Additional brand instructions: ${profile.ai_system_instructions}`);
  }

  if (retrievedContext.length) {
    lines.push("", "Approved brand knowledge to ground your answer (do not contradict this):");
    retrievedContext.forEach((c, i) => lines.push(`[Source ${i + 1}] ${c}`));
  }

  return lines.join("\n");
}

export interface GenerateContentArgs {
  brandId: string;
  brandName: string;
  contentType: string;
  contentId?: string;
  prompt: string;
  action?: string;
  userId: string;
  maxTokens?: number;
}

export async function generateBrandedContent(args: GenerateContentArgs) {
  const supabase = await createClient();
  const { data: profile } = await supabase.from("brand_profiles").select("*").eq("brand_id", args.brandId).maybeSingle();

  const retrieved = await retrieveKnowledge(args.brandId, args.prompt);
  const system = buildBrandSystemPrompt(args.brandName, profile, retrieved.map((r) => r.content));

  const req: GenerateRequest = { system, prompt: args.prompt, maxTokens: args.maxTokens };
  const result = await generateText(req);

  await supabase.from("generated_outputs").insert({
    brand_id: args.brandId,
    content_type: args.contentType,
    content_id: args.contentId ?? null,
    action: args.action ?? "generate",
    prompt: args.prompt,
    retrieved_sources: retrieved.map((r) => ({ document_id: r.documentId, similarity: r.similarity })),
    ai_provider: result.provider,
    ai_model: result.model,
    input_tokens: result.inputTokens ?? null,
    output_tokens: result.outputTokens ?? null,
    output: result.text,
    approval_status: "pending",
    created_by: args.userId,
  });

  return result;
}
