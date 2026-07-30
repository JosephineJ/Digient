import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { listFiles } from "@/lib/data/files";
import { UploadDialog } from "@/components/assets/upload-dialog";
import { AssetGrid } from "@/components/assets/asset-grid";
import { AssetFilters } from "@/app/(app)/assets/asset-filters";

export default async function AssetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);
  const brands = await listBrands();

  const files = await listFiles({
    brandIds,
    fileType: typeof sp.type === "string" ? sp.type : undefined,
    search: typeof sp.q === "string" ? sp.q : undefined,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Asset Library</h1>
          <p className="text-sm text-muted-foreground">Images, videos, templates and documents across every brand.</p>
        </div>
        {can(user.profile.role, "upload_assets") && <UploadDialog brands={brands} defaultOpen={sp.upload === "1"} />}
      </div>

      <AssetFilters />
      <AssetGrid files={files} canDelete={can(user.profile.role, "delete_records")} />
    </div>
  );
}
