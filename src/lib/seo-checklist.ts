export interface SeoChecklistInput {
  title?: string | null;
  h1?: string | null;
  metaDescription?: string | null;
  urlSlug?: string | null;
  body?: string | null;
  primaryKeyword?: string | null;
  internalLinks?: string[] | null;
  externalSources?: string[] | null;
  faqSection?: unknown;
  cta?: string | null;
}

export interface SeoChecklistResult {
  keyword_in_title: boolean;
  keyword_in_h1: boolean;
  keyword_in_first_100_words: boolean;
  keyword_in_meta_description: boolean;
  keyword_in_slug: boolean;
  has_internal_links: boolean;
  has_external_citations: boolean;
  has_faq: boolean;
  has_cta: boolean;
  readable_length: boolean;
  score: number;
}

export function computeSeoChecklist(input: SeoChecklistInput): SeoChecklistResult {
  const kw = (input.primaryKeyword ?? "").toLowerCase().trim();
  const has = (text?: string | null) => Boolean(kw && text && text.toLowerCase().includes(kw));
  const first100 = (input.body ?? "").split(/\s+/).slice(0, 100).join(" ");

  const checklist: SeoChecklistResult = {
    keyword_in_title: has(input.title),
    keyword_in_h1: has(input.h1),
    keyword_in_first_100_words: has(first100),
    keyword_in_meta_description: has(input.metaDescription),
    keyword_in_slug: Boolean(kw && input.urlSlug?.toLowerCase().includes(kw.replace(/\s+/g, "-"))),
    has_internal_links: Boolean(input.internalLinks?.length),
    has_external_citations: Boolean(input.externalSources?.length),
    has_faq: Boolean(input.faqSection && Array.isArray(input.faqSection) ? input.faqSection.length > 0 : Boolean(input.faqSection)),
    has_cta: Boolean(input.cta),
    readable_length: (input.body?.split(/\s+/).length ?? 0) >= 250,
    score: 0,
  };

  const checks = Object.entries(checklist).filter(([k]) => k !== "score") as [string, boolean][];
  const passed = checks.filter(([, v]) => v).length;
  checklist.score = Math.round((passed / checks.length) * 100);

  return checklist;
}
