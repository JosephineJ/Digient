import "server-only";

export type AiProvider = "openai" | "gemini" | "anthropic" | "template";

export interface GenerateRequest {
  system: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface GenerateResult {
  text: string;
  provider: AiProvider;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
}

function pickConfiguredProvider(): { provider: AiProvider; model: string } | null {
  if (process.env.ANTHROPIC_API_KEY) return { provider: "anthropic", model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5" };
  if (process.env.OPENAI_API_KEY) return { provider: "openai", model: process.env.OPENAI_MODEL || "gpt-4o-mini" };
  if (process.env.GOOGLE_GEMINI_API_KEY) return { provider: "gemini", model: process.env.GOOGLE_GEMINI_MODEL || "gemini-1.5-flash" };
  return null;
}

async function callAnthropic(req: GenerateRequest, model: string): Promise<GenerateResult> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: req.maxTokens ?? 1200,
      temperature: req.temperature ?? 0.7,
      system: req.system,
      messages: [{ role: "user", content: req.prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic API error (${res.status}): ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  return {
    text: json.content?.[0]?.text ?? "",
    provider: "anthropic",
    model,
    inputTokens: json.usage?.input_tokens,
    outputTokens: json.usage?.output_tokens,
  };
}

async function callOpenAi(req: GenerateRequest, model: string): Promise<GenerateResult> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model,
      max_tokens: req.maxTokens ?? 1200,
      temperature: req.temperature ?? 0.7,
      messages: [
        { role: "system", content: req.system },
        { role: "user", content: req.prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI API error (${res.status}): ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  return {
    text: json.choices?.[0]?.message?.content ?? "",
    provider: "openai",
    model,
    inputTokens: json.usage?.prompt_tokens,
    outputTokens: json.usage?.completion_tokens,
  };
}

async function callGemini(req: GenerateRequest, model: string): Promise<GenerateResult> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GOOGLE_GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: req.system }] },
      contents: [{ role: "user", parts: [{ text: req.prompt }] }],
      generationConfig: { temperature: req.temperature ?? 0.7, maxOutputTokens: req.maxTokens ?? 1200 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error (${res.status}): ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  return {
    text: json.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join("") ?? "",
    provider: "gemini",
    model,
    inputTokens: json.usageMetadata?.promptTokenCount,
    outputTokens: json.usageMetadata?.candidatesTokenCount,
  };
}

/**
 * Deterministic, clearly-labelled fallback used only when no AI provider is
 * configured. It keeps every generation workflow (brief -> draft -> review ->
 * approve) fully functional in a fresh deployment, without ever pretending
 * template output came from a model.
 */
function templateFallback(req: GenerateRequest): GenerateResult {
  const text = [
    "[Draft generated without an AI provider configured]",
    "",
    "Add OPENAI_API_KEY, ANTHROPIC_API_KEY or GOOGLE_GEMINI_API_KEY in your environment to enable real AI generation (see docs/AI_PROVIDERS.md).",
    "",
    "Brief received:",
    req.prompt,
  ].join("\n");
  return { text, provider: "template", model: "none" };
}

export async function generateText(req: GenerateRequest): Promise<GenerateResult> {
  const picked = pickConfiguredProvider();
  if (!picked) return templateFallback(req);

  try {
    if (picked.provider === "anthropic") return await callAnthropic(req, picked.model);
    if (picked.provider === "openai") return await callOpenAi(req, picked.model);
    return await callGemini(req, picked.model);
  } catch (err) {
    throw err instanceof Error ? err : new Error("AI generation failed");
  }
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY);
}
