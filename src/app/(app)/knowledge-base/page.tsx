import { BrainCog, Info } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { brandFilterFromId, getSelectedBrandSlug } from "@/lib/brand";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { embeddingsConfigured } from "@/lib/ai/embeddings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { AddDocumentDialog } from "@/app/(app)/knowledge-base/add-document-dialog";
import { DocumentRow } from "@/app/(app)/knowledge-base/document-row";

export default async function KnowledgeBasePage() {
  const user = await requireUser();
  const selectedBrandId = await getSelectedBrandSlug();
  const brandIds = brandFilterFromId(selectedBrandId);
  const brands = await listBrands();
  const brandMap = Object.fromEntries(brands.map((b) => [b.id, b]));

  const supabase = await createClient();
  let query = supabase.from("knowledge_documents").select("*").is("deleted_at", null).order("created_at", { ascending: false });
  if (brandIds) query = query.in("brand_id", brandIds);
  const { data: docs } = await query;

  const canManage = can(user.profile.role, "manage_templates");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">AI Knowledge Base</h1>
          <p className="text-sm text-muted-foreground">Approved brand knowledge retrieved and grounded into every AI generation.</p>
        </div>
        {canManage && <AddDocumentDialog brands={brands} />}
      </div>

      {!embeddingsConfigured() && (
        <div className="flex items-start gap-2 rounded-md bg-warning-bg px-3 py-2 text-xs text-warning">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          OPENAI_API_KEY is not configured, so documents are saved but not embedded for retrieval yet. Content generation will still use each brand&apos;s
          profile fields as grounding context. Add OPENAI_API_KEY to enable vector search (see docs/AI_PROVIDERS.md).
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>How this works</CardTitle></CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          Documents are chunked and embedded, then matched against each generation prompt using cosine similarity (pgvector). Only{" "}
          <b className="text-foreground">Approved</b> chunks are ever retrieved — Draft, Archived and Restricted content is excluded at the
          database level, and Restricted content additionally requires admin visibility to view here.
        </CardContent>
      </Card>

      {!docs?.length ? (
        <EmptyState icon={BrainCog} title="No knowledge documents yet" description="Add approved brand knowledge to ground AI-generated content." />
      ) : (
        <div className="space-y-2">
          {docs.map((doc) => (
            <div key={doc.id}>
              <p className="mb-1 text-[11px] font-medium text-muted-foreground">{brandMap[doc.brand_id]?.name}</p>
              <DocumentRow doc={doc} canManage={canManage} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
