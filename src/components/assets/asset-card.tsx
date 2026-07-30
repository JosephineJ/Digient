"use client";

import { useEffect, useState } from "react";
import { FileText, Image as ImageIcon, Film, FileSpreadsheet, Presentation, Download, Trash2, Copy } from "lucide-react";
import { deleteFile } from "@/app/actions/assets";
import { useToast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/utils";
import type { FileRow } from "@/lib/types/database";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const ICONS: Record<string, React.ElementType> = {
  image: ImageIcon, video: Film, document: FileText, presentation: Presentation, spreadsheet: FileSpreadsheet,
};

export function AssetCard({ file, canDelete }: { file: FileRow; canDelete: boolean }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const Icon = ICONS[file.file_type] ?? FileText;

  useEffect(() => {
    if (file.file_type !== "image") return;
    const el = document.getElementById(`asset-${file.id}`);
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetch(`/api/assets/${file.id}/url`).then((r) => r.json()).then((d) => d.url && setPreviewUrl(d.url));
          observer.disconnect();
        }
      },
      { rootMargin: "100px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [file.id, file.file_type]);

  async function download() {
    const res = await fetch(`/api/assets/${file.id}/url`);
    const data = await res.json();
    if (data.url) window.open(data.url, "_blank");
  }

  async function copyLink() {
    const res = await fetch(`/api/assets/${file.id}/url`);
    const data = await res.json();
    if (data.url) {
      await navigator.clipboard.writeText(data.url);
      toast({ title: "Link copied", description: "Signed link expires in 15 minutes.", variant: "success" });
    }
  }

  return (
    <Card id={`asset-${file.id}`} className="overflow-hidden">
      <div className="flex h-28 items-center justify-center bg-secondary">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt={file.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <Icon className="h-8 w-8 text-muted-foreground" />
        )}
      </div>
      <div className="space-y-1.5 p-3">
        <p className="truncate text-xs font-medium" title={file.name}>{file.name}</p>
        <div className="flex items-center gap-1.5">
          <Badge variant="outline" className="text-[10px]">{file.file_type}</Badge>
          <Badge variant={file.approval_status === "approved" ? "success" : file.approval_status === "restricted" ? "destructive" : "neutral"} className="text-[10px]">
            {file.approval_status.replace(/_/g, " ")}
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground">{formatDate(file.created_at)}</p>
        <div className="flex items-center gap-1 pt-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={download} title="Download"><Download className="h-3 w-3" /></Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyLink} title="Copy link"><Copy className="h-3 w-3" /></Button>
          {canDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              title="Delete"
              onClick={() => {
                if (confirm(`Delete "${file.name}"?`)) deleteFile(file.id);
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
