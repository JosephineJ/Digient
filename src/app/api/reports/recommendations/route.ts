import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { generateText } from "@/lib/ai/provider";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { facts } = (await request.json()) as { facts: string };
  if (!facts) return NextResponse.json({ error: "Missing report facts" }, { status: 400 });

  try {
    const result = await generateText({
      system:
        "You are a marketing analyst. Given factual metrics, produce 3-5 short, specific, actionable recommendations. " +
        "Never state a recommendation as a fact — recommendations are suggestions, not certainties. Do not repeat the raw numbers back verbatim; interpret them.",
      prompt: `Here are this period's marketing metrics:\n\n${facts}\n\nGive recommended next actions.`,
      maxTokens: 500,
    });
    return NextResponse.json({ text: result.text, provider: result.provider });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to generate recommendations" }, { status: 500 });
  }
}
