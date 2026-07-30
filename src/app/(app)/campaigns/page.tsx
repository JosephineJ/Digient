import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { Megaphone } from "lucide-react";
import { CreateCampaignDialog } from "@/app/(app)/campaigns/create-campaign-dialog";

const STATUS_TONE: Record<string, "success" | "warning" | "destructive" | "neutral" | "accent"> = {
  planning: "neutral", draft: "neutral", awaiting_approval: "warning", scheduled: "accent",
  active: "success", paused: "warning", completed: "accent", cancelled: "destructive",
};

export default async function CampaignsPage({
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
  let query = supabase.from("campaigns").select("*").is("deleted_at", null).order("created_at", { ascending: false });
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data: campaigns } = await query;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Campaigns</h1>
          <p className="text-sm text-muted-foreground">Plan, launch and track marketing campaigns across every brand.</p>
        </div>
        <CreateCampaignDialog brands={brands} defaultOpen={sp.create === "1"} />
      </div>

      {!campaigns?.length ? (
        <EmptyState icon={Megaphone} title="No campaigns yet" description="Create your first campaign to start tracking budget, channels and performance." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => (
            <Link key={c.id} href={`/campaigns/${c.id}`}>
              <Card className="p-4 transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug">{c.name}</p>
                  <Badge variant={STATUS_TONE[c.status]}>{c.status.replace(/_/g, " ")}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{c.objective || "No objective set"}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {c.channels.slice(0, 3).map((ch) => <Badge key={ch} variant="outline" className="text-[10px]">{ch}</Badge>)}
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    {brandMap[c.brand_id] && <span className="h-1.5 w-1.5 rounded-full" style={{ background: brandMap[c.brand_id].accent_color }} />}
                    {brandMap[c.brand_id]?.name}
                  </span>
                  <span>{c.budget ? formatCurrency(c.budget, c.currency ?? "USD") : "No budget set"}</span>
                </div>
                {c.start_date && <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(c.start_date)} - {c.end_date ? formatDate(c.end_date) : "ongoing"}</p>}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
