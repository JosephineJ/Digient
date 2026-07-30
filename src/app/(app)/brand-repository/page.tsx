import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { getBrandProfile } from "@/lib/data/brand-profile";
import { listFiles } from "@/lib/data/files";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { UploadDialog } from "@/components/assets/upload-dialog";
import { AssetGrid } from "@/components/assets/asset-grid";
import { BrandProfileForm } from "@/app/(app)/brand-repository/brand-profile-form";

export default async function BrandRepositoryPage() {
  const user = await requireUser();
  const selectedBrandId = await getSelectedBrandSlug();
  const brands = await listBrands();
  const brand = brands.find((b) => b.id === selectedBrandId);

  if (!brand) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="Select a brand to view its repository"
        description="The Brand Repository is scoped to one brand at a time. Use the brand selector in the top bar."
      />
    );
  }

  const [profile, files] = await Promise.all([getBrandProfile(brand.id), listFiles({ brandIds: [brand.id] })]);
  const canEdit = can(user.profile.role, "manage_brands");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ background: brand.accent_color }} />
          <h1 className="text-lg font-semibold tracking-tight">{brand.name} — Brand Repository</h1>
        </div>
        {canEdit && <BrandProfileForm brandId={brand.id} profile={profile} />}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Brand overview</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">{profile?.company_description || brand.description || "No description yet."}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoBlock label="Products / services" value={profile?.products_services} />
              <InfoBlock label="Target audience" value={profile?.target_audience} />
              <InfoBlock label="Industries" value={profile?.industries} />
              <InfoBlock label="Brand tone" value={profile?.brand_tone} />
              <InfoBlock label="Differentiators" value={profile?.differentiators} />
              <InfoBlock label="Website" value={brand.website} isLink />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Terminology & claims</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <TagList label="Approved terminology" tags={profile?.approved_terminology} tone="success" />
            <TagList label="Restricted terminology" tags={profile?.restricted_terminology} tone="destructive" />
            <TagList label="Claims that can be used" tags={profile?.claims_allowed} tone="success" />
            <TagList label="Claims that must not be used" tags={profile?.claims_disallowed} tone="destructive" />
            {profile?.requires_medical_disclaimer && (
              <p className="rounded-md bg-warning-bg px-2.5 py-1.5 text-xs text-warning">
                Content for this brand may require a medical disclaimer before publishing.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Main CTAs, competitors & SEO keywords</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <TagList label="Main CTAs" tags={profile?.main_ctas} />
          <TagList label="Competitors" tags={profile?.competitors} />
          <TagList label="SEO keywords" tags={profile?.seo_keywords} />
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Repository files</h2>
        {can(user.profile.role, "upload_assets") && <UploadDialog brands={[brand]} fixedBrandId={brand.id} />}
      </div>
      <AssetGrid files={files} canDelete={can(user.profile.role, "delete_records")} />

      <p className="text-xs text-muted-foreground">
        Approved documents uploaded here become available to the AI Knowledge Base once ingested — see{" "}
        <Link href="/knowledge-base" className="text-primary hover:underline">AI Knowledge Base</Link>.
      </p>
    </div>
  );
}

function InfoBlock({ label, value, isLink }: { label: string; value?: string | null; isLink?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      {value ? (
        isLink ? <a href={value} target="_blank" rel="noreferrer" className="text-primary hover:underline">{value}</a> : <p>{value}</p>
      ) : (
        <p className="text-muted-foreground">Not set</p>
      )}
    </div>
  );
}

function TagList({ label, tags, tone = "outline" }: { label: string; tags?: string[] | null; tone?: "outline" | "success" | "destructive" }) {
  return (
    <div>
      <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      {tags && tags.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {tags.map((t) => <Badge key={t} variant={tone}>{t}</Badge>)}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Not set</p>
      )}
    </div>
  );
}
