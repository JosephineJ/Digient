"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { extractSpreadsheetId, csvUrlFromSpreadsheetId } from "@/lib/integrations/parse";
import type { DataSourceType, DataSourceMethod } from "@/lib/types/database";

export interface DataSourceInput {
  name: string;
  brand_id: string | null;
  data_type: DataSourceType;
  method: DataSourceMethod;
  csv_url?: string;
  spreadsheet_id?: string;
  worksheet_name?: string;
  refresh_schedule?: string;
  column_mapping: Record<string, string>;
}

export async function createDataSource(input: DataSourceInput) {
  const user = await requirePermission("manage_integrations");
  const supabase = await createClient();

  const spreadsheetId = input.spreadsheet_id ? extractSpreadsheetId(input.spreadsheet_id) : undefined;

  const { data, error } = await supabase
    .from("data_sources")
    .insert({
      name: input.name,
      brand_id: input.brand_id,
      data_type: input.data_type,
      method: input.method,
      csv_url: input.method === "csv_url" ? input.csv_url : null,
      spreadsheet_id: input.method === "google_sheets_api" ? spreadsheetId : null,
      worksheet_name: input.worksheet_name || null,
      refresh_schedule: input.refresh_schedule || "manual",
      column_mapping: input.column_mapping,
      created_by: user.id,
      updated_by: user.id,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/integrations");
  return { error: null, id: data.id };
}

export async function updateDataSourceMapping(id: string, columnMapping: Record<string, string>) {
  const user = await requirePermission("manage_integrations");
  const supabase = await createClient();
  const { error } = await supabase.from("data_sources").update({ column_mapping: columnMapping, updated_by: user.id }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/integrations");
  return { error: null };
}

export async function deleteDataSource(id: string) {
  await requirePermission("manage_integrations");
  const supabase = await createClient();
  const { error } = await supabase.from("data_sources").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/integrations");
  return { error: null };
}

export async function toggleDataSourceActive(id: string, isActive: boolean) {
  await requirePermission("manage_integrations");
  const supabase = await createClient();
  const { error } = await supabase.from("data_sources").update({ is_active: isActive }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/integrations");
  return { error: null };
}

export { csvUrlFromSpreadsheetId };
