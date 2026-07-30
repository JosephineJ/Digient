import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { SocialEditor } from "@/app/(app)/social-studio/[id]/social-editor";

export default async function SocialDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase.from("social_posts").select("*").eq("id", id).maybeSingle();
  if (!post) notFound();

  return (
    <div className="space-y-4">
      <Link href="/social-studio" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Social Media Studio
      </Link>
      <h1 className="text-lg font-semibold tracking-tight capitalize">{post.platform} — {post.topic}</h1>
      <SocialEditor post={post} />
    </div>
  );
}
