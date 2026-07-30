import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import type { LeadStatus, LeadPriority } from "@/lib/types/database";

const COLUMNS: (keyof Record<string, unknown>)[] = [
  "full_name", "email", "phone", "company", "job_title", "country", "city", "lead_source",
  "status", "priority", "lead_score", "estimated_deal_value", "currency", "date_created",
  "next_follow_up_date", "assigned_to", "notes",
];

function toCsvValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(user.profile.role, "export_all_data") && !can(user.profile.role, "view_dashboards")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);
  const sp = request.nextUrl.searchParams;

  let query = supabase.from("leads").select("*").is("deleted_at", null);
  if (brandIds) query = query.in("brand_id", brandIds);
  if (sp.get("status")) query = query.eq("status", sp.get("status") as LeadStatus);
  if (sp.get("country")) query = query.eq("country", sp.get("country")!);
  if (sp.get("source")) query = query.eq("lead_source", sp.get("source")!);
  if (sp.get("campaign")) query = query.eq("campaign_id", sp.get("campaign")!);
  if (sp.get("priority")) query = query.eq("priority", sp.get("priority") as LeadPriority);
  if (sp.get("q")) {
    const like = `%${sp.get("q")}%`;
    query = query.or(`full_name.ilike.${like},company.ilike.${like},email.ilike.${like}`);
  }

  // Bounded export size keeps this endpoint safe at the 50k-lead scale target;
  // larger exports should be scheduled reports (Reports module) rather than a live download.
  const { data, error } = await query.order("date_created", { ascending: false }).limit(20000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const rows = data ?? [];
  const header = COLUMNS.join(",");
  const body = rows.map((row) => COLUMNS.map((c) => toCsvValue((row as Record<string, unknown>)[c as string])).join(",")).join("\n");
  const csv = `${header}\n${body}`;

  await supabase.from("audit_logs").insert({
    actor_id: user.id, action: "export", entity_type: "leads", metadata: { count: rows.length, filters: Object.fromEntries(sp.entries()) },
  });

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-export-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
