import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { CONTENT_STATUS_LABELS, CONTENT_STATUS_TONE } from "@/lib/constants/content";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { Clapperboard } from "lucide-react";
import { CreateVideoDialog } from "@/app/(app)/video-studio/create-video-dialog";

export default async function VideoStudioPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const sp = await searchParams;
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);
  const brands = await listBrands();
  const brandMap = Object.fromEntries(brands.map((b) => [b.id, b]));

  const supabase = await createClient();
  let query = supabase.from("video_projects").select("*").is("deleted_at", null).order("updated_at", { ascending: false }).limit(100);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data: projects } = await query;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Video Studio</h1>
          <p className="text-sm text-muted-foreground">Concepts, scripts and production packs for every video format.</p>
        </div>
        <CreateVideoDialog brands={brands} defaultOpen={sp.create === "1"} />
      </div>

      {!projects?.length ? (
        <EmptyState icon={Clapperboard} title="No video projects yet" description="Create a brief to generate a full production pack." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link key={p.id} href={`/video-studio/${p.id}`}>
              <Card className="p-4 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="outline">{p.aspect_ratio}</Badge>
                  <Badge variant={CONTENT_STATUS_TONE[p.status]}>{CONTENT_STATUS_LABELS[p.status]}</Badge>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-medium">{p.title || p.concept}</p>
                <p className="text-xs text-muted-foreground">{p.video_type}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    {brandMap[p.brand_id] && <span className="h-1.5 w-1.5 rounded-full" style={{ background: brandMap[p.brand_id].accent_color }} />}
                    {brandMap[p.brand_id]?.name}
                  </span>
                  <span>{p.target_duration_seconds ? `${p.target_duration_seconds}s` : ""}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
