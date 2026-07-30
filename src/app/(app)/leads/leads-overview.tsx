import Link from "next/link";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { LEAD_STATUS_LABELS, LEAD_STATUS_TONE } from "@/lib/constants/leads";
import type { LeadStatus } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarList } from "@/components/charts/bar-list";
import { EmptyState } from "@/components/empty-state";
import { CHART_COLORS } from "@/lib/chart-colors";

interface OverviewProps {
  topCountries: { label: string; count: number }[];
  topCompanies: { label: string; count: number }[];
  topJobTitles: { label: string; count: number }[];
  topSources: { label: string; count: number }[];
  highestValue: { id: string; full_name: string | null; company: string | null; estimated_deal_value: number | null; currency: string | null; status: LeadStatus }[];
  recent: { id: string; full_name: string | null; company: string | null; status: LeadStatus; date_created: string }[];
  followUps: { id: string; full_name: string | null; company: string | null; next_follow_up_date: string | null; status: LeadStatus }[];
  unassignedCount: number;
  dataQuality: {
    total: number; missing_email: number; invalid_email: number; missing_country: number;
    unassigned: number; missing_company: number; duplicate_email: number; score: number;
  } | null;
}

export function LeadsOverview(props: OverviewProps) {
  const { topCountries, topCompanies, topJobTitles, topSources, highestValue, recent, followUps, unassignedCount, dataQuality } = props;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Top countries</CardTitle></CardHeader>
          <CardContent>{topCountries.length ? <BarList items={topCountries.map((c) => ({ label: c.label, value: c.count }))} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top companies</CardTitle></CardHeader>
          <CardContent>{topCompanies.length ? <BarList items={topCompanies.map((c) => ({ label: c.label, value: c.count }))} color={CHART_COLORS.teal} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top job titles</CardTitle></CardHeader>
          <CardContent>{topJobTitles.length ? <BarList items={topJobTitles.map((c) => ({ label: c.label, value: c.count }))} color={CHART_COLORS.violet} /> : <EmptyState title="No data" />}</CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Top lead sources</CardTitle></CardHeader>
          <CardContent>{topSources.length ? <BarList items={topSources.map((c) => ({ label: c.label, value: c.count }))} /> : <EmptyState title="No data" />}</CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Highest-value leads</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {highestValue.length === 0 && <EmptyState title="No estimated values recorded" />}
            {highestValue.map((l) => (
              <Link key={l.id} href={`/leads/${l.id}`} className="flex items-center justify-between rounded-md px-1 py-1 text-xs hover:bg-secondary">
                <span className="truncate">{l.full_name || l.company}</span>
                <span className="font-medium">{formatCurrency(l.estimated_deal_value, l.currency ?? "USD")}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data quality</CardTitle>
            <CardDescription>Lower issue counts mean cleaner lead data</CardDescription>
          </CardHeader>
          <CardContent>
            {dataQuality ? (
              <>
                <div className="mb-3 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold">{Math.round(dataQuality.score)}</span>
                  <span className="text-xs text-muted-foreground">/ 100 quality score</span>
                </div>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li className="flex justify-between"><span>Missing email</span><span>{formatNumber(dataQuality.missing_email)}</span></li>
                  <li className="flex justify-between"><span>Invalid email format</span><span>{formatNumber(dataQuality.invalid_email)}</span></li>
                  <li className="flex justify-between"><span>Missing country</span><span>{formatNumber(dataQuality.missing_country)}</span></li>
                  <li className="flex justify-between"><span>Unassigned</span><span>{formatNumber(dataQuality.unassigned)}</span></li>
                  <li className="flex justify-between"><span>Missing company</span><span>{formatNumber(dataQuality.missing_company)}</span></li>
                  <li className="flex justify-between"><span>Duplicate emails</span><span>{formatNumber(dataQuality.duplicate_email)}</span></li>
                </ul>
              </>
            ) : (
              <EmptyState title="No leads yet" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Recently added</CardTitle></CardHeader>
          <CardContent className="space-y-1.5">
            {recent.length === 0 && <EmptyState title="No leads yet" />}
            {recent.map((l) => (
              <Link key={l.id} href={`/leads/${l.id}`} className="flex items-center justify-between rounded-md px-1 py-1 text-xs hover:bg-secondary">
                <span className="truncate">{l.full_name || l.company || "Unnamed"}</span>
                <span className="text-muted-foreground">{formatDate(l.date_created)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Requiring follow-up</CardTitle></CardHeader>
          <CardContent className="space-y-1.5">
            {followUps.length === 0 && <EmptyState title="No overdue follow-ups" />}
            {followUps.map((l) => (
              <Link key={l.id} href={`/leads/${l.id}`} className="flex items-center justify-between rounded-md px-1 py-1 text-xs hover:bg-secondary">
                <span className="truncate">{l.full_name || l.company}</span>
                <Badge variant={LEAD_STATUS_TONE[l.status]}>{LEAD_STATUS_LABELS[l.status]}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Ownership gaps</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold">{formatNumber(unassignedCount)}</span>
              <span className="text-xs text-muted-foreground">leads without an assigned owner</span>
            </div>
            <Link href="/leads?owner=unassigned" className="mt-2 inline-block text-xs text-primary hover:underline">
              View unassigned leads &rarr;
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
