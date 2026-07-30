import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { CONTENT_STATUS_LABELS, CONTENT_STATUS_TONE, CONTENT_TYPES } from "@/lib/constants/content";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { PenSquare } from "lucide-react";
import { CreateContentDialog } from "@/app/(app)/content-studio/create-content-dialog";

export default async function ContentStudioPage({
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
  let query = supabase.from("content_items").select("*").is("deleted_at", null).order("updated_at", { ascending: false }).limit(100);
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data: items } = await query;

  const typeLabel = Object.fromEntries(CONTENT_TYPES.map((c) => [c.value, c.label]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Content Studio</h1>
          <p className="text-sm text-muted-foreground">Generate and manage website copy, emails, ads, briefs and more.</p>
        </div>
        <CreateContentDialog brands={brands} defaultOpen={sp.create === "1"} />
      </div>

      {!items?.length ? (
        <EmptyState icon={PenSquare} title="No content yet" description="Create a brief to generate your first draft." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link key={item.id} href={`/content-studio/${item.id}`}>
              <Card className="p-4 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug">{item.title}</p>
                  <Badge variant={CONTENT_STATUS_TONE[item.status]}>{CONTENT_STATUS_LABELS[item.status]}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{typeLabel[item.content_type] ?? item.content_type}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    {brandMap[item.brand_id] && <span className="h-1.5 w-1.5 rounded-full" style={{ background: brandMap[item.brand_id].accent_color }} />}
                    {brandMap[item.brand_id]?.name}
                  </span>
                  <span>{formatDate(item.updated_at)}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
