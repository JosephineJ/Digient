import "server-only";
import { createClient } from "@/lib/supabase/server";
import { embedText, embeddingsConfigured } from "@/lib/ai/embeddings";

export interface RetrievedSource {
  documentId: string;
  content: string;
  similarity: number;
}

/**
 * Retrieval step of the RAG pipeline: embeds the query, matches approved
 * chunks for the brand via the match_knowledge_chunks Postgres function
 * (pgvector cosine distance), and returns the top results as grounding
 * context. Restricted/draft/archived chunks are excluded at the SQL level
 * (see match_knowledge_chunks + RLS in the migrations) — this function never
 * receives them regardless of caller intent.
 */
export async function retrieveKnowledge(brandId: string, query: string, matchCount = 6): Promise<RetrievedSource[]> {
  if (!embeddingsConfigured()) return [];

  try {
    const embedding = await embedText(query);
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("match_knowledge_chunks", {
      query_embedding: embedding as unknown as string,
      target_brand_id: brandId,
      match_count: matchCount,
    });
    if (error) {
      console.error("[retrieveKnowledge]", error.message);
      return [];
    }
    return (data ?? []).map((r: { document_id: string; content: string; similarity: number }) => ({
      documentId: r.document_id,
      content: r.content,
      similarity: r.similarity,
    }));
  } catch (err) {
    console.error("[retrieveKnowledge]", err instanceof Error ? err.message : err);
    return [];
  }
}
