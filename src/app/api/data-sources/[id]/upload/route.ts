import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { parseCsvText, parseXlsxBuffer } from "@/lib/integrations/parse";
import { syncSheet } from "@/lib/integrations/sync";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.profile.role, "manage_integrations")) {
    return NextResponse.json({ error: "Only admins can upload to a data source." }, { status: 403 });
  }

  const { id } = await params;
  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "File exceeds the 15MB upload limit." }, { status: 400 });

  const supabase = createServiceRoleClient();
  const { data: source, error: sourceError } = await supabase.from("data_sources").select("*").eq("id", id).single();
  if (sourceError || !source) return NextResponse.json({ error: "Data source not found." }, { status: 404 });

  try {
    const isCsv = file.type.includes("csv") || file.name.endsWith(".csv");
    const sheet = isCsv ? parseCsvText(await file.text()) : parseXlsxBuffer(await file.arrayBuffer());

    const { data: log } = await supabase
      .from("sync_logs")
      .insert({ data_source_id: id, status: "running", triggered_by: user.id })
      .select("id")
      .single();

    const result = await syncSheet(source, sheet);

    await supabase
      .from("data_sources")
      .update({
        last_synced_at: new Date().toISOString(),
        last_sync_status: "success",
        last_row_count: result.processed,
      })
      .eq("id", id);

    if (log) {
      await supabase
        .from("sync_logs")
        .update({
          status: "success",
          rows_processed: result.processed,
          rows_inserted: result.inserted,
          rows_updated: result.updated,
          rows_failed: result.failed,
          finished_at: new Date().toISOString(),
        })
        .eq("id", log.id);
    }

    return NextResponse.json({ result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    await supabase.from("data_sources").update({ last_sync_status: "error" }).eq("id", id);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
