import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ContentEditor } from "@/app/(app)/content-studio/[id]/content-editor";

export default async function ContentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const supabase = await createClient();
  const { data: item } = await supabase.from("content_items").select("*").eq("id", id).maybeSingle();
  if (!item) notFound();

  return (
    <div className="space-y-4">
      <Link href="/content-studio" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Content Studio
      </Link>
      <div>
        <h1 className="text-lg font-semibold tracking-tight">{item.title}</h1>
        <p className="text-sm text-muted-foreground">{item.content_type.replace(/_/g, " ")}</p>
      </div>
      <ContentEditor item={item} />
    </div>
  );
}
