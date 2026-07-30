import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { VideoEditor } from "@/app/(app)/video-studio/[id]/video-editor";

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const supabase = await createClient();
  const { data: project } = await supabase.from("video_projects").select("*").eq("id", id).maybeSingle();
  if (!project) notFound();

  return (
    <div className="space-y-4">
      <Link href="/video-studio" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Video Studio
      </Link>
      <h1 className="text-lg font-semibold tracking-tight">{project.title || project.concept}</h1>
      <VideoEditor project={project} />
    </div>
  );
}
