import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UtmBuilder } from "@/app/(app)/campaigns/[id]/utm-builder";
import { CampaignStatusSelect } from "@/app/(app)/campaigns/[id]/campaign-status";
import { CampaignNotes } from "@/app/(app)/campaigns/[id]/campaign-notes";

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: campaign }, { data: utmLinks }, { count: leadCount }, contentCounts] = await Promise.all([
    supabase.from("campaigns").select("*, brands(name, accent_color)").eq("id", id).maybeSingle(),
    supabase.from("campaign_utm_links").select("*").eq("campaign_id", id).order("created_at", { ascending: false }),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("campaign_id", id).is("deleted_at", null),
    Promise.all(
      (["content_items", "blog_posts", "social_posts", "video_projects"] as const).map((t) =>
        supabase.from(t).select("id", { count: "exact", head: true }).eq("campaign_id", id).is("deleted_at", null)
      )
    ),
  ]);

  if (!campaign) notFound();
  const brand = (campaign as unknown as { brands?: { name: string; accent_color: string } }).brands;

  return (
    <div className="space-y-4">
      <Link href="/campaigns" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Campaigns
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold tracking-tight">{campaign.name}</h1>
            {brand && <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs"><span className="h-1.5 w-1.5 rounded-full" style={{ background: brand.accent_color }} /> {brand.name}</span>}
          </div>
          <p className="text-sm text-muted-foreground">{campaign.objective}</p>
        </div>
        <CampaignStatusSelect campaignId={campaign.id} status={campaign.status} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Budget" value={campaign.budget ? formatCurrency(campaign.budget, campaign.currency ?? "USD") : "-"} />
        <Stat label="Leads attributed" value={formatNumber(leadCount ?? 0)} />
        <Stat label="Content assets" value={formatNumber(contentCounts.reduce((s, r) => s + (r.count ?? 0), 0))} />
        <Stat label="Duration" value={campaign.start_date ? `${formatDate(campaign.start_date)} - ${campaign.end_date ? formatDate(campaign.end_date) : "ongoing"}` : "-"} />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Campaign details</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <Info label="Target audience" value={campaign.target_audience} />
              <Info label="Geography" value={campaign.geography} />
              <Info label="Key message" value={campaign.key_message} full />
              <Info label="CTA" value={campaign.cta} />
              <Info label="Landing page" value={campaign.landing_page} isLink />
              <Info label="Channels" value={campaign.channels?.join(", ")} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <CardContent><CampaignNotes campaignId={campaign.id} notes={campaign.notes} /></CardContent>
          </Card>
        </div>

        <UtmBuilder campaignId={campaign.id} campaignName={campaign.name} links={utmLinks ?? []} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-3.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </Card>
  );
}

function Info({ label, value, full, isLink }: { label: string; value?: string | null; full?: boolean; isLink?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="text-xs text-muted-foreground">{label}</p>
      {value ? (isLink ? <a href={value} target="_blank" rel="noreferrer" className="text-primary hover:underline">{value}</a> : <p>{value}</p>) : <p className="text-muted-foreground">-</p>}
    </div>
  );
}
