import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { listDataSources, getRecentSyncLogs, getThirdPartyIntegrations } from "@/lib/data/integrations";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/empty-state";
import { Plug } from "lucide-react";
import { AddDataSourceDialog } from "@/app/(app)/integrations/add-data-source-dialog";
import { DataSourceCard } from "@/app/(app)/integrations/data-source-card";
import { ThirdPartyGrid } from "@/app/(app)/integrations/third-party-grid";

export default async function IntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  if (!can(user.profile.role, "manage_integrations")) {
    return (
      <EmptyState icon={Plug} title="Admins only" description="Ask an admin to configure data sources and integrations for your brands." />
    );
  }

  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);
  const [brands, dataSources, thirdParty] = await Promise.all([listBrands(), listDataSources(brandIds), Promise.resolve(getThirdPartyIntegrations())]);

  const brandMap = Object.fromEntries(brands.map((b) => [b.id, b.name]));
  const logsBySource = await Promise.all(dataSources.map((s) => getRecentSyncLogs(s.id, 8)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Integrations</h1>
          <p className="text-sm text-muted-foreground">Connect Google Sheets, AI providers and storage. API keys live in environment variables only.</p>
        </div>
        <AddDataSourceDialog brands={brands} defaultOpen={sp.create === "1"} />
      </div>

      <Tabs defaultValue="data-sources">
        <TabsList>
          <TabsTrigger value="data-sources">Data sources</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
        </TabsList>

        <TabsContent value="data-sources" className="space-y-3">
          {dataSources.length === 0 ? (
            <EmptyState
              icon={Plug}
              title="No data sources connected"
              description="Connect a Google Sheet with your leads or Google Analytics export to power the dashboards."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {dataSources.map((source, i) => (
                <DataSourceCard key={source.id} source={source} brandName={source.brand_id ? brandMap[source.brand_id] ?? "Unknown brand" : "All brands"} logs={logsBySource[i]} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="services">
          <ThirdPartyGrid integrations={thirdParty} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
