import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getSignedUrl } from "@/lib/storage";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const supabase = await createClient();
  const { data: file } = await supabase.from("files").select("storage_path, download_count").eq("id", id).maybeSingle();
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const url = await getSignedUrl(file.storage_path, 900);
  if (!url) return NextResponse.json({ error: "Could not sign URL" }, { status: 500 });

  await supabase.from("files").update({ download_count: (file.download_count ?? 0) + 1, last_used_at: new Date().toISOString() }).eq("id", id);

  return NextResponse.json({ url });
}
