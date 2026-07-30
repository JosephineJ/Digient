import { requireUser } from "@/lib/auth/session";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { can } from "@/lib/constants/roles";
import { listBrands } from "@/lib/data/brands";
import {
  listLeadsPaged, getLeadFilterOptions, getLeadGroupCounts, getHighestValueLeads,
  getRecentLeads, getFollowUpLeads, getUnassignedLeadsCount, getLeadDataQuality,
} from "@/lib/data/leads";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LeadFilters } from "@/app/(app)/leads/lead-filters";
import { LeadsTable } from "@/app/(app)/leads/leads-table";
import { LeadsOverview } from "@/app/(app)/leads/leads-overview";
import { resolveDateRange } from "@/lib/date-range";

const PAGE_SIZE = 25;

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);
  const brands = await listBrands();
  const brandMap = Object.fromEntries(brands.map((b) => [b.id, { name: b.name, accent_color: b.accent_color }]));

  const page = Number(sp.page ?? 0) || 0;
  const canEdit = can(user.profile.role, "edit_lead_status");
  const canDelete = can(user.profile.role, "delete_records");

  const filters = {
    brandIds,
    status: typeof sp.status === "string" ? sp.status : undefined,
    country: typeof sp.country === "string" ? sp.country : undefined,
    source: typeof sp.source === "string" ? sp.source : undefined,
    campaignId: typeof sp.campaign === "string" ? sp.campaign : undefined,
    priority: typeof sp.priority === "string" ? sp.priority : undefined,
    search: typeof sp.q === "string" ? sp.q : undefined,
    page,
    pageSize: PAGE_SIZE,
  };

  const allTimeRange = resolveDateRange("this_year");
  allTimeRange.from = new Date(2000, 0, 1);

  const [{ rows, total }, filterOptions, topCountries, topCompanies, topJobTitles, topSources, highestValue, recent, followUps, unassignedCount, dataQuality] =
    await Promise.all([
      listLeadsPaged(filters),
      getLeadFilterOptions(brandIds),
      getLeadGroupCounts("country", brandIds, allTimeRange, 6),
      getLeadGroupCounts("company", brandIds, allTimeRange, 6),
      getLeadGroupCounts("job_title", brandIds, allTimeRange, 6),
      getLeadGroupCounts("lead_source", brandIds, allTimeRange, 6),
      getHighestValueLeads(brandIds, 5),
      getRecentLeads(brandIds, 6),
      getFollowUpLeads(brandIds, 6),
      getUnassignedLeadsCount(brandIds),
      getLeadDataQuality(brandIds),
    ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Lead Intelligence</h1>
        <p className="text-sm text-muted-foreground">Analyse and manage every lead across your connected data sources.</p>
      </div>

      <Tabs defaultValue="table">
        <TabsList>
          <TabsTrigger value="table">All leads</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="table" className="space-y-3">
          <LeadFilters options={filterOptions} />
          <LeadsTable rows={rows} total={total} page={page} pageSize={PAGE_SIZE} canEdit={canEdit} canDelete={canDelete} brandMap={brandMap} />
        </TabsContent>

        <TabsContent value="overview">
          <LeadsOverview
            topCountries={topCountries}
            topCompanies={topCompanies}
            topJobTitles={topJobTitles}
            topSources={topSources}
            highestValue={highestValue}
            recent={recent}
            followUps={followUps}
            unassignedCount={unassignedCount}
            dataQuality={dataQuality}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
