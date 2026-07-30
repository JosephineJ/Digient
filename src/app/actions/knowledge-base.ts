"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { chunkText, embedText, embeddingsConfigured } from "@/lib/ai/embeddings";
import type { KnowledgeStatus } from "@/lib/types/database";

export async function ingestKnowledgeDocument(brandId: string, title: string, rawText: string, fileId?: string) {
  const user = await requirePermission("manage_templates");
  const supabase = await createClient();

  const { data: doc, error: insertError } = await supabase
    .from("knowledge_documents")
    .insert({ brand_id: brandId, title, raw_text: rawText, file_id: fileId ?? null, status: "draft", source_type: fileId ? "upload" : "manual", created_by: user.id })
    .select("id")
    .single();
  if (insertError) return { error: insertError.message };

  if (!embeddingsConfigured()) {
    return { error: "OPENAI_API_KEY is not configured, so this document was saved but not embedded. Configure it to enable retrieval (see docs/AI_PROVIDERS.md).", id: doc.id };
  }

  const chunks = chunkText(rawText);
  let chunkCount = 0;
  for (let i = 0; i < chunks.length; i++) {
    try {
      const embedding = await embedText(chunks[i]);
      await supabase.from("knowledge_chunks").insert({
        document_id: doc.id, brand_id: brandId, chunk_index: i, content: chunks[i],
        embedding: embedding as unknown as string, status: "draft",
      });
      chunkCount++;
    } catch (err) {
      console.error("[ingestKnowledgeDocument] chunk embed failed", err);
    }
  }

  await supabase.from("knowledge_documents").update({ chunk_count: chunkCount, ingested_at: new Date().toISOString() }).eq("id", doc.id);

  revalidatePath("/knowledge-base");
  return { error: null, id: doc.id, chunkCount };
}

export async function setKnowledgeStatus(documentId: string, status: KnowledgeStatus) {
  await requirePermission("manage_templates");
  const supabase = await createClient();
  const { error: docError } = await supabase.from("knowledge_documents").update({ status }).eq("id", documentId);
  if (docError) return { error: docError.message };
  await supabase.from("knowledge_chunks").update({ status }).eq("document_id", documentId);
  revalidatePath("/knowledge-base");
  return { error: null };
}

export async function deleteKnowledgeDocument(documentId: string) {
  await requirePermission("delete_records");
  const supabase = await createClient();
  const { error } = await supabase.from("knowledge_documents").update({ deleted_at: new Date().toISOString() }).eq("id", documentId);
  if (error) return { error: error.message };
  revalidatePath("/knowledge-base");
  return { error: null };
}
