import Link from "next/link";
import {
  Users, CheckCircle2, Trophy, Loader2, Percent, LineChart as LineChartIcon,
  Globe2, FileText, ClipboardList, Megaphone, Clock,
} from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { resolveFilters } from "@/lib/filters";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { percentChange, formatNumber, formatPercent, formatDate } from "@/lib/utils";
import { LEAD_STATUS_LABELS } from "@/lib/constants/leads";
import { LEAD_STATUS_CHART_COLOR, BRAND_CHART_COLORS, CHART_COLORS } from "@/lib/chart-colors";
import {
  getLeadStatusCounts, getLeadGroupCounts, getLeadBrandCounts, getLeadMonthlyTrend, countLeadsInRange,
} from "@/lib/data/leads";
import { getAnalyticsSummary, getAnalyticsTrend, getTopLandingPages, hasAnyAnalyticsData } from "@/lib/data/analytics";
import {
  getContentAwaitingApproval, getUpcomingContentCount, getActiveCampaignsCount, getFollowUpsRequiredCount, getRecentActivity,
} from "@/lib/data/dashboard";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { DateRangeFilter } from "@/components/app-shell/date-range-filter";
import { ActivityDrawer } from "@/components/app-shell/activity-drawer";
import { TrendChart } from "@/components/charts/trend-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { BarList } from "@/components/charts/bar-list";

export default async function CommandCentrePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const resolvedSearchParams = await searchParams;
  const { preset, range, comparisonRange } = resolveFilters(resolvedSearchParams);
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);

  const [
    statusCounts, prevStatusCounts, countries, sources, brandCounts, monthlyTrend,
    leadsThisRange, leadsPrevRange, analyticsSummary, analyticsTrend, topPages, hasAnalytics,
    contentAwaitingApproval, upcomingContentCount, activeCampaigns, followUpsRequired, recentActivity,
  ] = await Promise.all([
    getLeadStatusCounts(brandIds, range),
    getLeadStatusCounts(brandIds, comparisonRange),
    getLeadGroupCounts("country", brandIds, range, 6),
    getLeadGroupCounts("lead_source", brandIds, range, 6),
    getLeadBrandCounts(range),
    getLeadMonthlyTrend(brandIds, 12),
    countLeadsInRange(brandIds, range),
    countLeadsInRange(brandIds, comparisonRange),
    getAnalyticsSummary(brandIds, range),
    getAnalyticsTrend(brandIds, range),
    getTopLandingPages(brandIds, range, 6),
    hasAnyAnalyticsData(brandIds),
    getContentAwaitingApproval(brandIds),
    getUpcomingContentCount(brandIds),
    getActiveCampaignsCount(brandIds),
    getFollowUpsRequiredCount(brandIds),
    getRecentActivity(brandIds),
  ]);

  const totalLeads = statusCounts.reduce((s, c) => s + Number(c.count), 0);
  const prevTotalLeads = prevStatusCounts.reduce((s, c) => s + Number(c.count), 0);
  const countOf = (status: string) => Number(statusCounts.find((c) => c.status === status)?.count ?? 0);
  const prevCountOf = (status: string) => Number(prevStatusCounts.find((c) => c.status === status)?.count ?? 0);

  const qualified = countOf("qualified");
  const won = countOf("won");
  const lost = countOf("lost");
  const inProgress = countOf("in_progress") + countOf("negotiation") + countOf("proposal_sent") + countOf("demo_scheduled");
  const conversionRate = totalLeads ? (won / totalLeads) * 100 : 0;
  const prevConversionRate = prevTotalLeads ? (prevCountOf("won") / prevTotalLeads) * 100 : 0;

  const hasAnyLeadData = totalLeads > 0 || prevTotalLeads > 0;

  const statusDonutData = statusCounts
    .filter((c) => Number(c.count) > 0)
    .map((c) => ({ label: LEAD_STATUS_LABELS[c.status], value: Number(c.count), color: LEAD_STATUS_CHART_COLOR[c.status] ?? CHART_COLORS.neutral }));

  const trendData = monthlyTrend.map((m) => ({
    label: new Date(m.month).toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
    Total: Number(m.total),
    Won: Number(m.won),
    Lost: Number(m.lost),
  }));

  const analyticsTrendData = analyticsTrend.map((d) => ({
    label: new Date(d.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    Users: Number(d.users),
    Sessions: Number(d.sessions),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Command Centre</h1>
          <p className="text-sm text-muted-foreground">
            Marketing performance overview{selectedBrandId === "all" ? " across all brands" : ""}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ActivityDrawer {...recentActivity} />
          <DateRangeFilter current={preset} />
        </div>
      </div>

      {!hasAnyLeadData && (
        <EmptyState
          icon={Users}
          title="No lead data yet"
          description="Connect a Google Sheet or upload a CSV to start seeing lead analytics, or load demo data from Settings to explore the platform."
          action={
            <Link href="/integrations" className="text-xs font-medium text-primary hover:underline">
              Go to Integrations &rarr;
            </Link>
          }
        />
      )}

      {/* Row 1 */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total leads" value={formatNumber(totalLeads)} icon={Users} changePercent={percentChange(totalLeads, prevTotalLeads)} />
        <StatCard label="Qualified leads" value={formatNumber(qualified)} icon={CheckCircle2} tone="success" changePercent={percentChange(qualified, prevCountOf("qualified"))} />
        <StatCard label="Won" value={formatNumber(won)} icon={Trophy} tone="success" changePercent={percentChange(won, prevCountOf("won"))} />
        <StatCard label="In progress" value={formatNumber(inProgress)} icon={Loader2} tone="warning" changePercent={null} />
        <StatCard label="Conversion rate" value={formatPercent(conversionRate)} icon={Percent} changePercent={percentChange(conversionRate, prevConversionRate)} />
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Lead trend (12 months)</CardTitle>
            <CardDescription>Total, won and lost leads by month</CardDescription>
          </CardHeader>
          <CardContent>
            {trendData.length ? (
              <TrendChart
                data={trendData}
                series={[
                  { key: "Total", label: "Total", color: CHART_COLORS.primary },
                  { key: "Won", label: "Won", color: CHART_COLORS.success },
                  { key: "Lost", label: "Lost", color: CHART_COLORS.destructive },
                ]}
              />
            ) : (
              <EmptyState title="No trend data" description="Lead trend will appear once leads are synced." />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Leads by status</CardTitle>
          </CardHeader>
          <CardContent>
            {statusDonutData.length ? <DonutChart data={statusDonutData} height={170} /> : <EmptyState title="No leads yet" />}
          </CardContent>
        </Card>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Top countries</CardTitle></CardHeader>
          <CardContent>
            {countries.length ? <BarList items={countries.map((c) => ({ label: c.label, value: Number(c.count) }))} /> : <EmptyState title="No data" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top lead sources</CardTitle></CardHeader>
          <CardContent>
            {sources.length ? <BarList items={sources.map((s) => ({ label: s.label, value: Number(s.count) }))} color={CHART_COLORS.teal} /> : <EmptyState title="No data" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Leads by brand</CardTitle></CardHeader>
          <CardContent>
            {brandCounts.some((b) => b.count > 0) ? (
              <BarList items={brandCounts.map((b, i) => ({ label: b.brand_name, value: Number(b.count) }))} color={BRAND_CHART_COLORS[0]} />
            ) : (
              <EmptyState title="No data" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4 */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <StatCard label="Website users" value={formatNumber(analyticsSummary.users)} icon={Globe2} isDemo={!hasAnalytics} />
        <StatCard label="Organic traffic" value={formatNumber(analyticsSummary.organic)} icon={LineChartIcon} tone="success" isDemo={!hasAnalytics} />
        <Card>
          <CardHeader><CardTitle>Top landing pages</CardTitle></CardHeader>
          <CardContent>
            {topPages.length ? (
              <BarList items={topPages.map((p) => ({ label: p.page_title || p.landing_page, value: Number(p.views) }))} color={CHART_COLORS.violet} />
            ) : (
              <EmptyState title="No analytics data" description="Connect a Google Analytics sheet from Integrations." />
            )}
          </CardContent>
        </Card>
      </div>

      {analyticsTrendData.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Website traffic trend</CardTitle></CardHeader>
          <CardContent>
            <TrendChart
              data={analyticsTrendData}
              series={[
                { key: "Users", label: "Users", color: CHART_COLORS.primary },
                { key: "Sessions", label: "Sessions", color: CHART_COLORS.teal },
              ]}
            />
          </CardContent>
        </Card>
      )}

      {/* Row 5 */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat href="/content-studio" icon={FileText} label="Awaiting approval" value={contentAwaitingApproval} />
        <MiniStat href="/calendar" icon={ClipboardList} label="Upcoming (7 days)" value={upcomingContentCount} />
        <MiniStat href="/campaigns" icon={Megaphone} label="Active campaigns" value={activeCampaigns} />
        <MiniStat href="/leads?followUp=1" icon={Clock} label="Follow-ups required" value={followUpsRequired} tone={followUpsRequired > 0 ? "warning" : "default"} />
      </div>

      <p className="text-center text-[11px] text-muted-foreground">
        Data shown reflects records currently in the database. Demo-seeded records are labelled{" "}
        <Badge variant="neutral" className="align-middle">Demo</Badge> until replaced with live, synced data.
      </p>
    </div>
  );
}

function MiniStat({ href, icon: Icon, label, value, tone = "default" }: { href: string; icon: React.ElementType; label: string; value: number; tone?: "default" | "warning" }) {
  return (
    <Link href={href}>
      <Card className="p-4 transition-shadow hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <Icon className={`h-4 w-4 ${tone === "warning" ? "text-warning" : "text-muted-foreground"}`} />
        </div>
        <p className="mt-2 text-xl font-semibold">{formatNumber(value)}</p>
      </Card>
    </Link>
  );
}
