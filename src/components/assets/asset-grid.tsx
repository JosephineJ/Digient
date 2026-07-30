import { ImageOff } from "lucide-react";
import type { FileRow } from "@/lib/types/database";
import { EmptyState } from "@/components/empty-state";
import { AssetCard } from "@/components/assets/asset-card";

export function AssetGrid({ files, canDelete }: { files: FileRow[]; canDelete: boolean }) {
  if (files.length === 0) {
    return <EmptyState icon={ImageOff} title="No assets yet" description="Upload brand files, creatives, templates or documents to get started." />;
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {files.map((f) => (
        <AssetCard key={f.id} file={f} canDelete={canDelete} />
      ))}
    </div>
  );
}
