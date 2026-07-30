"use client";

import { useTransition } from "react";
import { setKnowledgeStatus, deleteKnowledgeDocument } from "@/app/actions/knowledge-base";
import { formatDate } from "@/lib/utils";
import type { KnowledgeDocumentRow, KnowledgeStatus } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

const STATUS_TONE: Record<KnowledgeStatus, "success" | "warning" | "destructive" | "neutral"> = {
  approved: "success", draft: "warning", archived: "neutral", restricted: "destructive",
};

export function DocumentRow({ doc, canManage }: { doc: KnowledgeDocumentRow; canManage: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3 rounded-md border border-border px-3 py-2 text-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{doc.title}</p>
        <p className="text-xs text-muted-foreground">{doc.chunk_count} chunks · added {formatDate(doc.created_at)}</p>
      </div>
      <Badge variant={STATUS_TONE[doc.status]}>{doc.status}</Badge>
      {canManage && (
        <div className="flex items-center gap-1">
          {doc.status !== "approved" && (
            <Button size="sm" variant="secondary" disabled={pending} onClick={() => startTransition(async () => { await setKnowledgeStatus(doc.id, "approved"); })}>Approve</Button>
          )}
          {doc.status !== "restricted" && (
            <Button size="sm" variant="secondary" disabled={pending} onClick={() => startTransition(async () => { await setKnowledgeStatus(doc.id, "restricted"); })}>Restrict</Button>
          )}
          {doc.status !== "archived" && (
            <Button size="sm" variant="ghost" disabled={pending} onClick={() => startTransition(async () => { await setKnowledgeStatus(doc.id, "archived"); })}>Archive</Button>
          )}
          <Button size="sm" variant="ghost" className="text-destructive" disabled={pending} onClick={() => startTransition(async () => { await deleteKnowledgeDocument(doc.id); })}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}
