import "server-only";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { fetchCsvUrl, fetchViaApiKey, type ParsedRow, type ParsedSheet } from "@/lib/integrations/parse";
import type { DataSourceRow } from "@/lib/types/database";

export { MAPPABLE_FIELDS } from "@/lib/integrations/mappable-fields";

function get(row: ParsedRow, mapping: Record<string, string>, field: string): string | undefined {
  const column = mapping[field];
  if (!column) return undefined;
  const value = row[column];
  return value === "" ? undefined : value;
}

function toNumber(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const n = Number(String(value).replace(/[,\s]/g, ""));
  return Number.isFinite(n) ? n : undefined;
}

async function upsertLeads(source: DataSourceRow, sheet: ParsedSheet) {
  if (!source.brand_id) throw new Error("This data source has no brand assigned — leads must belong to a brand.");
  const brandId = source.brand_id;
  const supabase = createServiceRoleClient();
  const mapping = source.column_mapping;
  let inserted = 0;
  let updated = 0;
  let failed = 0;

  for (let i = 0; i < sheet.rows.length; i++) {
    const row = sheet.rows[i];
    try {
      const externalId = get(row, mapping, "external_row_id") || get(row, mapping, "email") || `row-${i}`;
      const fullName = get(row, mapping, "full_name");
      const firstName = get(row, mapping, "first_name");
      const lastName = get(row, mapping, "last_name");

      const payload = {
        brand_id: brandId,
        data_source_id: source.id,
        external_row_id: externalId,
        full_name: fullName || [firstName, lastName].filter(Boolean).join(" ") || null,
        first_name: firstName || null,
        last_name: lastName || null,
        company: get(row, mapping, "company") || null,
        job_title: get(row, mapping, "job_title") || null,
        email: get(row, mapping, "email") || null,
        phone: get(row, mapping, "phone") || null,
        country: get(row, mapping, "country") || null,
        city: get(row, mapping, "city") || null,
        region: get(row, mapping, "region") || null,
        product_interest: get(row, mapping, "product_interest") || null,
        lead_source: get(row, mapping, "lead_source") || null,
        website: get(row, mapping, "website") || null,
        linkedin_url: get(row, mapping, "linkedin_url") || null,
        industry: get(row, mapping, "industry") || null,
        company_size: get(row, mapping, "company_size") || null,
        estimated_deal_value: toNumber(get(row, mapping, "estimated_deal_value")) ?? null,
        currency: get(row, mapping, "currency") || "USD",
        notes: get(row, mapping, "notes") || null,
      };

      const { data: existing } = await supabase
        .from("leads")
        .select("id")
        .eq("data_source_id", source.id)
        .eq("external_row_id", externalId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase.from("leads").update(payload).eq("id", existing.id);
        if (error) throw error;
        updated++;
      } else {
        const { error } = await supabase.from("leads").insert({ ...payload, status: "new", priority: "medium" });
        if (error) throw error;
        inserted++;
      }
    } catch {
      failed++;
    }
  }

  return { inserted, updated, failed, processed: sheet.rows.length };
}

async function upsertAnalytics(source: DataSourceRow, sheet: ParsedSheet) {
  if (!source.brand_id) throw new Error("This data source has no brand assigned — analytics rows must belong to a brand.");
  const brandId = source.brand_id;
  const supabase = createServiceRoleClient();
  const mapping = source.column_mapping;
  let inserted = 0;
  let failed = 0;

  for (const row of sheet.rows) {
    try {
      const date = get(row, mapping, "date");
      if (!date) {
        failed++;
        continue;
      }
      const payload = {
        brand_id: brandId,
        data_source_id: source.id,
        website: get(row, mapping, "website") || null,
        date: new Date(date).toISOString().slice(0, 10),
        users: toNumber(get(row, mapping, "users")) ?? 0,
        new_users: toNumber(get(row, mapping, "new_users")) ?? 0,
        sessions: toNumber(get(row, mapping, "sessions")) ?? 0,
        engaged_sessions: toNumber(get(row, mapping, "engaged_sessions")) ?? 0,
        engagement_rate: toNumber(get(row, mapping, "engagement_rate")) ?? null,
        avg_engagement_time_seconds: toNumber(get(row, mapping, "avg_engagement_time_seconds")) ?? null,
        views: toNumber(get(row, mapping, "views")) ?? 0,
        events: toNumber(get(row, mapping, "events")) ?? 0,
        conversions: toNumber(get(row, mapping, "conversions")) ?? 0,
        organic_traffic: toNumber(get(row, mapping, "organic_traffic")) ?? 0,
        paid_traffic: toNumber(get(row, mapping, "paid_traffic")) ?? 0,
        referral_traffic: toNumber(get(row, mapping, "referral_traffic")) ?? 0,
        direct_traffic: toNumber(get(row, mapping, "direct_traffic")) ?? 0,
        social_traffic: toNumber(get(row, mapping, "social_traffic")) ?? 0,
        device_category: get(row, mapping, "device_category") || null,
        country: get(row, mapping, "country") || null,
        city: get(row, mapping, "city") || null,
      };

      const { error } = await supabase
        .from("analytics_daily")
        .upsert(payload, { onConflict: "brand_id,website,date,country,device_category" });
      if (error) throw error;
      inserted++;
    } catch {
      failed++;
    }
  }

  return { inserted, updated: 0, failed, processed: sheet.rows.length };
}

export async function fetchSheetForSource(source: DataSourceRow, apiKey?: string): Promise<ParsedSheet> {
  if (source.method === "google_sheets_api") {
    if (!apiKey) throw new Error("GOOGLE_SHEETS_API_KEY is not configured. Add it to your environment or switch this source to a CSV URL.");
    if (!source.spreadsheet_id) throw new Error("This data source has no spreadsheet ID configured.");
    return fetchViaApiKey(source.spreadsheet_id, source.worksheet_name || "Sheet1", apiKey);
  }
  if (source.method === "csv_url") {
    if (!source.csv_url) throw new Error("This data source has no CSV URL configured.");
    return fetchCsvUrl(source.csv_url);
  }
  throw new Error(`Method "${source.method}" requires a manual file upload — use the upload dialog instead of Sync now.`);
}

export async function runSync(sourceId: string, triggeredBy: string | null, apiKey?: string) {
  const supabase = createServiceRoleClient();
  const { data: source, error: sourceError } = await supabase.from("data_sources").select("*").eq("id", sourceId).single();
  if (sourceError || !source) throw new Error("Data source not found");

  const { data: log } = await supabase
    .from("sync_logs")
    .insert({ data_source_id: sourceId, status: "running", triggered_by: triggeredBy })
    .select("id")
    .single();

  try {
    const sheet = await fetchSheetForSource(source, apiKey);
    const result = await syncSheet(source, sheet);

    await supabase
      .from("data_sources")
      .update({
        last_synced_at: new Date().toISOString(),
        last_sync_status: result.failed > 0 && result.inserted + result.updated === 0 ? "error" : "success",
        last_row_count: result.processed,
      })
      .eq("id", sourceId);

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

    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown sync error";
    await supabase.from("data_sources").update({ last_sync_status: "error" }).eq("id", sourceId);
    if (log) {
      await supabase.from("sync_logs").update({ status: "error", error_message: message, finished_at: new Date().toISOString() }).eq("id", log.id);
    }
    throw err;
  }
}

export async function syncSheet(source: DataSourceRow, sheet: ParsedSheet) {
  if (source.data_type === "leads") return upsertLeads(source, sheet);
  if (source.data_type === "analytics") return upsertAnalytics(source, sheet);
  throw new Error(`Automatic sync for data type "${source.data_type}" is not implemented yet — use CSV upload and map columns manually.`);
}
