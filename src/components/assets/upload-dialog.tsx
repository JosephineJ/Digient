"use client";

import { useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import type { BrandRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function UploadDialog({ brands, fixedBrandId, defaultOpen }: { brands: BrandRow[]; fixedBrandId?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [file, setFile] = useState<File | null>(null);
  const [brandId, setBrandId] = useState(fixedBrandId ?? brands[0]?.id ?? "");
  const [category, setCategory] = useState("general");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function submit() {
    if (!file) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("brand_id", brandId);
      formData.append("category", category);
      formData.append("tags", tags);
      const res = await fetch("/api/assets/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.duplicateOf) {
        toast({ title: "Uploaded (possible duplicate)", description: `Similar to existing file "${data.duplicateOf.name}".`, variant: "warning" });
      } else {
        toast({ title: "File uploaded", variant: "success" });
      }
      setOpen(false);
      setFile(null);
      window.location.reload();
    } catch (err) {
      toast({ title: "Upload failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Upload className="h-3.5 w-3.5" /> Upload</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Upload asset</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>File</Label>
            <Input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <p className="text-[11px] text-muted-foreground">PDF, DOCX, PPTX, XLSX, CSV, PNG, JPG, WEBP, MP4, TXT, MD · up to 25MB</p>
          </div>
          {!fixedBrandId && (
            <div className="space-y-1">
              <Label>Brand</Label>
              <Select value={brandId} onValueChange={setBrandId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Category</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. brand-guidelines" />
            </div>
            <div className="space-y-1">
              <Label>Tags (comma separated)</Label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="logo, 2025" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={!file || loading}>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
