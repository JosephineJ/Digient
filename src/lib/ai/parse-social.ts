export interface ParsedSocialOutput {
  hook?: string;
  caption?: string;
  imageHeadline?: string;
  supportingCopy?: string;
  altText?: string;
  visualConcept?: string;
  imagePrompt?: string;
  hashtags?: string[];
  recommendedPostingTime?: string;
  raw: string;
}

const LABELS: Record<string, keyof Omit<ParsedSocialOutput, "raw" | "hashtags">> = {
  hook: "hook",
  caption: "caption",
  "image headline": "imageHeadline",
  "supporting copy": "supportingCopy",
  "alt text": "altText",
  "visual concept": "visualConcept",
  "image prompt": "imagePrompt",
  "recommended posting time": "recommendedPostingTime",
};

/** Parses a labelled AI response (e.g. "Hook: ...\nCaption: ...") into structured fields. Falls back gracefully if the model didn't follow the format. */
export function parseSocialOutput(text: string): ParsedSocialOutput {
  const result: ParsedSocialOutput = { raw: text };
  const lines = text.split("\n");
  let currentKey: keyof Omit<ParsedSocialOutput, "raw" | "hashtags"> | null = null;
  let buffer: string[] = [];

  function flush() {
    if (currentKey && buffer.length) {
      result[currentKey] = buffer.join("\n").trim();
    }
    buffer = [];
  }

  for (const line of lines) {
    const match = line.match(/^\s*\**([a-zA-Z ]+?)\**\s*:\s*(.*)$/);
    const label = match?.[1]?.toLowerCase().trim();
    if (label && LABELS[label]) {
      flush();
      currentKey = LABELS[label];
      if (match![2]) buffer.push(match![2]);
    } else if (label === "hashtags") {
      flush();
      currentKey = null;
      result.hashtags = (match?.[2] ?? "").split(/[\s,]+/).filter((h) => h.startsWith("#"));
    } else if (currentKey) {
      buffer.push(line);
    }
  }
  flush();

  if (!result.hashtags) {
    result.hashtags = Array.from(text.matchAll(/#[a-zA-Z0-9_]+/g)).map((m) => m[0]);
  }
  if (!result.caption) {
    result.caption = text;
  }

  return result;
}
