"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { deleteFromStorage } from "@/lib/storage";
import type { AssetApprovalStatus } from "@/lib/types/database";

export async function archiveFile(id: string) {
  await requirePermission("upload_assets");
  const supabase = await createClient();
  const { error } = await supabase.from("files").update({ approval_status: "archived" }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/assets");
  revalidatePath("/brand-repository");
  return { error: null };
}

export async function setFileApproval(id: string, status: AssetApprovalStatus) {
  await requirePermission("approve_content");
  const supabase = await createClient();
  const { error } = await supabase.from("files").update({ approval_status: status }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/assets");
  revalidatePath("/brand-repository");
  return { error: null };
}

export async function deleteFile(id: string) {
  const user = await requirePermission("delete_records");
  const supabase = await createClient();
  const { data: file } = await supabase.from("files").select("storage_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("files").update({ deleted_at: new Date().toISOString(), updated_by: user.id }).eq("id", id);
  if (error) return { error: error.message };
  if (file) await deleteFromStorage(file.storage_path);
  revalidatePath("/assets");
  revalidatePath("/brand-repository");
  return { error: null };
}
