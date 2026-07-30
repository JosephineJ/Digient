"use client";

import { useRef, useState, useTransition } from "react";
import { RefreshCw, Trash2, Upload, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { deleteDataSource, toggleDataSourceActive } from "@/app/actions/data-sources";
import { useToast } from "@/components/ui/use-toast";
import { formatDateTime } from "@/lib/utils";
import type { DataSourceRow, SyncLogRow } from "@/lib/types/database";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function DataSourceCard({ source, brandName, logs }: { source: DataSourceRow; brandName: string; logs: SyncLogRow[] }) {
  const [syncing, setSyncing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const isUploadMethod = source.method === "csv_upload" || source.method === "xlsx_upload";

  async function syncNow() {
    setSyncing(true);
    try {
      const res = await fetch(`/api/data-sources/${source.id}/sync`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ title: "Sync complete", description: `${data.result.inserted} inserted, ${data.result.updated} updated, ${data.result.failed} failed.`, variant: "success" });
      window.location.reload();
    } catch (err) {
      toast({ title: "Sync failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setSyncing(false);
    }
  }

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/data-sources/${source.id}/upload`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ title: "Upload synced", description: `${data.result.inserted} inserted, ${data.result.updated} updated.`, variant: "success" });
      window.location.reload();
    } catch (err) {
      toast({ title: "Upload failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  }

  const statusTone = source.last_sync_status === "success" ? "success" : source.last_sync_status === "error" ? "destructive" : "neutral";

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <p className="text-sm font-semibold">{source.name}</p>
          <p className="text-xs text-muted-foreground">
            {brandName} · {source.data_type.replace(/_/g, " ")} · {source.method.replace(/_/g, " ")}
          </p>
        </div>
        <Badge variant={statusTone}>{source.last_sync_status.replace(/_/g, " ")}</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>Last synced: {source.last_synced_at ? formatDateTime(source.last_synced_at) : "Never"}</span>
          {source.last_row_count !== null && <span>· {source.last_row_count} rows</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isUploadMethod ? (
            <>
              <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
              <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload & sync
              </Button>
            </>
          ) : (
            <Button size="sm" variant="secondary" onClick={syncNow} disabled={syncing}>
              {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Sync now
            </Button>
          )}

          <div className="flex items-center gap-1.5 text-xs">
            <Switch
              checked={source.is_active}
              disabled={pending}
              onCheckedChange={(v) => startTransition(async () => { await toggleDataSourceActive(source.id, v); })}
            />
            Active
          </div>

          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={() => {
              if (confirm("Disconnect this data source? Previously synced records are kept.")) {
                startTransition(async () => { await deleteDataSource(source.id); });
              }
            }}
          >
            <Trash2 className="h-3.5 w-3.5" /> Disconnect
          </Button>

          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setExpanded((v) => !v)}>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />} Sync history
          </Button>
        </div>

        {expanded && (
          <div className="space-y-1 border-t border-border pt-2 text-xs">
            {logs.length === 0 && <p className="text-muted-foreground">No syncs yet.</p>}
            {logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between">
                <span className={log.status === "error" ? "text-destructive" : "text-muted-foreground"}>
                  {formatDateTime(log.started_at)} — {log.status}
                  {log.error_message ? `: ${log.error_message}` : ""}
                </span>
                <span className="text-muted-foreground">{log.rows_inserted}+ {log.rows_updated}~ {log.rows_failed}✕</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
