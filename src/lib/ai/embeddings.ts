import "server-only";

const EMBEDDING_MODEL = "text-embedding-3-small";

export function embeddingsConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function embedText(text: string): Promise<number[]> {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is required for embeddings (used for the AI Knowledge Base).");
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: EMBEDDING_MODEL, input: text.slice(0, 8000) }),
  });
  if (!res.ok) throw new Error(`Embeddings API error (${res.status}): ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  return json.data[0].embedding as number[];
}

/** Splits text into ~800 character chunks on paragraph boundaries where possible. */
export function chunkText(text: string, maxChars = 800): string[] {
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current = "";

  for (const p of paragraphs) {
    if ((current + "\n\n" + p).length > maxChars && current) {
      chunks.push(current);
      current = p;
    } else {
      current = current ? `${current}\n\n${p}` : p;
    }
    while (current.length > maxChars) {
      chunks.push(current.slice(0, maxChars));
      current = current.slice(maxChars);
    }
  }
  if (current) chunks.push(current);
  return chunks;
}
