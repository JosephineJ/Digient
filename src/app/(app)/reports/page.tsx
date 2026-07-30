import { Download } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { resolveFilters } from "@/lib/filters";
import { percentChange, formatNumber, formatPercent } from "@/lib/utils";
import {
  getLeadStatusCounts, getLeadGroupCounts, getLeadOwnerCounts, getLeadCampaignCounts, getLeadDataQuality, countLeadsInRange,
} from "@/lib/data/leads";
import { getAnalyticsSummary } from "@/lib/data/analytics";
import { DateRangeFilter } from "@/components/app-shell/date-range-filter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarList } from "@/components/charts/bar-list";
import { EmptyState } from "@/components/empty-state";
import { AiRecommendations } from "@/app/(app)/reports/ai-recommendations";
import { PrintButton } from "@/app/(app)/reports/print-button";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const sp = await searchParams;
  const { preset, range, comparisonRange } = resolveFilters(sp);
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);

  const [statusCounts, prevStatusCounts, sources, campaigns, owners, dataQuality, analyticsSummary, prevAnalyticsSummary, totalLeads, prevTotalLeads] =
    await Promise.all([
      getLeadStatusCounts(brandIds, range),
      getLeadStatusCounts(brandIds, comparisonRange),
      getLeadGroupCounts("lead_source", brandIds, range, 8),
      getLeadCampaignCounts(brandIds, range, 8),
      getLeadOwnerCounts(brandIds, range, 8),
      getLeadDataQuality(brandIds),
      getAnalyticsSummary(brandIds, range),
      getAnalyticsSummary(brandIds, comparisonRange),
      countLeadsInRange(brandIds, range),
      countLeadsInRange(brandIds, comparisonRange),
    ]);

  const won = Number(statusCounts.find((c) => c.status === "won")?.count ?? 0);
  const prevWon = Number(prevStatusCounts.find((c) => c.status === "won")?.count ?? 0);
  const lost = Number(statusCounts.find((c) => c.status === "lost")?.count ?? 0);
  const leadChange = percentChange(totalLeads, prevTotalLeads);
  const wonChange = percentChange(won, prevWon);
  const trafficChange = percentChange(analyticsSummary.users, prevAnalyticsSummary.users);
  const topSource = sources[0];
  const attentionCount = Number(statusCounts.find((c) => c.status === "follow_up_required")?.count ?? 0);

  const summaryFacts = [
    `Total leads: ${totalLeads} (${leadChange !== null ? `${leadChange >= 0 ? "+" : ""}${leadChange.toFixed(1)}%` : "n/a"} vs previous period)`,
    `Won: ${won} (${wonChange !== null ? `${wonChange >= 0 ? "+" : ""}${wonChange.toFixed(1)}%` : "n/a"}), Lost: ${lost}`,
    `Website users: ${analyticsSummary.users} (${trafficChange !== null ? `${trafficChange >= 0 ? "+" : ""}${trafficChange.toFixed(1)}%` : "n/a"})`,
    `Top lead source: ${topSource?.label ?? "n/a"} (${topSource?.count ?? 0} leads)`,
    `Leads needing follow-up: ${attentionCount}`,
    `Data quality score: ${dataQuality ? Math.round(dataQuality.score) : "n/a"}/100`,
  ].join("\n");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground">Executive summary and downloadable performance reports.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" asChild><a href="/api/leads/export"><Download className="h-3.5 w-3.5" /> Export leads CSV</a></Button>
          <PrintButton />
          <DateRangeFilter current={preset} />
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Executive summary</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
          <Fact label="What improved" value={wonChange !== null && wonChange > 0 ? `Won deals up ${formatPercent(wonChange)}` : "No significant improvement this period"} />
          <Fact label="What declined" value={leadChange !== null && leadChange < 0 ? `Total leads down ${formatPercent(Math.abs(leadChange))}` : "No significant decline in lead volume"} />
          <Fact label="Highest-performing channel" value={topSource ? `${topSource.label} (${formatNumber(topSource.count)} leads)` : "Not enough data"} />
          <Fact label="Traffic change" value={trafficChange !== null ? `Website users ${trafficChange >= 0 ? "up" : "down"} ${formatPercent(Math.abs(trafficChange))}` : "No analytics data connected"} />
          <Fact label="Leads requiring attention" value={`${formatNumber(attentionCount)} flagged as follow-up required`} />
          <Fact label="Data quality" value={dataQuality ? `${Math.round(dataQuality.score)}/100 — ${dataQuality.duplicate_email} possible duplicate emails` : "No leads yet"} />
        </CardContent>
      </Card>

      <AiRecommendations facts={summaryFacts} />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Lead-source performance</CardTitle></CardHeader>
          <CardContent>{sources.length ? <BarList items={sources.map((s) => ({ label: s.label, value: s.count }))} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Campaign performance</CardTitle></CardHeader>
          <CardContent>{campaigns.length ? <BarList items={campaigns.map((c) => ({ label: c.campaign_name, value: c.count }))} /> : <EmptyState title="No campaign-attributed leads" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Sales-owner performance</CardTitle></CardHeader>
          <CardContent>{owners.length ? <BarList items={owners.map((o) => ({ label: o.owner_name, value: o.total }))} /> : <EmptyState title="No assigned leads" />}</CardContent>
        </Card>
      </div>

      <p className="text-center text-[11px] text-muted-foreground no-print">
        For lead-country performance, won/lost analysis and full data-quality detail, see Lead Intelligence &rarr; Overview.
      </p>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
