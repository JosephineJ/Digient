import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { runSync } from "@/lib/integrations/sync";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.profile.role, "manage_integrations")) {
    return NextResponse.json({ error: "Only admins can synchronise data sources." }, { status: 403 });
  }

  const { id } = await params;

  try {
    const result = await runSync(id, user.id, process.env.GOOGLE_SHEETS_API_KEY);
    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sync failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
