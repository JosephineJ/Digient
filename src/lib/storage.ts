import "server-only";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "assets";

export async function getSignedUrl(storagePath: string, expiresInSeconds = 3600): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(storagePath, expiresInSeconds);
  if (error) {
    console.error("[getSignedUrl]", error.message);
    return null;
  }
  return data.signedUrl;
}

export async function uploadFile(path: string, file: File): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false, contentType: file.type });
  return { error: error?.message ?? null };
}

export async function deleteFromStorage(path: string) {
  const supabase = await createClient();
  await supabase.storage.from(BUCKET).remove([path]);
}

export function inferFileType(mime: string): string {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime === "application/pdf") return "document";
  if (mime.includes("presentation")) return "presentation";
  if (mime.includes("spreadsheet") || mime === "text/csv") return "spreadsheet";
  if (mime.includes("word")) return "document";
  return "other";
}
