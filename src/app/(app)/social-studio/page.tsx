import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { CONTENT_STATUS_LABELS, CONTENT_STATUS_TONE } from "@/lib/constants/content";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { Share2 } from "lucide-react";
import { CreateSocialDialog } from "@/app/(app)/social-studio/create-social-dialog";

export default async function SocialStudioPage({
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
  let query = supabase.from("social_posts").select("*").is("deleted_at", null).order("updated_at", { ascending: false }).limit(100);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data: posts } = await query;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Social Media Studio</h1>
          <p className="text-sm text-muted-foreground">Platform-ready posts, captions and creative direction.</p>
        </div>
        <CreateSocialDialog brands={brands} defaultOpen={sp.create === "1"} />
      </div>

      {!posts?.length ? (
        <EmptyState icon={Share2} title="No social posts yet" description="Create a brief to generate your first post." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/social-studio/${post.id}`}>
              <Card className="p-4 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="outline" className="capitalize">{post.platform}</Badge>
                  <Badge variant={CONTENT_STATUS_TONE[post.status]}>{CONTENT_STATUS_LABELS[post.status]}</Badge>
                </div>
                <p className="mt-2 line-clamp-3 text-sm">{post.hook || post.topic}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    {brandMap[post.brand_id] && <span className="h-1.5 w-1.5 rounded-full" style={{ background: brandMap[post.brand_id].accent_color }} />}
                    {brandMap[post.brand_id]?.name}
                  </span>
                  <span>{post.post_type}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
