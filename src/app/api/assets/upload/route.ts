import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { createClient } from "@/lib/supabase/server";
import { inferFileType } from "@/lib/storage";

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_MIME = [
  "image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml",
  "video/mp4", "video/quicktime",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv", "text/plain", "text/markdown",
];

async function sha256(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !can(user.profile.role, "upload_assets")) {
    return NextResponse.json({ error: "You don't have permission to upload assets." }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const brandId = formData.get("brand_id") as string | null;
  const category = (formData.get("category") as string | null) ?? "general";
  const tags = ((formData.get("tags") as string | null) ?? "").split(",").map((t) => t.trim()).filter(Boolean);

  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "File exceeds the 25MB upload limit." }, { status: 400 });
  if (!ALLOWED_MIME.includes(file.type)) return NextResponse.json({ error: `File type "${file.type}" is not allowed.` }, { status: 400 });

  const buffer = await file.arrayBuffer();
  const checksum = await sha256(buffer);
  const supabase = await createClient();

  const { data: duplicate } = await supabase.from("files").select("id, name").eq("checksum", checksum).is("deleted_at", null).maybeSingle();

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${brandId ?? "shared"}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage.from("assets").upload(storagePath, buffer, { contentType: file.type });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  const { data: inserted, error: insertError } = await supabase
    .from("files")
    .insert({
      brand_id: brandId,
      name: file.name,
      file_type: inferFileType(file.type),
      mime_type: file.type,
      size_bytes: file.size,
      storage_path: storagePath,
      checksum,
      category,
      tags,
      approval_status: "draft",
      created_by: user.id,
      updated_by: user.id,
    })
    .select("id")
    .single();

  if (insertError) return NextResponse.json({ error: insertError.message }, { status: 500 });

  return NextResponse.json({
    id: inserted.id,
    duplicateOf: duplicate ? { id: duplicate.id, name: duplicate.name } : null,
  });
}
