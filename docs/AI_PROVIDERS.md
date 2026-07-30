# AI Provider Setup Guide

## How provider selection works

`src/lib/ai/provider.ts` checks environment variables in this priority order and
uses the **first one found**:

1. `ANTHROPIC_API_KEY` → Anthropic Claude (`ANTHROPIC_MODEL`, default `claude-sonnet-4-5`)
2. `OPENAI_API_KEY` → OpenAI (`OPENAI_MODEL`, default `gpt-4o-mini`)
3. `GOOGLE_GEMINI_API_KEY` → Google Gemini (`GOOGLE_GEMINI_MODEL`, default `gemini-1.5-flash`)
4. **None configured** → a deterministic, clearly-labelled template draft (no
   external call at all)

Set exactly one to pick your provider, or set none to run the whole platform without
any AI cost while you evaluate it — every Studio's brief → draft → review → approve
workflow still works, and the draft output explicitly says
`[Draft generated without an AI provider configured]` so nobody mistakes it for real
AI output.

All calls happen via plain `fetch()` to each provider's REST API from server-only
code (Server Actions / Route Handlers) — no SDK dependency, and the key never
reaches the browser.

## Getting API keys

- **OpenAI** — platform.openai.com → API keys. Also required for embeddings (AI
  Knowledge Base retrieval uses `text-embedding-3-small`) — set `OPENAI_API_KEY`
  even if you pick Anthropic or Gemini as your main generation provider, if you want
  RAG retrieval to work.
- **Anthropic** — console.anthropic.com → API Keys.
- **Google Gemini** — aistudio.google.com → Get API key.

## Brand grounding (how generation stays on-brand)

Every generation call builds a system prompt from that brand's `brand_profiles` row
(`src/lib/ai/generate.ts` → `buildBrandSystemPrompt`): company description, products,
audience, tone, approved/restricted terminology, allowed/disallowed claims, and any
free-text "AI system instructions" set in Brand Repository. This happens for every
brand automatically — there is nothing brand-specific hardcoded in the AI layer
itself; the four seeded brand profiles (Digient, OptiKPI, Bookzzy, Craft32 Dental) are
just data rows, exactly like a fifth brand you add later would be.

## Retrieval-augmented generation (RAG)

If `OPENAI_API_KEY` is set, every generation call also retrieves the top matching
**approved** knowledge chunks for that brand (pgvector cosine similarity,
`match_knowledge_chunks()`) and includes them as grounding context. Draft, archived
and restricted knowledge is excluded at the SQL level — see `docs/SCHEMA.md`. Without
`OPENAI_API_KEY`, retrieval is skipped silently and generation still runs on brand
profile grounding alone.

## Editing actions

Each Studio's "Regenerate / Shorten / Expand / Make more professional / Remove AI
language / Improve SEO / Add keywords / Stronger CTA / Translate / Variations"
buttons all route through the same provider layer with a different instruction
prefix (`src/lib/ai/edit-actions.ts`) — there is one generation pipeline, not one
per action.

## Logging, cost and rate limiting

Every call — brief generation and every edit action — is logged to
`generated_outputs`: brand, prompt, retrieved sources, provider, model, token counts,
output, approval status, and the user who triggered it. This is the audit trail
requested by the spec (§16, §26); it does not currently compute a cost estimate in
USD (the column exists — `estimated_cost_usd` — populate it if you want per-provider
pricing math) and does not yet enforce a rate limit at the application layer beyond
what each provider's API itself enforces — add a limiter (e.g. a per-user counter in
`generated_outputs` checked before calling `generateText`) before exposing this to a
large team on a paid AI plan.

## Sensitive data warning

Lead records contain PII. `generateBrandedContent` does not currently pass raw lead
data into prompts by default — content generation prompts come from Studio briefs,
not from lead records — but if you extend the app to generate content *from* lead
data (e.g. a personalised outreach email), add the PII warning UI called for in the
spec (§27) before sending that data to an external AI provider, and gate it behind
an explicit admin-configured opt-in.
