export type EditAction =
  | "regenerate" | "shorten" | "expand" | "more_professional" | "less_formal" | "remove_ai_language"
  | "improve_seo" | "add_keywords" | "stronger_cta" | "translate" | "variations";

export const EDIT_ACTION_LABELS: Record<EditAction, string> = {
  regenerate: "Regenerate",
  shorten: "Shorten",
  expand: "Expand",
  more_professional: "Make more professional",
  less_formal: "Make less formal",
  remove_ai_language: "Remove generic AI language",
  improve_seo: "Improve SEO",
  add_keywords: "Add keywords naturally",
  stronger_cta: "Add a stronger CTA",
  translate: "Translate",
  variations: "Create variations",
};

export function buildEditPrompt(action: EditAction, currentBody: string, extra?: string): string {
  switch (action) {
    case "regenerate":
      return `Rewrite the following content from scratch, keeping the same intent:\n\n${currentBody}`;
    case "shorten":
      return `Shorten the following content by roughly 30% while keeping the key message and CTA:\n\n${currentBody}`;
    case "expand":
      return `Expand the following content with more concrete detail, roughly 40% longer:\n\n${currentBody}`;
    case "more_professional":
      return `Rewrite the following content in a more professional, polished tone:\n\n${currentBody}`;
    case "less_formal":
      return `Rewrite the following content in a more conversational, less formal tone:\n\n${currentBody}`;
    case "remove_ai_language":
      return `Rewrite the following content to remove generic AI-sounding phrases, clichés and filler words. Keep it specific and concrete:\n\n${currentBody}`;
    case "improve_seo":
      return `Improve the SEO of the following content — strengthen the heading structure, keyword placement, and scannability — without keyword stuffing:\n\n${currentBody}`;
    case "add_keywords":
      return `Naturally weave in these keywords without keyword stuffing: ${extra ?? "(no keywords supplied)"}\n\nContent:\n${currentBody}`;
    case "stronger_cta":
      return `Rewrite the following content with a stronger, clearer call to action:\n\n${currentBody}`;
    case "translate":
      return `Translate the following content into ${extra ?? "Spanish"}, preserving tone and meaning:\n\n${currentBody}`;
    case "variations":
      return `Produce 3 distinct variations of the following content, clearly labelled "Variation 1", "Variation 2", "Variation 3":\n\n${currentBody}`;
    default:
      return currentBody;
  }
}
