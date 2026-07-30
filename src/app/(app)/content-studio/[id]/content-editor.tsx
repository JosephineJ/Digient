"use client";

import { useState, useTransition } from "react";
import { Loader2, Download, Lock } from "lucide-react";
import { regenerateContentItem, updateContentBody, setContentStatus } from "@/app/actions/content-studio";
import { useToast } from "@/components/ui/use-toast";
import { EDIT_ACTION_LABELS, type EditAction } from "@/lib/ai/edit-actions";
import { CONTENT_STATUS_LABELS } from "@/lib/constants/content";
import type { ContentItemRow, ContentStatus } from "@/lib/types/database";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const QUICK_ACTIONS: EditAction[] = ["regenerate", "shorten", "expand", "more_professional", "less_formal", "remove_ai_language", "improve_seo", "stronger_cta"];
const WORKFLOW: { status: ContentStatus; label: string; permissionNote?: string }[] = [
  { status: "draft", label: "Move to draft" },
  { status: "in_review", label: "Submit for review" },
  { status: "changes_requested", label: "Request changes" },
  { status: "approved", label: "Approve" },
  { status: "archived", label: "Archive" },
];

export function ContentEditor({ item }: { item: ContentItemRow }) {
  const [body, setBody] = useState(item.body ?? "");
  const [pending, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState<EditAction | null>(null);
  const { toast } = useToast();

  function saveBody() {
    startTransition(async () => {
      const result = await updateContentBody(item.id, body);
      if (result.error) toast({ title: "Could not save", description: result.error, variant: "destructive" });
      else toast({ title: "Saved", variant: "success" });
    });
  }

  function runAction(action: EditAction) {
    setActionLoading(action);
    regenerateContentItem(item.id, action).then((result) => {
      setActionLoading(null);
      if (result.error) toast({ title: "Action failed", description: result.error, variant: "destructive" });
      else if (result.text) {
        setBody(result.text);
        toast({ title: EDIT_ACTION_LABELS[action], variant: "success" });
      }
    });
  }

  function changeStatus(status: ContentStatus) {
    startTransition(async () => {
      const result = await setContentStatus(item.id, status);
      if (result.error) toast({ title: "Could not update status", description: result.error, variant: "destructive" });
      else toast({ title: `Status: ${CONTENT_STATUS_LABELS[status] ?? status}`, variant: "success" });
    });
  }

  function exportText(format: "txt" | "md") {
    const blob = new Blob([body], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Draft</CardTitle>
            {item.locked && <Badge variant="neutral" className="flex items-center gap-1"><Lock className="h-3 w-3" /> Locked (approved)</Badge>}
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} disabled={item.locked} className="min-h-72 font-mono text-xs leading-relaxed" />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={saveBody} disabled={pending || item.locked}>
                {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save
              </Button>
              <Button size="sm" variant="secondary" onClick={() => exportText("txt")}><Download className="h-3.5 w-3.5" /> .txt</Button>
              <Button size="sm" variant="secondary" onClick={() => exportText("md")}><Download className="h-3.5 w-3.5" /> .md</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>AI actions</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Button key={action} size="sm" variant="secondary" disabled={Boolean(actionLoading) || item.locked} onClick={() => runAction(action)}>
                {actionLoading === action && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {EDIT_ACTION_LABELS[action]}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <Card>
          <CardHeader><CardTitle>Workflow</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground">Current status: <Badge variant="accent">{CONTENT_STATUS_LABELS[item.status]}</Badge></p>
            <div className="flex flex-col gap-1.5">
              {WORKFLOW.map((w) => (
                <Button key={w.status} size="sm" variant={w.status === "approved" ? "default" : "secondary"} disabled={pending} onClick={() => changeStatus(w.status)}>
                  {w.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Generation details</CardTitle></CardHeader>
          <CardContent className="space-y-1 text-xs text-muted-foreground">
            <p>Provider: {item.ai_provider ?? "—"}</p>
            <p>Model: {item.ai_model ?? "—"}</p>
            <p>Version: {item.version}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
