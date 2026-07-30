import Link from "next/link";
import { Users, Activity, MousePointerClick, Target, Globe2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { resolveFilters } from "@/lib/filters";
import { percentChange, formatNumber, formatPercent } from "@/lib/utils";
import { CHART_COLORS } from "@/lib/chart-colors";
import {
  getAnalyticsSummary, getAnalyticsTrend, getTopLandingPages, getTopExitPages, getTrafficByMedium,
  getTrafficByCountry, getTrafficByDevice, getCampaignPerformance, hasAnyAnalyticsData,
} from "@/lib/data/analytics";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { DateRangeFilter } from "@/components/app-shell/date-range-filter";
import { TrendChart } from "@/components/charts/trend-chart";
import { DonutChart } from "@/components/charts/donut-chart";
import { BarList } from "@/components/charts/bar-list";

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const sp = await searchParams;
  const { preset, range, comparisonRange } = resolveFilters(sp);
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);

  const [summary, prevSummary, trend, topPages, exitPages, byMedium, byCountry, byDevice, campaigns, hasData] = await Promise.all([
    getAnalyticsSummary(brandIds, range),
    getAnalyticsSummary(brandIds, comparisonRange),
    getAnalyticsTrend(brandIds, range),
    getTopLandingPages(brandIds, range, 8),
    getTopExitPages(brandIds, range, 8),
    getTrafficByMedium(brandIds, range),
    getTrafficByCountry(brandIds, range, 8),
    getTrafficByDevice(brandIds, range),
    getCampaignPerformance(brandIds, range, 8),
    hasAnyAnalyticsData(brandIds),
  ]);

  const conversionRate = summary.sessions ? (summary.conversions / summary.sessions) * 100 : 0;
  const prevConversionRate = prevSummary.sessions ? (prevSummary.conversions / prevSummary.sessions) * 100 : 0;
  const engagementRatePct = summary.sessions ? (summary.engaged_sessions / summary.sessions) * 100 : 0;

  const trendData = trend.map((d) => ({
    label: new Date(d.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    Users: Number(d.users),
    Sessions: Number(d.sessions),
    Conversions: Number(d.conversions),
  }));

  const channelDonut = [
    { label: "Organic", value: summary.organic, color: CHART_COLORS.success },
    { label: "Paid", value: summary.paid, color: CHART_COLORS.primary },
    { label: "Direct", value: summary.direct, color: CHART_COLORS.neutral },
    { label: "Referral", value: summary.referral, color: CHART_COLORS.violet },
    { label: "Social", value: summary.social, color: CHART_COLORS.teal },
  ].filter((c) => c.value > 0);

  const deviceDonut = byDevice.map((d, i) => ({
    label: d.device,
    value: d.sessions,
    color: [CHART_COLORS.primary, CHART_COLORS.teal, CHART_COLORS.warning, CHART_COLORS.violet][i % 4],
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Website Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Traffic and engagement, sourced from your connected Google Analytics data.
          </p>
        </div>
        <DateRangeFilter current={preset} />
      </div>

      {!hasData && (
        <EmptyState
          icon={Globe2}
          title="No analytics data connected yet"
          description="Connect a Google Sheet exported from Google Analytics, or load demo data, from Integrations."
          action={<Link href="/integrations" className="text-xs font-medium text-primary hover:underline">Go to Integrations &rarr;</Link>}
        />
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Users" value={formatNumber(summary.users)} icon={Users} changePercent={percentChange(summary.users, prevSummary.users)} />
        <StatCard label="New users" value={formatNumber(summary.new_users)} icon={Users} changePercent={percentChange(summary.new_users, prevSummary.new_users)} />
        <StatCard label="Sessions" value={formatNumber(summary.sessions)} icon={Activity} changePercent={percentChange(summary.sessions, prevSummary.sessions)} />
        <StatCard label="Engagement rate" value={formatPercent(engagementRatePct)} icon={MousePointerClick} changePercent={null} />
        <StatCard label="Conversion rate" value={formatPercent(conversionRate)} icon={Target} changePercent={percentChange(conversionRate, prevConversionRate)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Traffic over time</CardTitle>
          <CardDescription>Users, sessions and conversions for the selected period</CardDescription>
        </CardHeader>
        <CardContent>
          {trendData.length ? (
            <TrendChart
              data={trendData}
              series={[
                { key: "Users", label: "Users", color: CHART_COLORS.primary },
                { key: "Sessions", label: "Sessions", color: CHART_COLORS.teal },
                { key: "Conversions", label: "Conversions", color: CHART_COLORS.warning },
              ]}
            />
          ) : (
            <EmptyState title="No traffic data for this period" />
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Traffic by channel</CardTitle><CardDescription>Organic vs paid vs direct vs referral vs social</CardDescription></CardHeader>
          <CardContent>{channelDonut.length ? <DonutChart data={channelDonut} height={190} /> : <EmptyState title="No channel data" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Traffic by device</CardTitle></CardHeader>
          <CardContent>{deviceDonut.length ? <DonutChart data={deviceDonut} height={190} /> : <EmptyState title="No device data" />}</CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Traffic by source & medium</CardTitle></CardHeader>
          <CardContent>{byMedium.length ? <BarList items={byMedium.map((m) => ({ label: m.medium, value: m.sessions }))} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Traffic by country</CardTitle></CardHeader>
          <CardContent>{byCountry.length ? <BarList items={byCountry.map((c) => ({ label: c.country, value: c.users }))} color={CHART_COLORS.teal} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Campaign performance</CardTitle></CardHeader>
          <CardContent>{campaigns.length ? <BarList items={campaigns.map((c) => ({ label: c.campaign, value: c.sessions }))} color={CHART_COLORS.violet} /> : <EmptyState title="No campaign-tagged traffic" />}</CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Top landing pages</CardTitle></CardHeader>
          <CardContent>{topPages.length ? <BarList items={topPages.map((p) => ({ label: p.page_title || p.landing_page, value: p.views }))} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top exit pages</CardTitle></CardHeader>
          <CardContent>{exitPages.length ? <BarList items={exitPages.map((p) => ({ label: p.title || p.page, value: p.views }))} color={CHART_COLORS.warning} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
      </div>
    </div>
  );
}
