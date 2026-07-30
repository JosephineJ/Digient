import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { CONTENT_STATUS_LABELS, CONTENT_STATUS_TONE } from "@/lib/constants/content";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { Newspaper } from "lucide-react";
import { CreateBlogDialog } from "@/app/(app)/blog-studio/create-blog-dialog";

export default async function BlogStudioPage({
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
  let query = supabase.from("blog_posts").select("*").is("deleted_at", null).order("updated_at", { ascending: false }).limit(100);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data: posts } = await query;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Blog Studio</h1>
          <p className="text-sm text-muted-foreground">SEO blog briefs, drafts and the publishing repository.</p>
        </div>
        <CreateBlogDialog brands={brands} defaultOpen={sp.create === "1"} />
      </div>

      {!posts?.length ? (
        <EmptyState icon={Newspaper} title="No blog posts yet" description="Create a brief to generate your first SEO draft." />
      ) : (
        <div className="rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Topic</th>
                <th className="px-3 py-2 font-medium">Brand</th>
                <th className="px-3 py-2 font-medium">Keyword</th>
                <th className="px-3 py-2 font-medium">Score</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/60">
                  <td className="px-3 py-2.5">
                    <Link href={`/blog-studio/${p.id}`} className="font-medium text-primary hover:underline">{p.topic}</Link>
                  </td>
                  <td className="px-3 py-2.5 text-muted-foreground">{brandMap[p.brand_id]?.name}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{p.primary_keyword || "-"}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{p.content_score ?? "-"}</td>
                  <td className="px-3 py-2.5"><Badge variant={CONTENT_STATUS_TONE[p.status]}>{CONTENT_STATUS_LABELS[p.status]}</Badge></td>
                  <td className="px-3 py-2.5 text-muted-foreground">{formatDate(p.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
